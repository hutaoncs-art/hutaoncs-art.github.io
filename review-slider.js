/* review-slider.js — slider ulasan (geser kanan-kiri). Data dari reviews.js */
(function () {
  'use strict';

  var root = document.getElementById('ulasan');
  if (!root) return;

  var track = document.getElementById('rvTrack');
  var ui = root.querySelector('.rv-ui');
  var empty = root.querySelector('.rv-empty');
  var summary = document.getElementById('rvSummary');
  var prev = document.getElementById('rvPrev');
  var next = document.getElementById('rvNext');
  var bar = document.getElementById('rvBar');

  var list = Array.isArray(window.DX_REVIEWS) ? window.DX_REVIEWS : [];
  var data = list.filter(function (r) { return r && r.nama && r.teks; });
  if (!data.length) { empty.hidden = false; return; }

  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function stars(v) {
    var n = Math.max(1, Math.min(5, Math.round(Number(v) || 5)));
    return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n);
  }

  /* ---------- ringkasan ---------- */
  var meta = window.DX_REVIEWS_META || {};
  if (meta.rating && meta.total) {
    summary.textContent = 'Rating ' + String(meta.rating).replace('.', ',') + ' dari ' + meta.total +
      ' ulasan di Google. Geser untuk membaca ulasan pelanggan.';
  } else {
    summary.textContent = data.length + ' ulasan pelanggan dari Google Maps. Geser untuk membaca lebih banyak.';
  }

  /* ---------- kartu ---------- */
  data.forEach(function (r, i) {
    var card = el('article', 'rv-card');
    card.setAttribute('role', 'group');
    card.setAttribute('aria-roledescription', 'slide');
    card.setAttribute('aria-label', (i + 1) + ' dari ' + data.length);

    var head = el('div', 'rv-head');
    head.appendChild(el('span', 'rv-avatar rv-c' + (i % 5), String(r.nama).trim().charAt(0).toUpperCase()));
    var who = el('div', 'rv-who');
    who.appendChild(el('strong', 'rv-name', r.nama));
    var meta2 = [r.tanggal, r.cabang ? 'Cabang ' + r.cabang : ''].filter(Boolean).join(' · ');
    if (meta2) who.appendChild(el('span', 'rv-meta', meta2));
    head.appendChild(who);
    card.appendChild(head);

    var st = el('div', 'rv-stars', stars(r.rating));
    st.setAttribute('role', 'img');
    st.setAttribute('aria-label', (Math.round(Number(r.rating) || 5)) + ' dari 5 bintang');
    card.appendChild(st);

    var txt = el('p', 'rv-text', r.teks);
    card.appendChild(txt);
    var more = el('button', 'rv-more', 'Selengkapnya');
    more.type = 'button'; more.hidden = true; more.setAttribute('aria-expanded', 'false');
    more.addEventListener('click', function () {
      var open = card.classList.toggle('is-open');
      more.textContent = open ? 'Tutup' : 'Selengkapnya';
      more.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    card.appendChild(more);
    card.appendChild(el('span', 'rv-src', 'Ulasan Google'));
    track.appendChild(card);
  });

  track.hidden = false;
  ui.hidden = false;
  track.setAttribute('aria-label', 'Daftar ulasan, geser kanan atau kiri');

  function checkClamp() {
    Array.prototype.forEach.call(track.querySelectorAll('.rv-card'), function (c) {
      var t = c.querySelector('.rv-text'), m = c.querySelector('.rv-more');
      if (c.classList.contains('is-open')) { m.hidden = false; return; }
      m.hidden = !(t.scrollHeight > t.clientHeight + 1);
    });
  }

  /* ---------- geser ---------- */
  function gap() {
    var cs = window.getComputedStyle(track);
    return parseFloat(cs.columnGap || cs.gap) || 16;
  }
  function cardStep() {
    var c = track.querySelector('.rv-card');
    return c ? c.getBoundingClientRect().width + gap() : track.clientWidth;
  }
  function move(dir) {
    var step = cardStep();
    var visible = Math.max(1, Math.floor((track.clientWidth + gap()) / step));
    track.scrollBy({ left: dir * visible * step, behavior: reduce ? 'auto' : 'smooth' });
  }

  var ticking = false;
  function update() {
    ticking = false;
    var max = track.scrollWidth - track.clientWidth;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max - 2;
    var pct = track.scrollWidth > 0 ? ((track.scrollLeft + track.clientWidth) / track.scrollWidth) * 100 : 100;
    bar.style.width = Math.min(100, Math.max(0, pct)) + '%';
  }
  function schedule() { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } }

  prev.addEventListener('click', function () { move(-1); });
  next.addEventListener('click', function () { move(1); });
  track.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', function () { schedule(); checkClamp(); });
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
  });

  /* seret dengan mouse di desktop (di HP sudah bisa digeser dengan jari) */
  var down = false, moved = false, sx = 0, sl = 0;
  track.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    if (e.target.closest && e.target.closest('button')) return;
    down = true; moved = false; sx = e.clientX; sl = track.scrollLeft;
  });
  window.addEventListener('pointermove', function (e) {
    if (!down) return;
    var dx = e.clientX - sx;
    if (Math.abs(dx) > 4) { moved = true; track.classList.add('is-drag'); }
    if (moved) track.scrollLeft = sl - dx;
  });
  window.addEventListener('pointerup', function () {
    if (!down) return;
    down = false;
    track.classList.remove('is-drag');
  });
  track.addEventListener('click', function (e) {
    if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; }
  }, true);

  update();
  checkClamp();
  window.addEventListener('load', function () { checkClamp(); update(); });
})();
