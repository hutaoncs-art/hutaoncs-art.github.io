/* cabang.js — pemilih cabang, peta, dan tombol "Konter Terdekat"
 *
 * Opsi prioritas diatur di index.html, pada tag <section id="cabang">:
 *   data-prioritas="ump"        -> UMP didahulukan (default)
 *   data-prioritas="purwokerto" -> Purwokerto didahulukan
 *   data-prioritas="sokaraja"   -> Sokaraja didahulukan
 *   data-prioritas="semua"      -> tanpa prioritas, murni urut jarak
 *   data-margin-km="3"          -> cabang prioritas tetap naik ke urutan 1
 *                                  selama selisih jaraknya dari cabang
 *                                  paling dekat <= angka ini (km)
 */
(function () {
  'use strict';

  var root = document.getElementById('cabang');
  if (!root) return;

  var ORDER = ['ump', 'purwokerto', 'sokaraja'];
  var ALIAS = { ump: 'ump', purwokerto: 'purwokerto', pwt: 'purwokerto', sokaraja: 'sokaraja' };

  var cards = Array.prototype.slice.call(root.querySelectorAll('.branch-card'));
  var byId = {};
  cards.forEach(function (c) { byId[c.getAttribute('data-branch')] = c; });

  var frame = document.getElementById('branchMap');
  var mapOpen = document.getElementById('branchMapOpen');
  var btn = document.getElementById('btnNearest');
  var btnLabel = btn ? btn.querySelector('span') : null;
  var statusEl = document.getElementById('finderStatus');
  var listEl = document.getElementById('nearestResult');
  var hintText = statusEl ? statusEl.textContent : '';

  var prioId = ALIAS[(root.getAttribute('data-prioritas') || 'ump').toLowerCase()] || null;
  var margin = parseFloat(root.getAttribute('data-margin-km'));
  if (isNaN(margin) || margin < 0) margin = 3;

  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var current = frame ? (frame.getAttribute('data-branch') || 'ump') : null;
  var located = false;

  /* ---------- urutan default ---------- */
  function defaultOrder() {
    var o = ORDER.slice();
    if (prioId && o.indexOf(prioId) > -1) {
      o.splice(o.indexOf(prioId), 1);
      o.unshift(prioId);
    }
    return o;
  }

  function applyOrder(ids) {
    ids.forEach(function (id, i) { if (byId[id]) byId[id].style.order = i; });
  }

  /* ---------- peta ---------- */
  function selectBranch(id) {
    var card = byId[id];
    if (!card) return;
    cards.forEach(function (c) {
      var on = c === card;
      c.classList.toggle('is-active', on);
      var b = c.querySelector('[data-action="show-map"]');
      if (b) b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (frame && current !== id) {
      frame.src = card.getAttribute('data-embed');
      frame.setAttribute('data-branch', id);
      current = id;
    }
    if (mapOpen) mapOpen.href = card.getAttribute('data-gmaps');
  }

  function ensureMapVisible() {
    if (!frame) return;
    var r = frame.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    if (r.top < 60 || r.bottom > vh) {
      frame.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    }
  }

  /* ---------- jarak ---------- */
  function km(lat1, lng1, lat2, lng2) {
    var R = 6371, rad = Math.PI / 180;
    var dLat = (lat2 - lat1) * rad, dLng = (lng2 - lng1) * rad;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function fmt(d) {
    return d < 1 ? Math.round(d * 1000) + ' m' : d.toFixed(1).replace('.', ',') + ' km';
  }

  function rank(lat, lng) {
    var list = cards.map(function (c) {
      return {
        id: c.getAttribute('data-branch'),
        card: c,
        d: km(lat, lng, parseFloat(c.getAttribute('data-lat')), parseFloat(c.getAttribute('data-lng')))
      };
    }).sort(function (a, b) { return a.d - b.d; });

    list[0].nearest = true;

    if (prioId) {
      var idx = list.map(function (x) { return x.id; }).indexOf(prioId);
      if (idx > 0 && list[idx].d - list[0].d <= margin) {
        list.unshift(list.splice(idx, 1)[0]);
      }
    }
    list.forEach(function (x) { x.prio = (x.id === prioId); });
    return list;
  }

  /* ---------- render hasil ---------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function link(cls, text, href, external) {
    var a = el('a', cls, text);
    a.href = href;
    if (external) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  }

  function render(list, lat, lng) {
    listEl.textContent = '';
    list.forEach(function (x, i) {
      var name = x.card.getAttribute('data-name');
      var li = el('li', 'nearest-item' + (i === 0 ? ' is-first' : ''));
      li.setAttribute('data-branch', x.id);

      var info = el('div', 'nearest-info');
      var head = el('div', 'nearest-head');
      head.appendChild(el('strong', 'nearest-name', name));
      if (x.nearest) head.appendChild(el('span', 'branch-badge badge-near', 'Terdekat'));
      if (x.prio) head.appendChild(el('span', 'branch-badge badge-prio', 'Prioritas'));
      info.appendChild(head);
      info.appendChild(el('span', 'nearest-dist', '± ' + fmt(x.d) + ' dari lokasimu (garis lurus)'));
      li.appendChild(info);

      var acts = el('div', 'nearest-actions');
      var show = el('button', 'btn btn-ghost', 'Lihat di peta');
      show.type = 'button';
      show.addEventListener('click', function () { selectBranch(x.id); ensureMapVisible(); });
      acts.appendChild(show);
      acts.appendChild(link('btn btn-primary', 'Rute', routeUrl(x.card, lat, lng), true));
      li.appendChild(acts);

      listEl.appendChild(li);
    });
    listEl.hidden = false;
  }

  function routeUrl(card, lat, lng) {
    var url = 'https://www.google.com/maps/dir/?api=1&destination=' +
      card.getAttribute('data-lat') + ',' + card.getAttribute('data-lng') + '&travelmode=driving';
    if (lat != null) url += '&origin=' + lat + ',' + lng;
    return url;
  }

  /* ---------- lokasi ---------- */
  function setStatus(msg, isError) {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.classList.toggle('is-error', !!isError);
  }

  function setBusy(busy) {
    btn.disabled = busy;
    btn.setAttribute('aria-busy', busy ? 'true' : 'false');
    btnLabel.textContent = busy ? 'Mencari lokasi…' : (located ? 'Perbarui Lokasi Saya' : 'Cari Konter Terdekat');
  }

  function fail(msg) {
    setBusy(false);
    setStatus(msg, true);
    listEl.hidden = true;
  }

  function onPosition(pos) {
    var lat = pos.coords.latitude, lng = pos.coords.longitude;
    located = true;
    var list = rank(lat, lng);
    render(list, lat, lng);
    cards.forEach(function (c) {
      var r = c.querySelector('[data-role="route"]');
      if (r) r.href = routeUrl(c, lat, lng);
    });
    selectBranch(list[0].id);
    try { window.dispatchEvent(new CustomEvent('dx:nearest', { detail: { id: list[0].id } })); } catch (e) {}
    setBusy(false);
    setStatus('Urutan cabang di bawah sudah disesuaikan dengan lokasimu. Jarak dihitung garis lurus, bukan jarak jalan.');
    applyOrder(list.map(function (x) { return x.id; }));
    listEl.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
  }

  function onError(err) {
    var msg = 'Lokasi tidak bisa diambil. Silakan pilih cabang secara manual di bawah.';
    if (err && err.code === 1) {
      msg = 'Izin lokasi ditolak. Aktifkan izin lokasi untuk situs ini di pengaturan browser, atau pilih cabang secara manual.';
    } else if (err && err.code === 2) {
      msg = 'Lokasimu belum terdeteksi. Pastikan GPS / layanan lokasi aktif, lalu coba lagi.';
    } else if (err && err.code === 3) {
      msg = 'Pencarian lokasi terlalu lama. Coba lagi, atau pilih cabang secara manual.';
    }
    fail(msg);
  }

  function locate() {
    if (!('geolocation' in navigator)) {
      fail('Browser ini belum mendukung lokasi. Silakan pilih cabang secara manual di bawah.');
      return;
    }
    if (window.isSecureContext === false) {
      fail('Fitur lokasi hanya berjalan lewat koneksi aman (https).');
      return;
    }
    setBusy(true);
    setStatus('Mengambil lokasimu… izinkan akses lokasi jika diminta browser.');
    navigator.geolocation.getCurrentPosition(onPosition, onError, {
      enableHighAccuracy: false,
      timeout: 12000,
      maximumAge: 120000
    });
  }

  /* ---------- init ---------- */
  var order = defaultOrder();
  applyOrder(order);
  selectBranch(order[0]);

  root.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-action="show-map"]') : null;
    if (!t) return;
    var card = t.closest('.branch-card');
    if (card) { selectBranch(card.getAttribute('data-branch')); ensureMapVisible(); }
  });

  if (btn) {
    btn.addEventListener('click', locate);
    // dari halaman cabang: index.html?cari=1#cabang -> langsung minta lokasi
    if (/[?&]cari=1(&|$)/.test(window.location.search)) locate();
  }
  if (statusEl && !statusEl.textContent) statusEl.textContent = hintText;
})();
