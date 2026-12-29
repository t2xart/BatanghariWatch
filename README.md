# BatanghariWatch

[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![Data License](https://img.shields.io/badge/Data-CC_BY_4.0-lightgrey.svg)](DATA_LICENSE.md)
[![Region](https://img.shields.io/badge/Region-Provinsi_Jambi_(11_Kab%2FKota)-emerald.svg)](#cakupan-wilayah-dan-api-publik)

**Portal Intelijen Lingkungan & Multi-Bahaya Open-Source untuk Provinsi Jambi: Cuaca Live, Kualitas Udara (ISPU/PM2.5), Debit Sungai DAS Batanghari (GloFAS), Karhutla Gambut (VIIRS), dan Kekeruhan Air Baku (Sentinel-2 NDTI).**

*Open-Source Multi-Hazard Watershed, Air Quality, Peatland Fire & River Turbidity Civic Intelligence Platform for Jambi Province, Indonesia.*

**🌐 Live:** [batanghari-watch.vercel.app](https://batanghari-watch.vercel.app) — portal publik, tanpa login, dapat dibuka dari HP maupun laptop.

## Tampilan Website

![Beranda BatanghariWatch](docs/batanghariwatch-beranda.png)

Beranda [batanghari-watch.vercel.app](https://batanghari-watch.vercel.app) menampilkan kondisi Provinsi Jambi secara real-time (contoh tangkapan 29 Desember 2026 pukul 16.35 WIB):

- **Kartu ringkasan 11 Kab/Kota** — Kualitas Udara ISPU Kota Jambi PM2.5 5,3 µg/m³ (Baik), Cuaca & Risiko Hujan 28,1°C hujan lokal sedang (2/11 wilayah Waspada+), Debit Puncak DAS GloFAS 743,73 m³/detik di Batang Merangin/Bangko (Meningkat), serta Gambut & Kekeruhan Air: 3 hotspot gambut dan 2 anomali NDTI.
- **Pilih Cepat wilayah** — Seluruh Jambi, Kota Jambi, Kerinci, Tanjabtim, Muaro Jambi, Merangin, Bungo, dilengkapi deteksi lokasi GPS dan pemilih 11 kabupaten/kota.
- **Indikator Public API (5 Live)** — status koneksi API publik internet yang memberi data langsung di browser warga, tanpa API key.

![Peta Interaktif Multi-Bahaya](docs/batanghariwatch-peta.png)

- **Peta Interaktif Multi-Bahaya** — basemap Esri Standar/Satelit/Topografi dengan layer Stasiun 11 Kab/Kota, Hotspot Gambut, Kekeruhan NDTI, dan Laporan Warga; klik titik stasiun untuk cuaca & ISPU, atau klik lokasi mana saja untuk memilih koordinat laporan.
- **Kartu Inspektor Wilayah** — contoh Kota Jambi (DAS Batanghari Hilir Perkotaan, status NORMAL): suhu 28,1°C, kelembapan 86%, angin 8,3 km/jam dari utara, PM2.5 5,3, PM10 5,4, US AQI 40 (ISPU Baik).

---

## Mengapa BatanghariWatch?

Provinsi Jambi menghadapi kerentanan ekologis yang saling terhubung dalam satu sistem hidrologis dari koridor pegunungan barat (Kerinci–Sungai Penuh), koridor tengah & DAS Batanghari, hingga pesisir gambut timur (Tanjabbar–Tanjabtim):
1. **Karhutla Lahan Gambut Dalam (200–300 cm) & Kabut Asap** di Tanjung Jabung Timur, Muaro Jambi, Tanjung Jabung Barat, dan Batanghari.
2. **Banjir Luapan Musiman DAS Batanghari** akibat akumulasi hujan ekstrem dan lonjakan debit dari hulu (Kerinci, Merangin, Sarolangun, Bungo, Tebo).
3. **Krisis Kekeruhan Air Baku PDAM & Sungai** akibat lonjakan sedimen tersuspensi di sub-DAS hulu–tengah.

**BatanghariWatch v1.2** dirancang dengan prinsip ***Zero-User Day-1 Utility*** dan ***Zero-Key Public API Ready***: langsung hidup 24/7 menggunakan **6 API publik internet gratis tanpa API key**, dilengkapi **fallback otomatis langsung di browser** bila backend lokal belum dinyalakan, serta **PWA Offline-First** untuk laporan lapangan Masyarakat Peduli Api (MPA) dan warga di wilayah sinyal 2G/3G.

---

## Arsitektur Sistem

![Arsitektur Sistem BatanghariWatch v1.2](docs/diagrams/batanghari-architecture.svg)

Versi interaktif dengan kartu penjelasan (*Semantic Passport*) tersedia di [docs/diagrams/batanghari-architecture.html](docs/diagrams/batanghari-architecture.html).

---

## Cakupan Wilayah dan API Publik

Seluruh 11 kabupaten/kota di Provinsi Jambi (9 kabupaten + 2 kota) dipantau secara langsung melalui integrasi API publik berikut:

| API Publik Internet | Data yang Ditarik Live | Tanpa API Key? | Lisensi |
| :--- | :--- | :---: | :--- |
| **Open-Meteo Weather Forecast** | Suhu, kelembapan, angin, hujan 24j/72j, & prakiraan 4 hari (11 Kab/Kota) | Ya | CC BY 4.0 |
| **Open-Meteo Air Quality (CAMS)** | PM2.5, PM10, CO, NO2, O3, US AQI + pemetaan indikatif **ISPU KLHK** | Ya | CC BY 4.0 |
| **Open-Meteo Flood (Copernicus GloFAS v4)** | Prakiraan **debit sungai ($m^3/s$)** 9 hari di 6 titik kunci DAS Batanghari | Ya | CC BY 4.0 |
| **BMKG Open Data (Cuaca & TEWS)** | Prakiraan resmi Kota Jambi (`adm4 15.71.01.1001`) & gempa dirasakan terbaru | Ya | Data Terbuka BMKG |
| **NASA EONET v3** | Kejadian alam aktif (kebakaran, gunung api, banjir, badai) Sumatra–Indonesia | Ya | Public Domain |
| **Planetary Computer STAC (Sentinel-2 L2A)** | Audit *real-time* lintasan satelit Sentinel-2 & persentase tutupan awan DAS Jambi | Ya | Copernicus Open |
| **Esri World Street, Imagery & Topo** | Basemap peta interaktif (Peta Standar, Citra Satelit, Topografi DAS) | Ya | Esri / OSM |
| **NASA FIRMS VIIRS 375m** *(opsional kunci gratis)* | Titik panas & *Fire Radiative Power* (FRP) 375m via pipeline `ingest_firms.py` | Kunci Gratis | NASA Open Data |

---

## Fitur Utama

- **Peta Multi-Bahaya Familiar & Interaktif (MapLibre GL JS):** Pilihan basemap **Peta Standar / Satelit / OSM**, penanda 11 kab/kota yang dapat diklik, layer titik panas gambut, segmen kekeruhan NDTI, laporan warga, dan pemilih koordinat langsung di peta.
- **Inspektor Wilayah Ramah Warga:** Deteksi lokasi otomatis (GPS) atau pilih cepat 11 kab/kota untuk melihat cuaca saat ini, kategori ISPU + saran kesehatan praktis, dan prakiraan 4 hari ke depan.
- **Grafik Debit Sungai DAS Batanghari (9 Hari):** Visualisasi perbandingan debit prakiraan GloFAS ($m^3/s$) vs rata-rata normal dari Hulu Kerinci hingga Muara Tanjabtim.
- **Pelaporan Offline-First & Privacy-by-Design:** Antrean lokal **IndexedDB**, sinkronisasi idempoten dengan `Idempotency-Key` + penjagaan *payload hash* SHA-256, penghapusan metadata **EXIF** foto di sisi klien & server, serta generalisasi koordinat publik ke grid **~1,1 km**.
- **Open API & Satu Data Jambi Ready:** Endpoint REST & GeoJSON terdokumentasi di `/docs` (OpenAPI/Swagger), respons galat terstruktur, paginasi laporan (`/api/v1/reports`), dan katalog DCAT/JSON-LD di `/api/v1/metadata/satudata`.

---

## Dokumentasi Lengkap

- [Product Requirements Document (PRD)](docs/PRD.md)
- [Audit Sumber Data, API Publik & Provenansi Ilmiah](docs/DATA_PROVENANCE.md)
- [Blueprint Riset Multidisiplin Provinsi Jambi](docs/RESEARCH_BLUEPRINT_JAMBI.md)
- [Policy Brief untuk Pemprov/OPD Jambi](docs/POLICY_BRIEF_JAMBI.md)
- [ADR-0001: Arsitektur & Lisensi](docs/adr/0001-architecture-and-licensing.md)

---

## Quickstart Lokal (Tanpa Docker — Windows / macOS / Linux)

Prasyarat: **Python 3.11+** dan **Node.js 20+**.

### 1. Jalankan Backend FastAPI (Mode SQLite Zero-Docker)
```powershell
cd services/api
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Dokumentasi OpenAPI/Swagger tersedia di `http://localhost:8000/docs`.

### 2. Jalankan Frontend Next.js PWA + Peta MapLibre
Buka terminal baru:
```powershell
cd apps/web
npm install
npm run dev
```
Buka `http://localhost:3000` di browser. *(Catatan: bahkan jika backend lokal belum dinyalakan, antarmuka web tetap otomatis menampilkan data live dari 5 API publik internet ber-CORS!)*

### 3. Jalankan Pipeline Data Terbuka (Opsional)
```powershell
cd pipelines/geospatial
python ingest_weather.py --output ../../services/api/data/live_weather.json
# Untuk NASA FIRMS live (daftar gratis di firms.modaps.eosdis.nasa.gov):
# $env:NASA_FIRMS_MAP_KEY="YOUR_KEY"; python ingest_firms.py --output ../../services/api/data/live_hotspots.json
```

---

## Quickstart Produksi (Docker Compose + PostgreSQL 16 / PostGIS)

```bash
cp .env.example .env
docker compose up --build
```
Skema PostGIS otomatis diinisialisasi dari `db/init/001_schema.sql` dan `db/init/002_seed_jambi.sql`.

---

## Menjalankan Pengujian (*Tests*)

```powershell
# Backend unit, contract & privacy tests (10 tests)
cd services/api
pytest -v

# Frontend typecheck & production build
cd apps/web
npm run build
```

---

## Lisensi & Batasan Ilmiah

- **Kode Sumber:** [Apache License 2.0](LICENSE) — aman diadopsi dan di-*self-host* oleh OPD/Pemda tanpa *vendor lock-in*.
- **Dataset Agregat & Dokumentasi:** [CC BY 4.0](DATA_LICENSE.md).
- **Disclaimer:** Data kualitas udara CAMS, debit sungai GloFAS, titik panas VIIRS, dan kekeruhan satelit NDTI merupakan indikator biofisik/model terbuka untuk mempercepat kewaspadaan dan verifikasi lapangan, bukan alat bukti hukum maupun pengukuran laboratorium kadar merkuri (Hg).
