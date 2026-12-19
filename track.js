/* track.js — pelacakan konversi untuk iklan (Google Ads / GA4 / Meta Pixel)
 *
 * Skrip ini TIDAK memuat tag apa pun. Ia hanya mengirim event ke tag yang Anda pasang sendiri:
 *   - Google Tag Manager  -> event masuk ke window.dataLayer
 *   - GA4 / Google Ads (gtag.js) -> dikirim lewat gtag('event', ...)
 *   - Meta Pixel -> fbq('track','Contact') untuk klik WA / telepon / form
 * Pasang SATU saja (GTM atau gtag.js) di <head>, supaya event tidak ganda.
 *
 * Event: wa_click, call_click, route_click, map_open, nearest_click, nearest_result, form_submit
 * Parameter: cabang (ump|purwokerto|sokaraja|umum), page, ref (asal iklan)
 *
 * Kode asal iklan: klik iklan dengan ?gclid / ?fbclid / ?utm_source=... otomatis ditambahkan
 * ke pesan WhatsApp sebagai "[ref: google-ads/nama-kampanye]" agar Anda tahu chat itu dari iklan mana.
 */
(function () {
  'use strict';

  var P = new URLSearchParams(window.location.search);
  var ref = null;

  var src = (P.get('gclid') || P.get('gbraid') || P.get('wbraid')) ? 'google-ads'
          : P.get('fbclid') ? 'meta-ads'
          : P.get('utm_source');
  if (src) {
    var camp = P.get('utm_campaign');
    ref = (src + (camp ? '/' + camp : '')).slice(0, 60);
  }
  try {
    if (ref) sessionStorage.setItem('dx_ref', ref);
    else ref = sessionStorage.getItem('dx_ref');
  } catch (e) { /* storage bisa diblokir; abaikan */ }

  /* ---- tambahkan kode asal ke link WhatsApp ---- */
  if (ref) {
    var tag = ' [ref: ' + ref + ']';
    Array.prototype.forEach.call(document.querySelectorAll('a[href*="wa.me/"]'), function (a) {
      var href = a.getAttribute('href');
      var q = href.indexOf('?');
      var base = q > -1 ? href.slice(0, q) : href;
      var params = new URLSearchParams(q > -1 ? href.slice(q + 1) : '');
      var text = params.get('text') || 'Halo Doxter Ponsel';
      a.setAttribute('href', base + '?text=' + encodeURIComponent(text + tag));
    });
  }

  /* ---- kirim event ---- */
  function send(name, params) {
    params = params || {};
    params.page = window.location.pathname;
    if (ref) params.ref = ref;
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', name, params);
      } else {
        window.dataLayer = window.dataLayer || [];
        var o = { event: name };
        for (var k in params) if (Object.prototype.hasOwnProperty.call(params, k)) o[k] = params[k];
        window.dataLayer.push(o);
      }
      if (typeof window.fbq === 'function' && (name === 'wa_click' || name === 'call_click' || name === 'form_submit')) {
        window.fbq('track', 'Contact', params);
      }
    } catch (e) { /* jangan pernah mengganggu halaman */ }
  }

  function branchOf(el) {
    var n = el.closest ? el.closest('[data-branch]') : null;
    if (n) return n.getAttribute('data-branch');
    var m = window.location.pathname.match(/lokasi-(ump|purwokerto|sokaraja)/);
    return m ? m[1] : 'umum';
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a,button') : null;
    if (!a) return;
    var h = a.getAttribute('href') || '';
    var p = { cabang: branchOf(a) };
    if (h.indexOf('wa.me/') > -1) send('wa_click', p);
    else if (h.indexOf('tel:') === 0) send('call_click', p);
    else if (a.getAttribute('data-role') === 'route') send('route_click', p);
    else if (/google\.com\/maps|maps\.app\.goo\.gl/.test(h)) send('map_open', p);
    else if (a.id === 'btnNearest') send('nearest_click', { cabang: 'umum' });
  }, true);

  document.addEventListener('submit', function (e) {
    if (e.target && e.target.id === 'cekgratisForm') send('form_submit', { cabang: 'umum' });
  }, true);

  window.addEventListener('dx:nearest', function (e) {
    send('nearest_result', { cabang: (e.detail && e.detail.id) || 'umum' });
  });
})();
