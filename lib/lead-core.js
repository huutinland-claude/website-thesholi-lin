/* =========================================================
   THE SHOLI – Xử lý lead phía server (dùng chung cho Vercel và server.js)
   Không phụ thuộc thư viện ngoài. Node >= 18.
   ========================================================= */
'use strict';
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const env = (k, d = '') => (process.env[k] || d).trim();

const INTERESTS = [
  'Quan tâm đầu tư',
  'Quan tâm kinh doanh',
  'Quan tâm sở hữu nhà phố thương mại',
  'Quan tâm bảng giá',
  'Quan tâm mặt bằng',
  'Quan tâm chính sách bán hàng',
];
const CONSENT_TEXT_VERSION = 'consent-2026-11';

/* ---------- Tiện ích ---------- */
const sha256 = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(16).toString('hex'));

function clean(v, max = 200) {
  return String(v == null ? '' : v)
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}
// Chặn chèn công thức khi dữ liệu được mở trong Google Sheets / Excel
function sheetSafe(v) { return /^[=+\-@\t\r]/.test(v) ? "'" + v : v; }

function normalizePhone(v) {
  let s = String(v || '').replace(/[^\d+]/g, '');
  if (s.startsWith('+84')) s = '0' + s.slice(3);
  else if (s.startsWith('84') && s.length === 11) s = '0' + s.slice(2);
  return s.replace(/\D/g, '');
}
// Di động VN 10 số (03/05/07/08/09) hoặc cố định 11 số (02x)
const validPhone = (p) => /^0(3|5|7|8|9)\d{8}$/.test(p) || /^02\d{9}$/.test(p);
const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
const toE164 = (p) => '+84' + p.slice(1);

async function fetchT(url, opts = {}, ms = 8000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try { return await fetch(url, { ...opts, signal: ctrl.signal }); } finally { clearTimeout(t); }
}

function vnTime(d = new Date()) {
  return new Date(d.getTime() + 7 * 3600 * 1000).toISOString().replace('T', ' ').slice(0, 19);
}

/* ---------- Chống spam: giới hạn tần suất & chống gửi trùng ---------- */
// Bộ nhớ trong tiến trình: hiệu quả trên server.js; trên serverless là lớp bảo vệ "best effort".
const hits = new Map();
const recent = new Map();
function rateLimited(ip) {
  const now = Date.now(), win = 10 * 60 * 1000, max = +env('RATE_LIMIT_PER_10MIN', '6');
  const arr = (hits.get(ip) || []).filter((t) => now - t < win);
  arr.push(now); hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > max;
}
function isDuplicate(phone) {
  const last = recent.get(phone);
  return !!last && Date.now() - last < 10 * 60 * 1000;
}
function markSaved(phone) {
  if (recent.size > 5000) recent.clear();
  recent.set(phone, Date.now());
}

async function verifyTurnstile(token, ip) {
  const secret = env('TURNSTILE_SECRET');
  if (!secret) return true;
  if (!token) return false;
  try {
    const r = await fetchT('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret, response: token, remoteip: ip || '' }),
    }, 5000);
    const j = await r.json();
    return !!j.success;
  } catch (e) { return false; }
}

/* ---------- Kênh lưu lead ---------- */
async function toSheets(lead) {
  const url = env('SHEETS_WEBHOOK_URL');
  if (!url) return null;
  const r = await fetchT(url, {
    method: 'POST', redirect: 'follow',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // Apps Script nhận text/plain không cần preflight
    body: JSON.stringify({ secret: env('SHEETS_SECRET'), lead }),
  }, 20000); // Apps Script có thể mất 5–15 giây ở lần gọi đầu (khởi động nguội)
  const text = await r.text();
  let j = {}; try { j = JSON.parse(text); } catch (e) {}
  // Script bản cũ ghi dòng vào Sheet rồi mới gửi email; lỗi quyền gửi mail nghĩa là lead ĐÃ được lưu
  if (r.ok && !j.ok && /MailApp|send_mail/i.test(String(j.error || ''))) {
    console.warn('[lead] Sheets đã lưu nhưng email báo lead lỗi (chưa cấp quyền gửi mail cho Apps Script)');
    return 'sheets';
  }
  if (!r.ok || !j.ok) throw new Error('Sheets: ' + (j.error || r.status + ' ' + text.slice(0, 120)));
  return 'sheets';
}

async function toCrm(lead) {
  const url = env('CRM_WEBHOOK_URL');
  if (!url) return null;
  const headers = { 'Content-Type': 'application/json' };
  if (env('CRM_WEBHOOK_TOKEN')) headers.Authorization = 'Bearer ' + env('CRM_WEBHOOK_TOKEN');
  const r = await fetchT(url, { method: 'POST', headers, body: JSON.stringify(lead) }, 8000);
  if (!r.ok) throw new Error('CRM: HTTP ' + r.status);
  return 'crm';
}

function fileTarget() {
  if (env('LEAD_FILE')) return env('LEAD_FILE');
  // Mặc định khi chạy server.js (không phải Vercel) và chưa cấu hình kênh nào khác
  if (!process.env.VERCEL && !env('SHEETS_WEBHOOK_URL') && !env('CRM_WEBHOOK_URL')) return path.join(__dirname, '..', 'data', 'leads.jsonl');
  return '';
}
async function toFile(lead) {
  const file = fileTarget();
  if (!file) return null;
  await fs.promises.mkdir(path.dirname(file), { recursive: true });
  await fs.promises.appendFile(file, JSON.stringify(lead) + '\n', 'utf8');
  return 'file';
}

/* ---------- Thông báo email (tùy chọn, qua Resend) ---------- */
async function notifyEmail(lead) {
  const key = env('RESEND_API_KEY'), to = env('NOTIFY_EMAIL');
  if (!key || !to) return null;
  const rows = [
    ['Họ tên', lead.name], ['Điện thoại', lead.phone], ['Email', lead.email || '–'], ['Nhu cầu', lead.interest],
    ['Nguồn', [lead.utm_source, lead.utm_medium, lead.utm_campaign].filter(Boolean).join(' / ') || lead.first_source || 'direct'],
    ['Nội dung QC', lead.utm_content || '–'], ['Vị trí form', lead.form_location], ['Thời gian', lead.created_at_vn],
  ];
  const html = '<h2 style="color:#8f3530">Lead mới – the Sholi</h2><table cellpadding="6" style="border-collapse:collapse;font-family:Arial">' +
    rows.map(([k, v]) => `<tr><td style="color:#777">${k}</td><td><b>${String(v).replace(/[<>&]/g, '')}</b></td></tr>`).join('') + '</table>';
  const r = await fetchT('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env('MAIL_FROM', 'The Sholi <onboarding@resend.dev>'), to: to.split(',').map((s) => s.trim()), subject: `[The Sholi] Lead mới: ${lead.name} – ${lead.interest}`, html }),
  }, 6000);
  if (!r.ok) throw new Error('Email: HTTP ' + r.status);
  return 'email';
}

/* ---------- Meta Conversions API ---------- */
async function metaCapi(lead) {
  const pixel = env('META_PIXEL_ID'), token = env('META_ACCESS_TOKEN');
  if (!pixel || !token || !lead.ad_consent) return null;
  const user = {
    ph: [sha256('84' + lead.phone.slice(1))],
    external_id: [sha256(lead.phone)],
    country: [sha256('vn')],
    client_ip_address: lead.ip || undefined,
    client_user_agent: lead.user_agent || undefined,
    fbc: lead.fbc || undefined,
    fbp: lead.fbp || undefined,
  };
  if (lead.email) user.em = [sha256(lead.email.toLowerCase())];
  const body = {
    data: [{
      event_name: 'Lead', event_time: Math.floor(Date.now() / 1000), event_id: lead.event_id,
      action_source: 'website', event_source_url: lead.page_url, user_data: user,
      custom_data: { content_name: 'the_sholi', lead_interest: lead.interest, form_location: lead.form_location, currency: 'VND', value: 0 },
    }],
  };
  if (env('META_TEST_EVENT_CODE')) body.test_event_code = env('META_TEST_EVENT_CODE');
  const r = await fetchT(`https://graph.facebook.com/${env('META_API_VERSION', 'v21.0')}/${pixel}/events?access_token=${encodeURIComponent(token)}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  }, 5000);
  if (!r.ok) throw new Error('Meta CAPI: HTTP ' + r.status + ' ' + (await r.text()).slice(0, 200));
  return 'meta_capi';
}

/* ---------- TikTok Events API ---------- */
async function tiktokEvents(lead) {
  const pixel = env('TIKTOK_PIXEL_ID'), token = env('TIKTOK_ACCESS_TOKEN');
  if (!pixel || !token || !lead.ad_consent) return null;
  const user = { phone: sha256(toE164(lead.phone)), external_id: sha256(lead.phone), ip: lead.ip || undefined, user_agent: lead.user_agent || undefined };
  if (lead.email) user.email = sha256(lead.email.toLowerCase());
  if (lead.ttclid) user.ttclid = lead.ttclid;
  if (lead.ttp) user.ttp = lead.ttp;
  const body = {
    event_source: 'web', event_source_id: pixel,
    data: [{ event: env('TIKTOK_LEAD_EVENT', 'SubmitForm'), event_time: Math.floor(Date.now() / 1000), event_id: lead.event_id, user, page: { url: lead.page_url, referrer: lead.referrer || undefined }, properties: { content_name: 'the_sholi', description: lead.interest } }],
  };
  if (env('TIKTOK_TEST_EVENT_CODE')) body.test_event_code = env('TIKTOK_TEST_EVENT_CODE');
  const r = await fetchT('https://business-api.tiktok.com/open_api/v1.3/event/track/', {
    method: 'POST', headers: { 'Access-Token': token, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  }, 5000);
  const j = await r.json().catch(() => ({}));
  if (!r.ok || (j.code && j.code !== 0)) throw new Error('TikTok: ' + (j.message || r.status));
  return 'tiktok_events';
}

/* ---------- Xử lý chính ---------- */
function bad(status, error, field) { return { status, json: { ok: false, error, field } }; }

async function handleLead({ body = {}, ip = '', ua = '', origin = '' }) {
  // Chỉ nhận request từ domain của website (nếu đã cấu hình)
  const allowed = env('ALLOWED_ORIGINS').split(',').map((s) => s.trim()).filter(Boolean);
  if (allowed.length && origin && !allowed.includes(origin)) return bad(403, 'Nguồn gửi không hợp lệ.');

  const event_id = clean(body.event_id, 64) || uuid();

  // Bẫy bot: trường ẩn có dữ liệu hoặc điền form quá nhanh -> trả về "ok" nhưng không lưu, không bắn Lead
  const tooFast = body.elapsed_ms != null && Number(body.elapsed_ms) < +env('MIN_FILL_MS', '2500');
  if (clean(body.website) || tooFast) return { status: 200, json: { ok: true, duplicate: true, event_id } };

  if (rateLimited(ip || 'unknown')) return bad(429, 'Bạn đã gửi nhiều lần. Vui lòng thử lại sau ít phút hoặc gọi hotline.');
  if (!(await verifyTurnstile(body['cf-turnstile-response'], ip))) return bad(400, 'Xác minh chống spam chưa thành công, vui lòng thử lại.');

  const name = clean(body.name, 80);
  const phone = normalizePhone(body.phone);
  const email = clean(body.email, 120).toLowerCase();
  const interest = clean(body.interest, 80);
  const consent = body.consent === true || body.consent === 'yes' || body.consent === 'on' || body.consent === 'true';

  if (name.length < 2 || /https?:|www\./i.test(name)) return bad(400, 'Vui lòng nhập họ và tên hợp lệ.', 'name');
  if (!validPhone(phone)) return bad(400, 'Số điện thoại chưa đúng. Ví dụ: 0912 345 678.', 'phone');
  if (email && !validEmail(email)) return bad(400, 'Email chưa đúng định dạng.', 'email');
  if (!INTERESTS.includes(interest)) return bad(400, 'Vui lòng chọn nhu cầu quan tâm.', 'interest');
  if (!consent) return bad(400, 'Vui lòng đồng ý với chính sách bảo mật để tiếp tục.', 'consent');

  if (isDuplicate(phone)) return { status: 200, json: { ok: true, duplicate: true, event_id } };

  const now = new Date();
  const s = (k, m = 300) => sheetSafe(clean(body[k], m));
  const lead = {
    lead_id: 'SHL-' + vnTime(now).replace(/\D/g, '').slice(2, 12) + '-' + crypto.randomBytes(2).toString('hex').toUpperCase(),
    created_at: now.toISOString(), created_at_vn: vnTime(now),
    name: sheetSafe(name), phone, email: sheetSafe(email), interest,
    consent_privacy: true, consent_marketing: body.marketing === true || body.marketing === 'yes',
    consent_version: CONSENT_TEXT_VERSION, form_version: s('form_version', 40),
    form_location: s('form_location', 40), cta: s('cta', 60),
    angle: s('angle', 40), ab_variant: s('ab_variant', 10),
    utm_source: s('utm_source'), utm_medium: s('utm_medium'), utm_campaign: s('utm_campaign'), utm_content: s('utm_content'), utm_term: s('utm_term'),
    first_source: s('first_source'), first_campaign: s('first_campaign'), first_landing: s('first_landing', 500),
    gclid: s('gclid'), fbclid: s('fbclid'), ttclid: s('ttclid'), fbc: s('fbc'), fbp: s('fbp'), ttp: s('ttp'), ga_client_id: s('ga_client_id', 60),
    landing_page: s('landing_page', 500), referrer: s('referrer', 500), page_url: s('page_url', 500),
    ad_consent: body.ad_consent === true, event_id,
    ip: clean(ip, 64), user_agent: clean(ua, 300),
  };

  // 1) Lưu lead – bắt buộc ít nhất 1 kênh thành công
  const sinks = await Promise.allSettled([toSheets(lead), toCrm(lead), toFile(lead)]);
  const saved = sinks.filter((r) => r.status === 'fulfilled' && r.value).map((r) => r.value);
  sinks.filter((r) => r.status === 'rejected').forEach((r) => console.error('[lead] lưu lỗi:', r.reason && r.reason.message));
  if (!saved.length) {
    const configured = env('SHEETS_WEBHOOK_URL') || env('CRM_WEBHOOK_URL') || fileTarget();
    console.error('[lead] KHÔNG lưu được lead', configured ? '(kênh lưu đang lỗi)' : '(chưa cấu hình kênh lưu)', lead.lead_id);
    return bad(503, 'Hệ thống đang bận, chưa lưu được thông tin. Vui lòng thử lại hoặc gọi hotline.');
  }

  markSaved(phone);

  // 2) Sau khi đã lưu: thông báo & gửi chuyển đổi phía server (không làm hỏng kết quả nếu lỗi)
  const after = await Promise.allSettled([notifyEmail(lead), metaCapi(lead), tiktokEvents(lead)]);
  after.filter((r) => r.status === 'rejected').forEach((r) => console.error('[lead] hậu xử lý lỗi:', r.reason && r.reason.message));

  console.log('[lead] đã lưu', lead.lead_id, 'qua', saved.join(','));
  return { status: 200, json: { ok: true, lead_id: lead.lead_id, event_id } };
}

module.exports = { handleLead, normalizePhone, validPhone, INTERESTS };
