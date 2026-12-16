/**
 * THE SHOLI – Nhận lead từ website vào Google Sheets + gửi email báo lead mới.
 *
 * CÁCH CÀI (khoảng 5 phút):
 * 1. Mở Google Sheet nhận lead của dự án:
 *    https://docs.google.com/spreadsheets/d/<ID-GOOGLE-SHEET-CUA-BAN>/edit
 *    (script tự tạo tab "Leads" và dòng tiêu đề nếu chưa có).
 * 2. Menu Tiện ích mở rộng > Apps Script. Xóa code mẫu, dán toàn bộ file này vào.
 * 3. Sửa SECRET bên dưới (một chuỗi bí mật bất kỳ, giống hệt biến SHEETS_SECRET trên server)
 *    và NOTIFY_EMAILS (email nhận thông báo, nhiều email cách nhau dấu phẩy).
 * 4. Bấm Triển khai > Tùy chọn triển khai mới > Loại: Ứng dụng web
 *      - Thực thi với tư cách: Tôi
 *      - Người có quyền truy cập: Bất kỳ ai
 *    Cấp quyền khi được hỏi. Sao chép URL Ứng dụng web (…/exec).
 * 5. Dán URL đó vào biến môi trường SHEETS_WEBHOOK_URL của website.
 * Mỗi lần sửa code: Triển khai > Quản lý bản triển khai > Sửa > Phiên bản mới.
 */
var SECRET = 'DOI-THANH-CHUOI-BI-MAT-RIENG';
var NOTIFY_EMAILS = '';          // ví dụ: 'sales@congty.vn, quanly@congty.vn'
var SHEET_NAME = 'Leads';

var COLUMNS = [
  ['lead_id', 'Mã lead'], ['created_at_vn', 'Thời gian (GMT+7)'], ['name', 'Họ tên'], ['phone', 'Số điện thoại'], ['email', 'Email'],
  ['interest', 'Nhu cầu'], ['status', 'Trạng thái (sales cập nhật)'], ['quality', 'Chất lượng lead (sales cập nhật)'], ['note', 'Ghi chú sales'],
  ['utm_source', 'utm_source'], ['utm_medium', 'utm_medium'], ['utm_campaign', 'utm_campaign'], ['utm_content', 'utm_content'], ['utm_term', 'utm_term'],
  ['first_source', 'Nguồn lần đầu'], ['first_campaign', 'Chiến dịch lần đầu'], ['form_location', 'Vị trí form'], ['cta', 'Nút bấm'],
  ['gclid', 'gclid'], ['fbclid', 'fbclid'], ['ttclid', 'ttclid'], ['fbc', 'fbc'], ['fbp', 'fbp'],
  ['landing_page', 'Trang đích'], ['referrer', 'Referrer'], ['page_url', 'Trang gửi form'],
  ['consent_privacy', 'Đồng ý xử lý dữ liệu'], ['consent_marketing', 'Đồng ý nhận tiếp thị'], ['consent_version', 'Phiên bản điều khoản'],
  ['ad_consent', 'Đồng ý cookie QC'], ['event_id', 'event_id'], ['ip', 'IP'], ['user_agent', 'Trình duyệt'], ['created_at', 'Thời gian (UTC)'],
  ['angle', 'Góc quảng cáo'], ['ab_variant', 'Biến thể A/B']
];

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var data = JSON.parse(e.postData.contents || '{}');
    if (data.secret !== SECRET) return json_({ ok: false, error: 'unauthorized' });
    var lead = data.lead || {};
    lock.waitLock(10000);
    var sheet = getSheet_();
    sheet.appendRow(COLUMNS.map(function (c) { var v = lead[c[0]]; return v === undefined || v === null ? '' : v; }));
    var row = sheet.getLastRow();
    lock.releaseLock();
    // Lead đã lưu; lỗi gửi email (chưa cấp quyền, hết hạn mức...) không làm hỏng kết quả
    var mail = 'off';
    if (NOTIFY_EMAILS) { try { sendMail_(lead); mail = 'sent'; } catch (me) { mail = 'error: ' + String(me).slice(0, 120); } }
    return json_({ ok: true, row: row, mail: mail });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function doGet() { return json_({ ok: true, service: 'the-sholi-leads' }); }

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(COLUMNS.map(function (c) { return c[1]; }));
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, COLUMNS.length).setFontWeight('bold').setBackground('#8f3530').setFontColor('#ffffff');
    sh.getRange('D:D').setNumberFormat('@'); // giữ số 0 đầu số điện thoại
  }
  return sh;
}

function sendMail_(lead) {
  var src = [lead.utm_source, lead.utm_medium, lead.utm_campaign].filter(String).join(' / ') || lead.first_source || 'direct';
  var body = [
    'Lead mới từ website the Sholi', '',
    'Họ tên: ' + lead.name, 'Điện thoại: ' + lead.phone, 'Email: ' + (lead.email || '-'), 'Nhu cầu: ' + lead.interest,
    'Nguồn: ' + src, 'Nội dung quảng cáo: ' + (lead.utm_content || '-'), 'Vị trí form: ' + lead.form_location,
    'Thời gian: ' + lead.created_at_vn, '', 'Xem toàn bộ: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl()
  ].join('\n');
  MailApp.sendEmail({ to: NOTIFY_EMAILS, subject: '[The Sholi] Lead mới: ' + lead.name + ' – ' + lead.interest, body: body });
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
