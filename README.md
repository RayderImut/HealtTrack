# HealthTrack — Smart Health Tracker Landing Page

**HealthTrack** adalah *static landing page* kesehatan berbasis HTML, CSS, dan Vanilla JavaScript (100% *client-side*, tanpa backend dan tanpa database) untuk mengukur kondisi kesehatan harian secara mandiri langsung di browser.

## Fitur Utama

- **Kalkulator Kesehatan Lengkap (Cek Cepat & Cek Lengkap)**:
  - **BMI** dengan pilihan standar **Asia-Pasifik (Kemenkes)** & **WHO Global** + rentang berat badan ideal.
  - **BMR & TDEE** (*Mifflin-St Jeor*), target kalori sesuai tujuan (*defisit / maintenance / surplus*), dan estimasi **Makronutrisi** (Protein, Karbohidrat, Lemak).
  - **Target Air Minum Personal** berbasis berat badan & tingkat aktivitas.
  - **Komposisi Tubuh & Jantung (Opsional)**: Rasio Pinggang/Tinggi (*WHtR*), estimasi Lemak Tubuh (*US Navy*), dan Zona Detak Jantung Latihan (*Fat Burn* & *Cardio*).
- **Analisis Cerdas & Visualisasi**:
  - **SVG Radial Gauge** Health Score dengan aksen warna dinamis (`--status-accent`).
  - **Rincian Skor per Kategori** (*Score Breakdown*) & **3 Aksi Prioritas** berbasis penyebab.
  - **Grafik `<canvas>` HiDPI** (Bar Chart pencapaian target dengan hover tooltip + Radar Chart keseimbangan kesehatan).
  - **What-If Simulator** interaktif untuk melihat proyeksi kenaikan skor secara *real-time*.
- **Alat Bantu Cepat**:
  - **Kalkulator Jam Tidur Ideal** berbasis siklus tidur 90 menit.
  - **Cek Tingkat Stres Singkat** (4 pertanyaan cepat).
- **Konten & Edukasi**:
  - **Rekomendasi Artikel Eksternal Otomatis** (tautan langsung ke Kemenkes Ayo Sehat, WHO, CDC, NHS) sesuai masalah yang terdeteksi dari hasil analisis.
  - **Pustaka Artikel Kesehatan** dengan filter topik + **Artikel PDF Default** (`assets/articles/artikel_kesehatan.pdf`) untuk dibuka atau diunduh.
  - **FAQ Transparansi Rumus** & *Disclaimer* medis.
- **UX & Fleksibilitas**:
  - **Pengganti Bahasa** (`ID` ↔ `EN`) di seluruh halaman.
  - **Pengganti Satuan** (`kg/cm/ml` ↔ `lb/ft-in/fl oz`) dengan konversi nilai form otomatis.
  - **Mode Gelap / Terang** (*Dark Mode*), **Salin Ringkasan**, dan **Cetak / Simpan PDF** (`@media print`).

## Struktur File

```text
HealtTrack/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── i18n.js           # Kamus bahasa ID/EN & daftar artikel kesehatan eksternal
│   ├── health-engine.js  # Mesin kalkulasi BMI, BMR/TDEE, makro, air, WHtR, US Navy, tidur
│   ├── charts.js         # Canvas HiDPI Bar Chart & Radar Chart
│   └── script.js         # Controller UI, validasi inline, konversi satuan, simulator
├── assets/
│   └── articles/
│       └── artikel_kesehatan.pdf
└── README.md
```

## Cara Menjalankan

Cukup buka `index.html` langsung di browser, atau jalankan server lokal statis:

```bash
python3 -m http.server 8000
```
