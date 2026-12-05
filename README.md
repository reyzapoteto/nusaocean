# nusaocean — Indonesian Tuna Export & Atlantic Salmon Import

Landing page B2B responsif untuk perdagangan ekspor ikan Tuna Indonesia (`Thunnus albacares`, `Thunnus obesus`) dan impor Salmon Atlantik Norwegia (`Salmo salar`) dengan desain editorial minimalis modern bernuansa biru laut.

**Live URL:** https://reyzapoteto.github.io/nusaocean/

## Fitur Utama

- **Editorial Blue Minimalism:** Tipografi bersih (`Plus Jakarta Sans`), palet biru es `#E6F1FC`, aksen cobalt `#1565D8`, dan kontras deep ocean navy `#081426`.
- **Dwi-Bahasa (`ID | EN`):** Pengalih bahasa instan di header dengan penyimpanan preferensi di `localStorage`.
- **Katalog Produk & Filter:** Filter kategori (`Semua`, `Ekspor Tuna`, `Impor Salmon`), modal spesifikasi lengkap (spesies, grade, potongan, rantai dingin, MOQ, HS Code, sertifikasi), serta matriks perbandingan interaktif.
- **Penjelasan Produk & Panduan Regulasi:** Artikel penjelasan mendalam mengenai grade Tuna AAA/AA/A, logistik udara Salmon 0–2°C, dan dokumen kepabeanan (BKIPM, SKP KKP, EU Catch Certificate).
- **Formulir Penawaran (RFQ):** Validasi formulir langsung dengan tautan cepat ke WhatsApp, aplikasi Email (`mailto:`), dan tombol salin ringkasan.
- **Responsif Penuh:** Dioptimalkan untuk layar mobile, tablet, dan desktop tanpa dependensi runtime atau build step.

## Struktur Berkas

- `index.html` — Struktur semantik 7 section utama + modal aksesibel (`<dialog>`)
- `css/styles.css` — Layout grid responsif dan sistem desain biru minimalis
- `js/data.js` — Data produk, layanan, panduan penjelasan, dan kamus `ID`/`EN`
- `js/logic.js` — Fungsi murni filter produk, validasi formulir, dan pembentuk tautan RFQ
- `js/app.js` — Inisialisasi UI, state bahasa, drawer navigasi, dan event handler
- `assets/` — Favicon SVG dan foto editorial teroptimasi format WebP (`368 KB` total)
- `tests/logic.test.mjs` — Pengujian unit & integritas aset dengan `node --test`

## Menjalankan Secara Lokal

```bash
python3 -m http.server 8000
```

Buka `http://localhost:8000` di browser, dan jalankan tes dengan:

```bash
node --test tests/logic.test.mjs
```
