/* =========================================================
   THE SHOLI – Tương tác giao diện & form đăng ký
   ========================================================= */
(function () {
  'use strict';
  var C = window.SHOLI_CONFIG || {};
  var d = document, w = window;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var T = w.SholiTrack || { track: function () {}, uuid: function () { return String(Date.now()); }, getAttribution: function () { return {}; }, hasAdConsent: function () { return false; } };
  var reduceMotion = w.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Áp dụng cấu hình ---------- */
  function applyConfig() {
    if (C.hotline) $$('[data-hotline-text]').forEach(function (el) { el.textContent = C.hotline; });
    if (C.hotlineTel) $$('[data-hotline]').forEach(function (el) { el.href = 'tel:' + C.hotlineTel; });
    if (C.zaloUrl) $$('[data-zalo]').forEach(function (el) { el.href = C.zaloUrl; });
    if (C.messengerUrl) $$('[data-messenger]').forEach(function (el) { el.href = C.messengerUrl; });
    else $$('[data-messenger]').forEach(function (el) { el.hidden = true; });
    var pf = $('[data-price-fact]');
    if (pf && C.priceFrom) { $('[data-price-text]', pf).textContent = C.priceFrom.replace(/^Từ\s*/i, ''); pf.querySelector('span').textContent = 'Giá từ (tham khảo)'; pf.hidden = false; }
    if (C.legalText) $$('[data-legal-text]').forEach(function (el) { el.textContent = C.legalText; });
    if (C.developerName) { $$('[data-developer-row]').forEach(function (el) { el.hidden = false; }); $$('[data-developer-text]').forEach(function (el) { el.textContent = C.developerName; }); }
    if (C.distributorName) { $$('[data-distributor-row]').forEach(function (el) { el.hidden = false; }); $$('[data-distributor-text]').forEach(function (el) { el.textContent = C.distributorName; }); }
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }
  applyConfig();

  /* ---------- Tiêu đề theo góc quảng cáo (message match) & A/B test ----------
     Link quảng cáo thêm ?angle=kinh-doanh (hoặc utm_content bắt đầu bằng kinh-doanh_...)
     Góc hỗ trợ: kinh-doanh, dau-tu, an-cu, phap-ly, chinh-sach.
     Không có góc: chia ngẫu nhiên 2 biến thể tiêu đề a/b (ép bằng ?v=a hoặc ?v=b). */
  var ANGLES = {
    kinhdoanh: { h: ['Mặt tiền kinh doanh', 'Tầng trên an cư'], s: 'Nhà phố thương mại 6 tầng có thang máy riêng, giữa lõi dân cư hiện hữu sát Aeon Mall Bình Tân và Chợ Kiến Đức 2.' },
    dautu: { h: ['Tài sản thương mại', 'Giới hạn 90 căn'], s: 'Hai mặt tiền An Dương Vương – Phan Đình Thông, sổ riêng từng căn, tại tâm điểm khu Tây Sài Gòn.' },
    ancu: { h: ['Ở rộng 6 tầng', 'Kinh doanh tại gia'], s: 'Thang máy riêng, ban công xanh, các phòng đón gió và ánh sáng tự nhiên – tầng trệt sẵn sàng kinh doanh.' },
    phaply: { h: ['Sổ riêng từng căn', 'An tâm sở hữu'], s: '90 nhà phố thương mại có giấy phép xây dựng riêng từng thửa, VietinBank đồng hành, móng và tường riêng từng căn.' },
    chinhsach: { h: ['Nhận nhà sớm', 'Thanh toán linh hoạt'], s: 'Chính sách thanh toán và ưu đãi cho khách thanh toán nhanh – nhận chi tiết qua Zalo trong ngày.' }
  };
  var VARIANT_B = { h: ['Nhà phố thương mại', 'Hai mặt tiền đường'], s: '90 căn Shop-Living tại 311 An Dương Vương – kinh doanh tầng trệt, an cư tầng trên.' };
  var qs = new URLSearchParams(location.search);
  var keyOf = function (v) { return String(v || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[^a-z]/g, ''); };
  var angle = '';
  (function () {
    var a = keyOf(qs.get('angle'));
    if (!ANGLES[a]) { var uc = keyOf(String(qs.get('utm_content') || '').split(/[_|]/)[0]); a = ANGLES[uc] ? uc : ''; }
    if (!a) { try { a = sessionStorage.getItem('sholi_angle') || ''; } catch (e) {} }
    if (ANGLES[a]) { angle = a; try { sessionStorage.setItem('sholi_angle', a); } catch (e) {} }
  })();
  var abVariant = '';
  (function () {
    var v = (qs.get('v') || '').toLowerCase();
    if (v !== 'a' && v !== 'b') { try { v = localStorage.getItem('sholi_ab') || ''; } catch (e) {} }
    if (v !== 'a' && v !== 'b') v = Math.random() < 0.5 ? 'a' : 'b';
    try { localStorage.setItem('sholi_ab', v); } catch (e) {}
    abVariant = v;
  })();
  (function applyHeadline() {
    var copy = angle ? ANGLES[angle] : (abVariant === 'b' ? VARIANT_B : null);
    var h1 = $('[data-hero-h1]'), sub = $('[data-hero-sub]');
    if (!copy || !h1) return;
    h1.innerHTML = '';
    copy.h.forEach(function (t) { var s = d.createElement('span'); s.textContent = t; h1.appendChild(s); });
    if (sub) sub.textContent = copy.s;
  })();
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ event: 'landing_variant', angle: angle || 'none', ab_variant: angle ? 'angle' : abVariant });

  /* ---------- Header ---------- */
  var header = $('#top-header');
  var mbar = $('#mbar');
  var hero = $('.hero');
  function onScroll() {
    var y = w.scrollY || 0;
    if (header && !header.hasAttribute('data-always-solid')) header.classList.toggle('is-solid', y > 40);
    if (mbar) mbar.classList.toggle('is-visible', !hero || y > hero.offsetHeight * 0.55);
  }
  w.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Hiệu ứng xuất hiện ---------- */
  if ('IntersectionObserver' in w && !reduceMotion) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); rio.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('.reveal').forEach(function (el) { rio.observe(el); });
  } else { $$('.reveal').forEach(function (el) { el.classList.add('is-in'); }); }

  /* ---------- Parallax nhẹ ---------- */
  var px = $$('[data-parallax]');
  if (px.length && !reduceMotion) {
    var ticking = false;
    var update = function () {
      var vh = w.innerHeight;
      px.forEach(function (el) {
        var host = el.closest('[data-parallax-wrap]') || el.parentElement;
        var r = host.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        var speed = parseFloat(el.getAttribute('data-parallax')) || 0.1;
        var offset = (r.top + r.height / 2 - vh / 2) * -speed;
        el.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0)';
      });
      ticking = false;
    };
    w.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* ---------- Bản đồ vị trí ---------- */
  var POIS = [
    // g: nhóm thời gian theo brochure (0 = liền kề); x,y theo sơ đồ vị trí brochure tr.26–27
    { n: 'Chợ Kiến Đức 2', g: 0, x: 1338, y: 600, c: '#f0920f' },
    { n: 'Công viên Lý Chiêu Hoàng', g: 0, x: 1198, y: 466, c: '#2f9a3c' },
    { n: 'Trường Tiểu học Lê Công Phép', g: 0, x: 1322, y: 492, c: '#2a95cf' },
    { n: 'Trường Mầm non Hoa Đào', g: 0, x: 1294, y: 470, c: '#2a95cf' },
    { n: 'Bệnh viện Triều An', g: 5, x: 1185, y: 392, c: '#e2322b' },
    { n: 'Bến xe Miền Tây', g: 5, x: 1293, y: 381, c: '#e8b400' },
    { n: 'UBND Q. Bình Tân (cũ)', g: 5, x: 1117, y: 436, c: '#8f3530' },
    { n: 'MM Mega Market Bình Phú', g: 5, x: 1527, y: 527, c: '#f0920f' },
    { n: 'AEON Mall Bình Tân', g: 10, x: 1126, y: 270, c: '#f0920f' },
    { n: 'Bệnh viện Quốc tế City', g: 10, x: 1085, y: 270, c: '#e2322b' },
    { n: 'Công viên Phú Lâm', g: 10, x: 1520, y: 262, c: '#2f9a3c' }
  ];
  var PLACES = {
    0: ['Chợ Kiến Đức 2', 'Công viên Lý Chiêu Hoàng', 'Trường Tiểu học Lê Công Phép', 'Trường Mầm non Hoa Đào'],
    5: ['Bệnh viện Triều An', 'Bến xe Miền Tây', 'UBND Quận Bình Tân (cũ)', 'MM Mega Market Bình Phú'],
    10: ['AEON Mall Bình Tân', 'Bệnh viện Quốc tế City', 'Công viên Phú Lâm'],
    15: ['Galaxy Kinh Dương Vương', 'Bệnh viện Quốc tế Minh Anh', 'Trung tâm Quận 1'],
    30: ['Sân bay Tân Sơn Nhất']
  };
  var poiLayer = $('#pois');
  if (poiLayer) {
    var NS = 'http://www.w3.org/2000/svg';
    var counters = {};
    POIS.forEach(function (p) {
      counters[p.g] = (counters[p.g] || 0) + 1; p.no = counters[p.g];
      var g = d.createElementNS(NS, 'g'); g.setAttribute('class', 'poi'); g.setAttribute('data-g', p.g); g.setAttribute('data-n', p.n);
      var c = d.createElementNS(NS, 'circle'); c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', 14); c.setAttribute('fill', p.c);
      var t = d.createElementNS(NS, 'text'); t.setAttribute('x', p.x); t.setAttribute('y', p.y + 5); t.setAttribute('text-anchor', 'middle'); t.textContent = p.no;
      var tt = d.createElementNS(NS, 'title'); tt.textContent = p.n;
      g.appendChild(tt); g.appendChild(c); g.appendChild(t); poiLayer.appendChild(g);
    });
    var list = $('#place-list');
    var setGroup = function (grp) {
      $$('.time-tab').forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-group') === String(grp))); });
      $$('.poi', poiLayer).forEach(function (el) {
        var on = el.getAttribute('data-g') === String(grp);
        el.classList.toggle('is-active', on); el.classList.toggle('is-dim', !on && grp < 15);
      });
      $$('.dir').forEach(function (el) { el.style.fontWeight = el.getAttribute('data-dir') === String(grp) ? '800' : ''; });
      var label = grp === 0 ? 'Liền kề' : grp + ' phút';
      var onMap = POIS.filter(function (p) { return p.g === grp; });
      list.innerHTML = PLACES[grp].map(function (n, i) {
        var p = onMap[i];
        var badge = p ? '<i style="background:' + p.c + '">' + p.no + '</i>' : '<i style="background:#b9a79f">↗</i>';
        return '<li data-poi="' + (p ? p.n : '') + '">' + badge + '<span>' + n + '</span><span>' + label + '</span></li>';
      }).join('');
    };
    list.addEventListener('mouseover', function (e) {
      var li = e.target.closest('li'); var n = li && li.getAttribute('data-poi');
      $$('.poi', poiLayer).forEach(function (el) { el.classList.toggle('is-hover', !!n && el.getAttribute('data-n') === n); });
    });
    list.addEventListener('mouseleave', function () { $$('.poi', poiLayer).forEach(function (el) { el.classList.remove('is-hover'); }); });
    $$('.time-tab').forEach(function (b) { b.addEventListener('click', function () { setGroup(+b.getAttribute('data-group')); T.track('ClickCTA', { cta: 'location_tab_' + b.getAttribute('data-group') }); }); });
    setGroup(0);
    // Trên mobile: bản đồ cuộn ngang, canh giữa vị trí dự án
    var mapBox = $('.loc__map');
    if (mapBox && mapBox.scrollWidth > mapBox.clientWidth) mapBox.scrollLeft = (mapBox.scrollWidth - mapBox.clientWidth) * 0.36;
  }

  /* ---------- Công năng từng tầng ---------- */
  var FLOORS = [
    { k: 'thuong', label: 'Sân thượng', title: 'Không gian outdoor · phòng gia nhân', tag: 'Living', img: 'int-roof-1', w: 2582, h: 1500, plan: 'fp-thuong', pw: 352 },
    { k: 't4', label: 'Tầng 4', title: 'Phòng ngủ master · sinh hoạt chung', tag: 'Living', img: 'int-master', w: 2700, h: 1500, plan: 'fp-t4', pw: 358 },
    { k: 't3', label: 'Tầng 3', title: 'Hai phòng ngủ', tag: 'Living', img: 'int-bed', w: 2477, h: 1500, plan: 'fp-t3', pw: 352 },
    { k: 't2', label: 'Tầng 2', title: 'Phòng khách · bếp · ban công', tag: 'Living', img: 'int-living', w: 2525, h: 1500, plan: 'fp-t2', pw: 361 },
    { k: 'lung', label: 'Tầng lửng', title: 'Mở rộng không gian kinh doanh', tag: 'Shop', img: 'int-mezz', w: 2400, h: 1500, plan: 'fp-lung', pw: 352 },
    { k: 'tret', label: 'Tầng trệt', title: 'Không gian kinh doanh mặt tiền', tag: 'Shop', img: 'int-cafe-3', w: 3132, h: 1500, plan: 'fp-tret', pw: 375 }
  ];
  var floorList = $('#floor-list');
  if (floorList) {
    floorList.innerHTML = FLOORS.map(function (f) {
      return '<li><button class="floor-btn" role="tab" type="button" data-floor="' + f.k + '" aria-selected="false"><small>' + f.label + '</small><strong>' + f.title + '</strong><em>' + f.tag + '</em></button></li>';
    }).join('');
    var fImg = $('#floor-img'), fPlan = $('#floor-plan'), fCap = $('#floor-cap');
    var current = FLOORS[5];
    var showFloor = function (k, user) {
      var f = FLOORS.filter(function (x) { return x.k === k; })[0]; current = f;
      $$('.floor-btn', floorList).forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-floor') === k)); });
      fImg.style.opacity = 0;
      var nimg = new Image();
      nimg.onload = function () {
        fImg.srcset = '/assets/img/' + f.img + '-800.webp 800w, /assets/img/' + f.img + '-1400.webp 1400w';
        fImg.src = '/assets/img/' + f.img + '-800.webp'; fImg.width = f.w; fImg.height = f.h;
        fImg.alt = 'Nội thất minh họa ' + f.label.toLowerCase() + ': ' + f.title.toLowerCase();
        fImg.style.opacity = 1;
      };
      nimg.src = '/assets/img/' + f.img + '-800.webp';
      var pimg = $('img', fPlan); pimg.src = '/assets/img/' + f.plan + '-360.webp'; pimg.width = f.pw; pimg.alt = 'Mặt bằng điển hình ' + f.label.toLowerCase();
      fCap.innerHTML = '<b>' + f.label + ':</b> ' + f.title + '. Nội thất minh họa căn mẫu M1 – A08; mặt bằng điển hình theo brochure.';
      if (user) T.track('ClickCTA', { cta: 'floor_' + k });
    };
    floorList.addEventListener('click', function (e) { var b = e.target.closest('.floor-btn'); if (b) showFloor(b.getAttribute('data-floor'), true); });
    fPlan.addEventListener('click', function () { openLightbox([{ src: '/assets/img/' + current.plan + '-360.webp', title: 'Mặt bằng điển hình ' + current.label.toLowerCase() }], 0); });
    showFloor('tret');
  }

  /* ---------- Tabs mặt bằng ---------- */
  var tabs = $$('.tabs .tab');
  function selectTab(tab) {
    tabs.forEach(function (t) {
      var on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      d.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    T.track('ViewContent', { content_name: 'plans_' + tab.id.replace('tab-', '') });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { var n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length]; n.focus(); selectTab(n); }
    });
  });

  /* ---------- Lightbox (phóng to, kéo, chụm 2 ngón) ---------- */
  var lb = $('#lightbox'), lbImg = $('#lb-img'), lbStage = $('#lb-stage'), lbTitle = $('#lb-title'), lbCount = $('#lb-count');
  var items = [], idx = 0, scale = 1, tx = 0, ty = 0, baseW = 0, baseH = 0, lastFocus = null;
  function applyT() { lbImg.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ')'; }
  function fit() {
    var sw = lbStage.clientWidth, sh = lbStage.clientHeight;
    var iw = lbImg.naturalWidth || 1, ih = lbImg.naturalHeight || 1;
    var k = Math.min(sw * 0.96 / iw, sh * 0.96 / ih, 3);
    baseW = iw * k; baseH = ih * k;
    lbImg.style.width = baseW + 'px'; lbImg.style.height = baseH + 'px'; lbImg.style.maxWidth = 'none'; lbImg.style.maxHeight = 'none';
    lbImg.style.left = '0'; lbImg.style.top = '0';
    scale = 1; tx = (sw - baseW) / 2; ty = (sh - baseH) / 2; applyT();
  }
  function zoomAt(f, cx, cy) {
    var ns = Math.min(Math.max(scale * f, 1), 6);
    if (ns === scale) return;
    if (cx == null) { cx = lbStage.clientWidth / 2; cy = lbStage.clientHeight / 2; }
    tx = cx - (cx - tx) * (ns / scale); ty = cy - (cy - ty) * (ns / scale); scale = ns;
    if (scale === 1) { fit(); return; }
    applyT();
  }
  function show(i) {
    idx = (i + items.length) % items.length;
    var it = items[idx];
    lbTitle.textContent = it.title || '';
    lbCount.textContent = items.length > 1 ? (idx + 1) + ' / ' + items.length : '';
    $$('.lightbox__nav', lb).forEach(function (b) { b.hidden = items.length < 2; });
    lbImg.style.opacity = 0;
    lbImg.onload = function () { fit(); lbImg.style.opacity = 1; };
    lbImg.src = it.src; lbImg.alt = it.title || '';
  }
  function openLightbox(list, i) {
    items = list; lastFocus = d.activeElement;
    lb.hidden = false; d.body.classList.add('is-locked');
    show(i || 0);
    $('[data-lb-close]', lb).focus();
    T.track('ViewContent', { content_name: 'zoom_' + (list[i || 0].title || 'image') });
  }
  function closeLightbox() { lb.hidden = true; d.body.classList.remove('is-locked'); lbImg.removeAttribute('src'); if (lastFocus) lastFocus.focus(); }
  if (lb) {
    $$('[data-gallery]').forEach(function (g) {
      g.addEventListener('click', function (e) {
        var b = e.target.closest('[data-src]'); if (!b) return;
        var all = $$('[data-src]', g);
        openLightbox(all.map(function (x) { return { src: x.getAttribute('data-src'), title: x.getAttribute('data-title') }; }), all.indexOf(b));
      });
    });
    lb.addEventListener('click', function (e) {
      if (e.target.closest('[data-lb-close]')) closeLightbox();
      var z = e.target.closest('[data-zoom]'); if (z) zoomAt(z.getAttribute('data-zoom') === '1' ? 1.5 : 1 / 1.5);
      var n = e.target.closest('[data-lb-nav]'); if (n) show(idx + (+n.getAttribute('data-lb-nav')));
      if (e.target.closest('[data-lb-cta]')) { closeLightbox(); openModal({ interest: 'Quan tâm mặt bằng', cta: 'lightbox_register' }); }
    });
    d.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === '+' || e.key === '=') zoomAt(1.5);
      if (e.key === '-') zoomAt(1 / 1.5);
    });
    lbStage.addEventListener('wheel', function (e) {
      e.preventDefault(); var r = lbStage.getBoundingClientRect();
      zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });
    var pointers = {}, startDist = 0, startScale = 1, lastX = 0, lastY = 0, moved = false, lastTap = 0;
    lbStage.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button')) return;
      lbStage.setPointerCapture(e.pointerId); pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(pointers);
      if (ids.length === 2) { var a = pointers[ids[0]], b = pointers[ids[1]]; startDist = Math.hypot(a.x - b.x, a.y - b.y); startScale = scale; }
      lastX = e.clientX; lastY = e.clientY; moved = false; lbStage.classList.add('is-dragging');
    });
    lbStage.addEventListener('pointermove', function (e) {
      if (!pointers[e.pointerId]) return;
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(pointers), r = lbStage.getBoundingClientRect();
      if (ids.length === 2) {
        var a = pointers[ids[0]], b = pointers[ids[1]];
        var dist = Math.hypot(a.x - b.x, a.y - b.y);
        zoomAt((startScale * dist / startDist) / scale, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
        moved = true;
      } else if (ids.length === 1) {
        var dx = e.clientX - lastX, dy = e.clientY - lastY;
        if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
        if (scale > 1) { tx += dx; ty += dy; applyT(); }
        lastX = e.clientX; lastY = e.clientY;
      }
    });
    var endPtr = function (e) {
      var wasSingle = Object.keys(pointers).length === 1;
      delete pointers[e.pointerId];
      if (!Object.keys(pointers).length) lbStage.classList.remove('is-dragging');
      if (wasSingle && !moved) {
        var now = Date.now(), r = lbStage.getBoundingClientRect();
        if (now - lastTap < 300) { if (scale > 1) fit(); else zoomAt(2.2, e.clientX - r.left, e.clientY - r.top); lastTap = 0; }
        else lastTap = now;
      }
    };
    lbStage.addEventListener('pointerup', endPtr);
    lbStage.addEventListener('pointercancel', endPtr);
    w.addEventListener('resize', function () { if (!lb.hidden) fit(); });
  }

  /* ---------- Popup form ---------- */
  var modal = $('#form-modal'), slot = $('#modal-form-slot'), srcForm = $('#lead-form');
  var modalLastFocus = null;
  var modalTitle = $('#modal-title'), modalTitleDefault = modalTitle ? modalTitle.textContent : '';
  function ensureModalForm() {
    if (!slot || slot.firstChild || !srcForm) return;
    var clone = srcForm.cloneNode(true);
    clone.id = 'lead-form-popup';
    clone.setAttribute('data-location', 'popup');
    $$('[id]', clone).forEach(function (el) { el.id = 'm-' + el.id; });
    $$('label[for]', clone).forEach(function (el) { el.setAttribute('for', 'm-' + el.getAttribute('for')); });
    slot.appendChild(clone);
    bindForm(clone);
  }
  function openModal(opts) {
    opts = opts || {};
    if (!modal) return;
    ensureModalForm();
    modalLastFocus = d.activeElement;
    if (modalTitle) modalTitle.textContent = opts.title || modalTitleDefault;
    modal.hidden = false; d.body.classList.add('is-locked');
    var f = $('form', modal);
    if (opts.interest) { var r = $('input[name="interest"][value="' + opts.interest + '"]', f); if (r) r.checked = true; }
    f.setAttribute('data-cta', opts.cta || '');
    setTimeout(function () { var i = $('input[name="name"]', f); if (i) i.focus({ preventScroll: true }); }, 60);
  }
  function closeModal() { if (!modal || modal.hidden) return; modal.hidden = true; d.body.classList.remove('is-locked'); if (modalLastFocus) modalLastFocus.focus(); }
  d.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open-form]');
    if (o) {
      e.preventDefault();
      // Trên trang có form, nếu khách đã ở gần form thì cuộn tới form, ngược lại mở popup
      openModal({ interest: o.getAttribute('data-interest'), cta: o.getAttribute('data-cta') });
    }
    if (e.target.closest('[data-close]')) closeModal();
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

  /* ---------- Popup khi khách sắp rời trang (chỉ máy tính, 1 lần/phiên, sau 10 giây) ---------- */
  if (C.exitIntent && modal && w.matchMedia('(min-width: 1080px) and (pointer: fine)').matches) {
    var readyAt = Date.now() + 10000;
    var seen = function () { try { return !!sessionStorage.getItem('sholi_exit') || !!sessionStorage.getItem('sholi_done'); } catch (e) { return true; } };
    d.addEventListener('mouseout', function (e) {
      if (e.relatedTarget || e.clientY > 0 || Date.now() < readyAt || seen() || !modal.hidden || (lb && !lb.hidden)) return;
      try { sessionStorage.setItem('sholi_exit', '1'); } catch (er) {}
      openModal({ title: 'Nhận chính sách bán hàng trước khi rời đi?', interest: 'Quan tâm chính sách bán hàng', cta: 'exit_intent' });
      T.track('ClickCTA', { cta: 'exit_intent_shown' });
    });
  }

  /* ---------- Form đăng ký ---------- */
  function normalizePhone(v) {
    var s = String(v || '').replace(/[^\d+]/g, '');
    if (s.indexOf('+84') === 0) s = '0' + s.slice(3);
    else if (s.indexOf('84') === 0 && s.length === 11) s = '0' + s.slice(2);
    return s.replace(/\D/g, '');
  }
  function validPhone(p) { return /^0(3|5|7|8|9)\d{8}$/.test(p) || /^02\d{9}$/.test(p); }
  function setErr(input, msg) {
    var field = input.closest('.field') || input.closest('.check');
    if (!field) return;
    field.classList.toggle('has-error', !!msg);
    var el = $('.field-error', field); if (el) el.textContent = msg || '';
    if (input.setAttribute) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }

  function bindForm(form) {
    var startedAt = Date.now(), started = false;
    var loc = form.getAttribute('data-location') || 'section';
    form.addEventListener('focusin', function () {
      if (started) return; started = true; startedAt = Math.min(startedAt, Date.now());
      T.track('FormStart', { form_location: loc });
    });
    form.addEventListener('input', function (e) { if (e.target.name) setErr(e.target, ''); });
    form.addEventListener('change', function (e) {
      if (e.target.name === 'interest') { var fs = e.target.closest('.field'); fs.classList.remove('has-error'); $('.field-error', fs).textContent = ''; }
      if (e.target.name === 'consent') e.target.closest('.check').classList.remove('has-error');
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = $('.form-status', form), btn = $('button[type="submit"]', form);
      status.className = 'form-status'; status.textContent = '';
      var name = form.elements.name, phone = form.elements.phone, email = form.elements.email, consent = form.elements.consent;
      // Form đầy đủ: chọn nhu cầu; form ngắn (hero): nhu cầu mặc định ở trường ẩn
      var interest = form.querySelector('input[name="interest"]:checked') || form.querySelector('input[type="hidden"][name="interest"]');
      var ok = true, first = null;
      var nm = name.value.trim().replace(/\s+/g, ' ');
      if (nm.length < 2) { setErr(name, 'Vui lòng nhập họ và tên.'); ok = false; first = first || name; }
      var ph = normalizePhone(phone.value);
      if (!validPhone(ph)) { setErr(phone, 'Số điện thoại chưa đúng. Ví dụ: 0912 345 678.'); ok = false; first = first || phone; }
      var em = email ? email.value.trim() : '';
      if (em &&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { setErr(email, 'Email chưa đúng định dạng.'); ok = false; first = first || email; }
      if (!interest) { var fs = form.querySelector('input[name="interest"]').closest('.field'); fs.classList.add('has-error'); $('.field-error', fs).textContent = 'Vui lòng chọn nhu cầu quan tâm.'; ok = false; first = first || form.querySelector('input[name="interest"]'); }
      if (!consent.checked) { consent.closest('.check').classList.add('has-error'); ok = false; first = first || consent; }
      T.track('FormSubmit', { form_location: loc, valid: ok });
      if (!ok) { status.className = 'form-status is-error'; status.textContent = 'Vui lòng kiểm tra lại các thông tin được đánh dấu.'; if (first) first.focus(); return; }

      var eventId = T.uuid();
      var payload = Object.assign({
        name: nm, phone: ph, email: em, interest: interest.value,
        consent: true, marketing: !!(form.elements.marketing && form.elements.marketing.checked),
        website: form.elements.website ? form.elements.website.value : '',
        form_location: loc, cta: form.getAttribute('data-cta') || '',
        form_version: C.formVersion || '', elapsed_ms: Date.now() - startedAt,
        angle: angle, ab_variant: angle ? 'angle' : abVariant,
        event_id: eventId, ad_consent: T.hasAdConsent(),
        page_url: location.href.split('#')[0], page_title: d.title
      }, T.getAttribution());

      btn.setAttribute('aria-busy', 'true'); btn.disabled = true;
      var ctrl = 'AbortController' in w ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 30000);
      fetch(C.apiEndpoint || '/api/lead', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload), signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, body: j }; }); })
        .then(function (res) {
          clearTimeout(timer);
          if (res.status >= 200 && res.status < 300 && res.body && res.body.ok) {
            // Chỉ ghi nhận Lead khi server xác nhận đã lưu thành công
            try {
              sessionStorage.setItem('sholi_lead', JSON.stringify({ event_id: res.body.event_id || eventId, interest: interest.value, form_location: loc, duplicate: !!res.body.duplicate, ts: Date.now() }));
              sessionStorage.setItem('sholi_lead_name', nm.split(' ').slice(-1)[0]);
              sessionStorage.setItem('sholi_done', '1');
            } catch (er) {}
            status.className = 'form-status is-ok';
            status.textContent = 'Đăng ký thành công! Đội ngũ tư vấn sẽ sớm liên hệ với bạn.';
            form.reset();
            setTimeout(function () { location.href = C.thankYouUrl || '/cam-on'; }, 900);
          } else {
            var msg = (res.body && res.body.error) || 'Chưa gửi được thông tin. Vui lòng thử lại hoặc gọi hotline.';
            if (res.body && res.body.field === 'phone') setErr(phone, msg);
            status.className = 'form-status is-error'; status.textContent = msg;
            btn.removeAttribute('aria-busy'); btn.disabled = false;
          }
        })
        .catch(function () {
          clearTimeout(timer);
          status.className = 'form-status is-error';
          status.innerHTML = 'Kết nối bị gián đoạn. Vui lòng thử lại hoặc gọi <a href="tel:' + (C.hotlineTel || '') + '">' + (C.hotline || 'hotline') + '</a>.';
          btn.removeAttribute('aria-busy'); btn.disabled = false;
        });
    });
  }
  $$('[data-lead-form]').forEach(bindForm);
})();
