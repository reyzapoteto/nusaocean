# nusaocean — Indonesian Tuna Export & Atlantic Salmon Import

Landing page B2B responsif untuk perdagangan ekspor ikan Tuna Indonesia (`Thunnus albacares`, `Thunnus obesus`) dan impor Salmon Atlantik Norwegia (`Salmo salar`) dengan desain editorial minimalis modern bernuansa biru laut.

**Live URL:** https://reyzapoteto.github.io/nusaocean/

## Fitur Utama

- **Full-Bleed Ice Frozen Salmon Hero Video & Banner Laut Bergerak:** Hero section memakai video loop HD Ice Frozen Salmon (`hero-ice-salmon.mp4`) dengan kabut dingin `-60°C`, kontrol Play/Pause, dan progress bar; sedangkan banner pemisah memakai video udara laut biru (`banner-ocean.webm` / `.mp4`) dengan parallax halus.
- **Transisi Editorial Halus:** Header adaptif transparan-ke-putih, garis progres gulir, masked line reveal pada headline, curtain unmasking untuk foto utama, staggered reveal kartu layanan & panduan, akordion CSS Grid untuk matriks spesifikasi produk, dan crossfade bahasa.
- **Editorial Blue Minimalism:** Tipografi bersih (`Plus Jakarta Sans`), palet biru es `#E6F1FC`, aksen cobalt `#1565D8`, dan kontras deep ocean navy `#081426`.
- **Dwi-Bahasa (`ID | EN`):** Pengalih bahasa instan di header dengan penyimpanan preferensi di `localStorage`.
- **Katalog Produk & Filter:** Filter kategori (`Semua`, `Ekspor Tuna`, `Impor Salmon`), modal spesifikasi lengkap, serta matriks perbandingan interaktif.
- **Penjelasan Produk & Panduan Regulasi:** 3 panduan mendalam mengenai grade Tuna AAA/AA/A, logistik udara Salmon `0–2°C`, dan dokumen kepabeanan (BKIPM, SKP KKP, EU Catch Certificate).
- **Formulir Penawaran (RFQ):** Validasi formulir langsung dengan tautan cepat ke WhatsApp, aplikasi Email (`mailto:`), dan tombol salin ringkasan.

## Atribusi Media

- **Video Latar Hero (`hero-ice-salmon.mp4`):** Video loop cold-chain Ice Frozen Salmon kustom beresolusi HD.
- **Video Banner Laut (`banner-ocean.webm` / `.mp4`):** *Aerial Shot Of Sea With Speedboat* via Wikimedia Commons (CC0 Public Domain).

## Menjalankan Secara Lokal

```bash
python3 -m http.server 8000
```

Buka `http://localhost:8000` di browser, dan jalankan tes dengan:

```bash
node --test tests/logic.test.mjs
```
