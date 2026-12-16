/* =========================================================
   THE SHOLI – Tracking & đo lường quảng cáo
   GTM · GA4 · Meta Pixel (+ CAPI phía server) · TikTok Pixel
   Sự kiện: PageView, ViewContent, ScrollDepth, ClickCTA, FormStart,
            FormSubmit, Lead, ClickPhone, ClickZalo
   ========================================================= */
(function () {
  'use strict';
  var C = window.SHOLI_CONFIG || {};
  var w = window, d = document;
  var CONSENT_KEY = 'sholi_consent';       // 'granted' | 'denied'
  var FT_KEY = 'sholi_first_touch';
  var LT_KEY = 'sholi_last_touch';

  function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function read(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function uuid() {
    if (w.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
  }

  /* ---------- 1. Lưu UTM & click id ---------- */
  var PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id', 'gclid', 'gbraid', 'wbraid', 'fbclid', 'ttclid', 'zarsrc'];
  (function captureAttribution() {
    var q = new URLSearchParams(location.search), found = {}, any = false;
    PARAMS.forEach(function (p) { var v = q.get(p); if (v) { found[p] = v.slice(0, 300); any = true; } });
    var touch = Object.assign({ landing_page: location.href.split('#')[0], referrer: d.referrer || '', ts: new Date().toISOString() }, found);
    if (!read(FT_KEY)) store(FT_KEY, touch);
    // Last touch: cập nhật khi có tham số chiến dịch mới, hoặc lần đầu
    if (any || !read(LT_KEY)) store(LT_KEY, touch);
    if (found.fbclid) store('sholi_fbclid', { v: found.fbclid, ts: Date.now() });
    if (found.ttclid) store('sholi_ttclid', found.ttclid);
  })();

  function cookie(name) { var m = d.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)')); return m ? decodeURIComponent(m[1]) : ''; }

  function getAttribution() {
    var lt = read(LT_KEY) || {}, ft = read(FT_KEY) || {};
    var fb = read('sholi_fbclid');
    var fbc = cookie('_fbc') || (fb ? 'fb.1.' + fb.ts + '.' + fb.v : '');
    return {
      utm_source: lt.utm_source || '', utm_medium: lt.utm_medium || '', utm_campaign: lt.utm_campaign || '',
      utm_content: lt.utm_content || '', utm_term: lt.utm_term || '',
      gclid: lt.gclid || lt.gbraid || lt.wbraid || '', fbclid: lt.fbclid || '', ttclid: lt.ttclid || read('sholi_ttclid') || '',
      landing_page: lt.landing_page || location.href, referrer: lt.referrer || d.referrer || '',
      first_source: ft.utm_source || (ft.referrer ? new URL(ft.referrer, location.href).hostname : 'direct'),
      first_campaign: ft.utm_campaign || '', first_landing: ft.landing_page || '',
      fbp: cookie('_fbp'), fbc: fbc, ttp: cookie('_ttp'),
      ga_client_id: (cookie('_ga').split('.').slice(-2).join('.')) || ''
    };
  }

  /* ---------- 2. Consent Mode v2 ---------- */
  w.dataLayer = w.dataLayer || [];
  function gtag() { w.dataLayer.push(arguments); }
  w.gtag = w.gtag || gtag;
  var consent = C.requireConsent === false ? 'granted' : (localStorage.getItem(CONSENT_KEY) || '');
  var granted = consent === 'granted';
  w.gtag('consent', 'default', {
    ad_storage: granted ? 'granted' : 'denied',
    ad_user_data: granted ? 'granted' : 'denied',
    ad_personalization: granted ? 'granted' : 'denied',
    analytics_storage: granted ? 'granted' : 'denied',
    functionality_storage: 'granted', security_storage: 'granted',
    wait_for_update: 500
  });

  /* ---------- 3. Nạp script ---------- */
  function loadScript(src) { var s = d.createElement('script'); s.async = true; s.src = src; d.head.appendChild(s); return s; }

  if (C.gtmId) {
    w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    loadScript('https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(C.gtmId));
  }
  if (C.ga4Id && C.loadPixelsDirectly !== false) {
    loadScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(C.ga4Id));
    w.gtag('js', new Date());
    w.gtag('config', C.ga4Id, { send_page_view: true });
  }

  var adPixelsLoaded = false;
  function loadAdPixels() {
    if (adPixelsLoaded || C.loadPixelsDirectly === false) return;
    adPixelsLoaded = true;
    if (C.metaPixelId) {
      /* Meta Pixel base code */
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(w, d, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      w.fbq('init', C.metaPixelId);
      w.fbq('track', 'PageView');
    }
    if (C.tiktokPixelId) {
      /* TikTok Pixel base code */
      !function (w, d, t) { w.TiktokAnalyticsObject = t; var ttq = w[t] = w[t] || []; ttq.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie', 'holdConsent', 'revokeConsent', 'grantConsent']; ttq.setAndDefer = function (t, e) { t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))); }; }; for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]); ttq.instance = function (t) { for (var e = ttq._i[t] || [], n = 0; n < ttq.methods.length; n++) ttq.setAndDefer(e, ttq.methods[n]); return e; }; ttq.load = function (e, n) { var r = 'https://analytics.tiktok.com/i18n/pixel/events.js'; ttq._i = ttq._i || {}; ttq._i[e] = []; ttq._i[e]._u = r; ttq._t = ttq._t || {}; ttq._t[e] = +new Date(); ttq._o = ttq._o || {}; ttq._o[e] = n || {}; var o = d.createElement('script'); o.type = 'text/javascript'; o.async = !0; o.src = r + '?sdkid=' + e + '&lib=' + t; var a = d.getElementsByTagName('script')[0]; a.parentNode.insertBefore(o, a); }; }(w, d, 'ttq');
      w.ttq.load(C.tiktokPixelId);
      w.ttq.page();
    }
  }

  function setConsent(state) {
    try { localStorage.setItem(CONSENT_KEY, state); } catch (e) {}
    consent = state; granted = state === 'granted';
    w.gtag('consent', 'update', {
      ad_storage: state, ad_user_data: state, ad_personalization: state, analytics_storage: state
    });
    w.dataLayer.push({ event: 'consent_update', consent_state: state });
    if (granted) loadAdPixels();
    var b = d.getElementById('consent'); if (b) b.hidden = true;
  }
  if (granted) loadAdPixels();

  /* ---------- 4. Hàm gửi sự kiện thống nhất ---------- */
  // name: tên sự kiện chuẩn của website. Ánh xạ sang từng nền tảng bên dưới.
  var MAP = {
    PageView: { ga: null, fb: null, tt: null },
    ViewContent: { ga: 'view_content', fb: ['track', 'ViewContent'], tt: 'ViewContent' },
    ScrollDepth: { ga: 'scroll_depth', fb: ['trackCustom', 'ScrollDepth'], tt: null },
    ClickCTA: { ga: 'click_cta', fb: ['trackCustom', 'ClickCTA'], tt: 'ClickButton' },
    FormStart: { ga: 'form_start', fb: ['trackCustom', 'FormStart'], tt: null },
    FormSubmit: { ga: 'form_submit', fb: ['trackCustom', 'FormSubmit'], tt: null },
    Lead: { ga: 'generate_lead', fb: ['track', 'Lead'], tt: 'SubmitForm' },
    ClickPhone: { ga: 'click_phone', fb: ['track', 'Contact'], tt: 'Contact' },
    ClickZalo: { ga: 'click_zalo', fb: ['trackCustom', 'ClickZalo'], tt: 'ClickButton' },
    ClickMessenger: { ga: 'click_messenger', fb: ['trackCustom', 'ClickMessenger'], tt: 'ClickButton' }
  };

  function track(name, params, opts) {
    params = params || {}; opts = opts || {};
    var m = MAP[name] || { ga: name.toLowerCase(), fb: ['trackCustom', name], tt: null };
    var eventId = opts.eventId || uuid();
    // dataLayer cho GTM (luôn đẩy – GTM tự áp dụng Consent Mode)
    w.dataLayer.push(Object.assign({ event: name, event_id: eventId }, params));
    if (C.loadPixelsDirectly === false) return eventId;
    if (C.ga4Id && m.ga) w.gtag('event', m.ga, params);
    if (!granted) return eventId;
    if (w.fbq && C.metaPixelId && m.fb) w.fbq(m.fb[0], m.fb[1], params, { eventID: eventId });
    if (w.ttq && C.tiktokPixelId && m.tt) w.ttq.track(m.tt, params, { event_id: eventId });
    return eventId;
  }

  w.SholiTrack = {
    track: track,
    uuid: uuid,
    getAttribution: getAttribution,
    hasAdConsent: function () { return granted; },
    setConsent: setConsent
  };

  /* ---------- 5. Lắng nghe hành vi trên trang ---------- */
  d.addEventListener('DOMContentLoaded', function () {
    // Banner cookie
    var banner = d.getElementById('consent');
    if (banner && C.requireConsent !== false && !consent && (C.gtmId || C.ga4Id || C.metaPixelId || C.tiktokPixelId)) banner.hidden = false;
    d.addEventListener('click', function (e) {
      var c = e.target.closest('[data-consent]');
      if (c) setConsent(c.getAttribute('data-consent'));
      if (e.target.closest('[data-open-consent]') && banner) banner.hidden = false;
    });

    // Click gọi / Zalo / CTA
    d.addEventListener('click', function (e) {
      var a = e.target.closest('a, button');
      if (!a) return;
      var loc = a.getAttribute('data-location') || a.getAttribute('data-cta') || '';
      var href = a.getAttribute('href') || '';
      if (a.getAttribute('data-track') === 'phone' || href.indexOf('tel:') === 0) track('ClickPhone', { location: loc });
      else if (a.getAttribute('data-track') === 'zalo' || href.indexOf('zalo.me') > -1) track('ClickZalo', { location: loc });
      else if (a.getAttribute('data-track') === 'messenger' || href.indexOf('m.me/') > -1 || href.indexOf('messenger.com') > -1) track('ClickMessenger', { location: loc });
      else if (a.hasAttribute('data-cta')) track('ClickCTA', { cta: a.getAttribute('data-cta'), text: (a.textContent || '').trim().slice(0, 60) });
    }, true);

    // Độ sâu cuộn trang 25/50/75/90
    var marks = [25, 50, 75, 90], fired = {};
    var onScroll = function () {
      var h = d.documentElement, max = h.scrollHeight - h.clientHeight;
      if (max <= 0) return;
      var pct = (h.scrollTop || d.body.scrollTop) / max * 100;
      marks.forEach(function (m) { if (pct >= m && !fired[m]) { fired[m] = 1; track('ScrollDepth', { percent: m }); } });
    };
    w.addEventListener('scroll', onScroll, { passive: true });

    // ViewContent khi khách xem các khu vực quan trọng
    if ('IntersectionObserver' in w) {
      var seen = {};
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          var key = en.target.getAttribute('data-view');
          if (en.isIntersecting && !seen[key]) { seen[key] = 1; track('ViewContent', { content_name: key, content_category: 'the_sholi_section' }); io.unobserve(en.target); }
        });
      }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 }); // khi khu vực đi qua giữa màn hình
      d.querySelectorAll('[data-view]').forEach(function (el) { io.observe(el); });
    }
  });
})();
