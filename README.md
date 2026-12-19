# Doxter Ponsel — website statis

HTML + CSS + JS biasa, tanpa build. Di-host di GitHub Pages (domain: `doxterponsel.my.id`, lihat `CNAME`).

## Struktur
- Halaman utama: `index.html`, `layanan.html`, `kerusakan.html`, `brand.html`, `testimoni.html`, `faq.html`, `kontak.html`
- Cabang: `lokasi-ump.html`, `lokasi-purwokerto.html`, `lokasi-sokaraja.html`
- Wilayah: `wilayah/*.html`
- Gaya & skrip: `style.css`, `cabang.css`, `main.js` (menu, form), `cabang.js` (peta + konter terdekat), `track.js` (pelacakan iklan)

## Opsi prioritas cabang (konter terdekat)
Di `index.html` dan `kontak.html`: `<section id="cabang" data-prioritas="ump" data-margin-km="3">`
- `data-prioritas`: `ump` | `purwokerto` | `sokaraja` | `semua`
- `data-margin-km`: cabang prioritas tetap di urutan 1 selama selisih jaraknya dari cabang terdekat <= angka ini (km).
Fitur lokasi hanya jalan lewat HTTPS (aktifkan *Enforce HTTPS* di Settings → Pages).

## Iklan & pelacakan
`track.js` mengirim event `wa_click`, `call_click`, `route_click`, `map_open`, `nearest_click`, `nearest_result`, `form_submit`
ke tag yang Anda pasang sendiri di `<head>` (pilih SATU: Google Tag Manager atau gtag.js; Meta Pixel boleh ditambah).
Link iklan dengan `?gclid`, `?fbclid`, atau `?utm_source=...&utm_campaign=...` menambahkan `[ref: ...]` ke pesan WhatsApp.

## Ulasan Google (slider di beranda)
- Data ulasan ada di `reviews.js` (nama, rating, tanggal, cabang, teks). Salin ulasan ASLI dari Google Business Profile.
- Selama `reviews.js` kosong, slider disembunyikan dan hanya tombol ke Google Maps yang tampil.
- Opsional: isi `DX_REVIEWS_META` dengan rating dan jumlah ulasan resmi dari Google.

## Yang perlu diisi
- `lokasi-ump.html`: komentar `TODO` (alamat lengkap dan jam buka UMP).
- `server.js` + `package.json` adalah server Node/Express untuk dev lokal dan **tidak dipakai GitHub Pages**
  (butuh folder `data/phones.json` yang tidak ada di repo). Aman dihapus kalau tidak dipakai.
