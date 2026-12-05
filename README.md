# nusaocean — Indonesian Tuna Export & Atlantic Salmon Import

Landing page B2B responsif untuk perdagangan ekspor ikan Tuna Indonesia (`Thunnus albacares`, `Thunnus obesus`) dan impor Salmon Atlantik Norwegia (`Salmo salar`) dengan desain editorial minimalis modern bernuansa biru laut.

**Live URL:** https://reyzapoteto.github.io/nusaocean/

## Fitur Utama

- **Full-Bleed Hero Background Video + Animasi Pemotongan Tuna Fresh:** Latar video 1080p pemotongan Tuna & Salmon yang di-color-grade bernuansa biru laut dengan kontrol Play/Pause, progress bar, dan panel animasi SVG/CSS presisi (*Yanagiba* memotong *Yellowfin Tuna Loin* menjadi irisan sashimi 18 mm lengkap dengan efek kabut dingin `-60°C ULT` dan tombol *Potong ulang*).
- **Transisi Editorial Halus:** Header adaptif transparan-ke-putih, garis progres gulir, masked line reveal pada headline, curtain unmasking untuk foto utama, staggered reveal kartu layanan & panduan, akordion CSS Grid untuk matriks spesifikasi produk, crossfade bahasa, dan parallax ringan pada banner.
- **Editorial Blue Minimalism:** Tipografi bersih (`Plus Jakarta Sans`), palet biru es `#E6F1FC`, aksen cobalt `#1565D8`, dan kontras deep ocean navy `#081426`.
- **Dwi-Bahasa (`ID | EN`):** Pengalih bahasa instan di header dengan penyimpanan preferensi di `localStorage`.
- **Katalog Produk & Filter:** Filter kategori (`Semua`, `Ekspor Tuna`, `Impor Salmon`), modal spesifikasi lengkap, serta matriks perbandingan interaktif.
- **Penjelasan Produk & Panduan Regulasi:** 3 panduan mendalam mengenai grade Tuna AAA/AA/A, logistik udara Salmon `0–2°C`, dan dokumen kepabeanan (BKIPM, SKP KKP, EU Catch Certificate).
- **Formulir Penawaran (RFQ):** Validasi formulir langsung dengan tautan cepat ke WhatsApp, aplikasi Email (`mailto:`), dan tombol salin ringkasan.

## Atribusi Media

- **Video Latar Hero (`hero-tuna-slicing.webm` / `.mp4`):** *Sushi Masaki Saito clip* oleh Bobak Ha'Eri via Wikimedia Commons, dilisensikan di bawah [CC BY 3.0](https://creativecommons.org/licenses/by/3.0).

## Menjalankan Secara Lokal

```bash
python3 -m http.server 8000
```

Buka `http://localhost:8000` di browser, dan jalankan tes dengan:

```bash
node --test tests/logic.test.mjs
```
