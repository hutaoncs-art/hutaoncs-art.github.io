# Doxter Ponsel — website statis

HTML + CSS + JS biasa, tanpa build. Siap untuk GitHub Pages.

## Deploy
1. Upload semua isi folder ini ke root repo (bersama `main.js`, `og-image.jpg`, `favicon.ico`, `favicon.svg`, dan folder `wilayah/` milik Anda).
2. Repo → Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)`.
3. Domain sendiri: isi Custom domain `doxterponsel.my.id` (GitHub membuat file `CNAME`), lalu centang **Enforce HTTPS**.
   Fitur "Cari Konter Terdekat" butuh HTTPS agar lokasi bisa diminta.

## Opsi prioritas cabang
`index.html` → `<section id="cabang" data-prioritas="ump" data-margin-km="3">`
- `data-prioritas`: `ump` | `purwokerto` | `sokaraja` | `semua`
- `data-margin-km`: cabang prioritas tetap di urutan 1 selama selisih jaraknya dari cabang terdekat <= angka ini.

## Yang perlu diisi
- `lokasi-ump.html`: cari komentar `TODO` (alamat lengkap dan jam buka).
- Nama file di GitHub Pages bersifat case-sensitive: gunakan huruf kecil seperti di link.
