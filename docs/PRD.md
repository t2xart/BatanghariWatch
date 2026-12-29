# Product Requirements Document (PRD) — BatanghariWatch v1.0

**Versi:** 1.0.0-mvp  
**Status:** Ready for Engineering Execution  
**Target Pengembang:** Solo Developer (anggaran infrastruktur ≤ Rp200.000/bulan)  
**Cakupan Wilayah:** Seluruh 9 Kabupaten & 2 Kota di Provinsi Jambi (Koridor Pegunungan Barat Kerinci–Sungai Penuh, Koridor Tengah & DAS Batanghari, Koridor Pesisir & Gambut Timur Tanjabbar–Tanjabtim)  
**Lisensi:** Apache License 2.0 (Kode) | CC BY 4.0 (Dataset Agregat & Dokumentasi)

---

## 1. Ringkasan Eksekutif & Tujuan Produk

**BatanghariWatch** adalah platform intelijen geospasial *open-source* multi-bahaya untuk Provinsi Jambi yang menyatukan tiga risiko ekologis–hidrologis yang selama ini terfragmentasi:
1. **Karhutla Ekosistem Gambut** (Tanjung Jabung Timur, Muaro Jambi, Tanjung Jabung Barat, Batanghari).
2. **Banjir Luapan DAS Batanghari** (akumulasi curah hujan hulu Kerinci, Bungo, Merangin, Sarolangun ke hilir Batanghari, Muaro Jambi, Kota Jambi).
3. **Anomali Kekeruhan Air Baku Sungai / Indikasi Sedimen PETI** (sub-DAS Merangin, Sarolangun/Tembesi, Bungo, Tebo yang memengaruhi *intake* PDAM dan warga bantaran).

### Prinsip Arsitektur Kunci: *Zero-User Day-1 Utility*
Platform wajib sudah **hidup, mutakhir otomatis, dan bernilai operasional penuh sejak Hari Pertama (0 pengguna awal)** melalui data satelit & cuaca terbuka (NASA FIRMS VIIRS 375m, Copernicus Sentinel-2 L2A, Open-Meteo/BMKG). Laporan warga/MPA (*offline-first crowdsourcing*) berfungsi sebagai lapisan verifikasi (*force multiplier*), bukan titik kegagalan tunggal.

---

## 2. Persona Pengguna & Kebutuhan Inti

| Persona | Wilayah Khas | Kondisi Perangkat & Jaringan | Job-to-be-Done (JTBD) |
| :--- | :--- | :--- | :--- |
| **Anggota MPA / Relawan Desa Gambut** | Sungai Gelam (Muaro Jambi), Berbak & Sadu (Tanjabtim), Tanjabbar | Android RAM 2–3 GB, sinyal 2G/3G sering *blank spot* | Menerima peringatan *hotspot* radius 5 km + arah angin; mengirim verifikasi lapangan (foto + GPS + status api/sekat kanal) saat *offline* lalu sinkron otomatis saat dapat sinyal. |
| **Warga Bantaran Sungai & Pelanggan PDAM** | Kota Jambi, Muaro Jambi, Batanghari, Merangin, Sarolangun, Bungo | Ponsel harian, kuota hemat | Mengecek status siaga hujan hulu 24–72 jam dan tren kekeruhan sungai (NDTI) di sekitar wilayahnya tanpa harus mengunduh aplikasi berat. |
| **Staf Teknis OPD (BPBD, DLH, PDAM, Diskominfo, Bappeda)** | Kantor Pemprov & 11 Pemkab/Pemkot Jambi | Desktop browser & ruang posko | Melihat peta terpadu 11 kab/kota, mengunduh feed GeoJSON/CSV standar Satu Data Indonesia, dan menindaklanjuti laporan lapangan terverifikasi. |
| **Peneliti / Jurnalis / Mahasiswa (UNJA, UIN STS)** | Kota Jambi & lapangan | Laptop + Python/QGIS | Mengonsumsi Open API GeoJSON yang terdokumentasi (*OpenAPI/Swagger*) dengan transparansi provenansi data (*cloud cover*, timestamp satelit). |

---

## 3. Ruang Lingkup Fungsional MVP (Tahap 1)

### FR-01: Peta Multi-Bahaya Interaktif 11 Kab/Kota Jambi
- Menampilkan peta berbasis **MapLibre GL JS** dengan batas *viewport* terfokus pada Provinsi Jambi (`[101.1, -2.8, 104.7, -0.7]`).
- *Layer switcher* independen untuk 3 domain:
  - **Titik Panas & Gambut (`hotspots`):** Marker *color-coded* berdasarkan tingkat kepercayaan (*low/nominal/high*), status di dalam/luar lahan gambut, nilai FRP (MW), dan vektor arah angin.
  - **Risiko Banjir Hulu–Hilir (`watershed`):** Status siaga sub-DAS berdasarkan akumulasi curah hujan hulu 24j/72j + catatan papan duga warga.
  - **Anomali Kekeruhan Sungai (`turbidity`):** Segmen sungai sepanjang koridor Merangin–Sarolangun–Bungo–Tebo–Batanghari dengan skor **NDTI** dan *z-score* anomali (*Normal*, *Waspada*, *Anomali Tinggi*, atau *Tertutup Awan*).
- Filter berdasarkan Kabupaten/Kota (seluruh 9 kabupaten + 2 kota di Provinsi Jambi).

### FR-02: Pelaporan Lapangan *Offline-First* (PWA)
- Form pelaporan 3 langkah ringan: (1) Pilih kategori (`Karhutla Gambut`, `Kabut Asap`, `Tinggi Air/Banjir`, `Air Sungai Keruh`, `Kondisi Sekat Kanal`), (2) Ambil lokasi GPS otomatis / klik peta + tingkat keparahan (1–5) + opsional angka tinggi air (cm), (3) Lampirkan foto (dikompresi ke WebP/JPEG ringan di sisi klien) & deskripsi singkat.
- **Offline Queue:** Saat perangkat *offline* (`navigator.onLine === false` atau *network error*), laporan disimpan ke **IndexedDB** dengan `id` berformat **UUIDv4** (menjamin *idempotency* saat sinkronisasi ulang) dan otomatis dikirim ketika koneksi pulih atau saat pengguna menekan tombol *Sinkronkan Sekarang*.

### FR-03: *Privacy-by-Design* & Keamanan Pelapor
- Sistem **wajib menghapus metadata EXIF** (koordinat kamera mentah, model perangkat, timestamp kamera) pada sisi klien dan sisi server sebelum gambar disimpan.
- Tampilan publik endpoint `GET /api/v1/reports.geojson` hanya menampilkan **koordinat ter-agregasi/ter-fuzzing** (sel grid ~1 km / H3 res-7) dan **tidak pernah** menyimpan atau menampilkan identitas personal pelapor publik.
- **Anti-Defamasi:** Tidak ada kolom tuduhan nama pelaku atau nama perusahaan; seluruh data disajikan sebagai indikator biofisik dan pengamatan lapangan objektif.

### FR-04: Open API & Metadata Satu Data Indonesia
- Endpoint read-only publik tanpa kunci API (dilindungi *rate-limiting* wajar):
  - `GET /api/v1/health`
  - `GET /api/v1/summary/jambi`
  - `GET /api/v1/regencies`
  - `GET /api/v1/hotspots.geojson`
  - `GET /api/v1/watershed/turbidity.geojson`
  - `GET /api/v1/watershed/flood-risk`
  - `GET /api/v1/reports.geojson`
  - `POST /api/v1/reports` (idempoten berdasarkan UUID klien)
  - `GET /api/v1/metadata/satudata` (skema DCAT/JSON-LD siap katalog Satu Data Jambi)

### FR-05: Pipeline Ingest Otomatis Data Satelit & Cuaca Terbuka
- Skrip Python modular di `pipelines/geospatial/`:
  1. `ingest_firms.py`: Penarik data *active fire* VIIRS 375m dari NASA FIRMS API (fallback ke sampel deterministik jika `NASA_FIRMS_MAP_KEY` belum diisi saat dev lokal).
  2. `ingest_weather.py`: Penarik curah hujan 24j/72j & arah angin 11 titik hulu–hilir Jambi dari Open-Meteo API (dan *adapter* BMKG Open Data).
  3. `compute_sentinel2_indices.py`: Skrip STAC client (Microsoft Planetary Computer / CDSE) untuk menghitung **NDTI** segmen sungai dan **NDMI** lahan gambut dengan *cloud-masking* SCL.
- Terotomasi via **GitHub Actions** (cron tiap 3 jam untuk FIRMS + cuaca; cron mingguan untuk Sentinel-2).

---

## 4. Non-Functional Requirements (NFR)

1. **Kinerja Jaringan Lambat:** Muatan awal halaman peta < 350 KB JS terkompresi; respons API `< 300 ms` p95.
2. **Keberlanjutan Biaya:** Total biaya operasional MVP **Rp0 – Rp165.000/bulan** (*free-tier* Cloudflare Pages/Vercel + GitHub Actions + Supabase/VPS kecil).
3. **Dual-Mode Local DX:** Harus bisa dijalankan secara penuh melalui `docker-compose up` (PostgreSQL 16 + PostGIS) **maupun** mode *zero-Docker* lokal (SQLite + seed geospasial Jambi) agar *solo developer* di Windows/macOS/Linux dapat langsung mengembangkan dan menguji dalam < 5 menit.
4. **Kejujuran Ketidakpastian Data:** Setiap metrik satelit wajib menyertakan `observed_at`, `source`, dan `cloud_cover_pct` / `confidence` agar pengguna tidak tertipu angka usang atau tertutup awan.

---

## 5. Non-Goals (Di Luar Cakupan MVP v1.0)

- Tidak melakukan *web scraping* ilegal terhadap portal tertutup (CCTV *Asap Digital* Polda Jambi, internal PDAM).
- Tidak membangun sistem autentikasi kompleks berbasis NIK/KTP (menghindari beban regulasi perlindungan data pribadi sensitif di tahap MVP).
- Tidak memprediksi banjir dengan model hidrodinamika 2D penuh (HEC-RAS) — MVP menggunakan proksi akumulasi curah hujan hulu + observasi papan duga warga, lalu disiapkan *adapter* untuk data AWLR BWS Sumatera VI pasca-MoU.

---

## 6. Metrik Keberhasilan Rilis v1.0 (12 Minggu)

- **Teknis:** Pipeline GitHub Actions sukses ≥ 95% selama 14 hari berturut-turut; seluruh test backend (`pytest`) dan build frontend (`next build`) lulus 100%.
- **Lapangan:** Minimal 15 partisipan uji coba di Jambi (MPA/warga/mahasiswa UNJA) dengan tingkat keberhasilan kirim laporan *offline* ≥ 80%.
- **Adopsi:** Minimal 2 institusi/komunitas lokal Jambi (kampus/MPA/OPD) menerima demo langsung & dokumen *Policy Brief*, dengan repositori GitHub siap *self-host*.
