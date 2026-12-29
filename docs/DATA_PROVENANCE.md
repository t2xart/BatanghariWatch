# Audit Sumber Data & Provenansi Ilmiah (*Data Provenance*)

Dokumen ini mendefinisikan secara transparan asal data, keterbatasan metodologis, formulasi indeks penginderaan jauh & kualitas udara, serta batas klaim ilmiah yang diizinkan pada **BatanghariWatch v1.2**.

---

## 1. Klasifikasi Keterbukaan Sumber Data

### Tier 1 — 100% Terbuka, Tanpa API Key & Aktif Live Hari Pertama (Zero-Key Day-1 Utility)

| Sumber | Endpoint Publik | Resolusi & Frekuensi | Lisensi & Atribusi | Penggunaan di BatanghariWatch |
| :--- | :--- | :--- | :--- | :--- |
| **Open-Meteo Weather Forecast** | `https://api.open-meteo.com/v1/forecast` | Grid ~9–11 km (ECMWF/GFS), per jam & harian | CC BY 4.0 | Suhu, kelembapan, kecepatan/arah angin, kode WMO, akumulasi hujan 24j & 72j, dan prakiraan 4 hari untuk seluruh 11 kab/kota Jambi. |
| **Open-Meteo Air Quality (Copernicus CAMS)** | `https://air-quality-api.open-meteo.com/v1/air-quality` | Grid ~40 km (CAMS Global), per jam | CC BY 4.0 / Copernicus | Konsentrasi **PM2.5, PM10, CO, NO2, O3, US AQI, European AQI** serta pemetaan indikatif kategori **ISPU KLHK** untuk pemantauan kabut asap karhutla. |
| **Open-Meteo Flood API (Copernicus GloFAS v4)** | `https://flood-api.open-meteo.com/v1/flood` | Grid hidrologis 0,05° (~5 km), harian | CC BY 4.0 / Copernicus | Model **debit aliran sungai ($m^3/s$)** 9 hari (H-2 s.d. H+6) dan perbandingan terhadap rata-rata klimatologis di 6 titik kunci hulu–hilir DAS Batanghari. |
| **BMKG Open Data (Prakiraan & TEWS)** | `https://api.bmkg.go.id/publik/prakiraan-cuaca` & `https://data.bmkg.go.id/DataMKG/TEWS/gempadirasakan.json` | Level kelurahan/kecamatan (`adm4`), 3-jaman; gempa near-real-time | Data Terbuka BMKG (Atribusi Wajib) | Prakiraan resmi Kota Jambi (`adm4 15.71.01.1001`) dan pemantauan gempa dirasakan terbaru beserta jarak ke Provinsi Jambi. |
| **NASA EONET v3** | `https://eonet.gsfc.nasa.gov/api/v3/events` | Global / Bbox Sumatra–Indonesia, near-real-time | Public Domain (NASA) | Pelacakan kejadian alam aktif (kebakaran, gunung api, banjir, badai) di kawasan regional Sumatra–Indonesia. |
| **Copernicus Sentinel-2 L2A (Planetary Computer STAC)** | `https://planetarycomputer.microsoft.com/api/stac/v1/search` | 10–20 meter, revisi ~5 hari | Copernicus Open Access | Audit *real-time* lintasan satelit Sentinel-2 terbaru di atas DAS Batanghari (tanggal akuisisi & `eo:cloud_cover` %) serta perhitungan indeks **NDTI** dan **NDMI**. |
| **Esri World Street, World Imagery & World Topo** | Tile Raster Publik | Multi-skala vektor/citra/topografi | Esri / OpenStreetMap | Basemap familiar tanpa API key (Peta Standar, Satelit, Topografi DAS) pada komponen peta interaktif MapLibre GL JS. |

### Tier 1B — Terbuka dengan Kunci Gratis (Registrasi Instan)
- **NASA FIRMS (VIIRS SNPP / NOAA-20 / NOAA-21):** `https://firms.modaps.eosdis.nasa.gov/api/area/csv/{MAP_KEY}/VIIRS_SNPP_NRT/101.1,-2.8,104.7,-0.7/1` (375 m, 3–6 jam). Skema sudah terintegrasi penuh melalui pipeline `pipelines/geospatial/ingest_firms.py`; saat `NASA_FIRMS_MAP_KEY` belum dipasang, API menggunakan dataset referensi terstruktur berbasis koridor KHG gambut Jambi dan melabelinya secara eksplisit.

### Tier 2 — Semi-Terbuka (Tanpa REST API Publik Stabil; Butuh Permohonan PPID / MoU)

| Sumber | Status Akses Jujur | Strategi Alternatif di v1.2 |
| :--- | :--- | :--- |
| **PADAMARAN BWS Sumatera VI (AWLR TMA Sungai Batanghari)** | Dasbor web tersedia, namun tidak ada REST API publik berdokumen resmi. | Gunakan **Copernicus GloFAS River Discharge ($m^3/s$)** + akumulasi curah hujan hulu Open-Meteo + laporan foto papan duga manual warga/MPA. Adapter `BwsAwlrStubAdapter` siap dihubungkan pasca-MoU/PPID. |
| **SIPALAGA BRGM (Telemetri TMA Lahan Gambut)** | Data telemetri dikelola internal BRGM; tidak ada feed API publik terbuka penuh. | Gunakan **Sentinel-2 NDMI** + laporan kondisi sekat kanal oleh MPA melalui PWA Offline-First. Adapter `SipalagaStubAdapter` tersedia di backend. |
| **SIPONGI+ Kemenhut / KLHK** | Menyajikan peta nasional & rekap luas terbakar tanpa REST API developer terbuka. | Gunakan **NASA FIRMS VIIRS 375m** + **NASA EONET v3** sebagai feed satelit primer. |

### Tier 3 — Tertutup / Wajib MoU Resmi
- **Asap Digital (Polda Jambi):** Feed CCTV termal/asap internal aparat. Tidak diakses di rilis publik.
- **Data Laboratorium Harian PDAM (NTU & Logam Berat Hg):** Hanya dapat dihubungkan pada Tahap 2 melalui kanal mitra terautentikasi PDAM (Tirta Mayang, Tirta Buana Merangin, Tirta Sako Batuah Sarolangun).
- **Peta HGU / PBPH Legal Terperinci:** Tidak dimasukkan pada peta publik untuk menghindari sengketa batas hukum dan klaim defamasi.

---

## 2. Formulasi Indeks & Batas Metodologis

1. **NDTI (*Normalized Difference Turbidity Index*) — Proksi Kekeruhan/Sedimen Sungai (Lacaux et al., 2007):**
   $$\text{NDTI} = \frac{B04_{\text{Red}} - B03_{\text{Green}}}{B04_{\text{Red}} + B03_{\text{Green}}}$$
   - Lonjakan dibanding *baseline* 30–90 hari (`ndti_anomaly_zscore > 2.0`) mengindikasikan kenaikan padatan tersuspensi (TSS/sedimen).
   - **Batas Klaim Ilmiah:** Sentinel-2 NDTI mendeteksi *kekeruhan optik permukaan*, **bukan kadar merkuri (Hg) terlarut** dan **bukan bukti hukum pelaku PETI**.

2. **NDMI (*Normalized Difference Moisture Index*) — Proksi Kekeringan Permukaan Gambut:**
   $$\text{NDMI} = \frac{B08_{\text{NIR}} - B11_{\text{SWIR1}}}{B08_{\text{NIR}} + B11_{\text{SWIR1}}}$$

3. **Pemetaan Indikatif Kualitas Udara PM2.5 ke Kategori ISPU (KLHK, 2020):**
   - Mengacu ambang konsentrasi PM2.5 pada PermenLHK No. P.14/MENLHK/SETJEN/KUM.1/7/2020: **Baik** ($\le 15.5\ \mu g/m^3$), **Sedang** ($15.6\text{--}55.4$), **Tidak Sehat** ($55.5\text{--}150.4$), **Sangat Tidak Sehat** ($150.5\text{--}250.4$), dan **Berbahaya** ($> 250.4$).
   - **Keterbatasan Spasial:** Data Open-Meteo Air Quality berasal dari model asimilasi global Copernicus CAMS (~40 km), sehingga berfungsi sebagai indikator kewaspadaan dini dan **tidak menggantikan pengukuran stasiun referensi AQMS KLHK/DLH di darat**.

4. **Keterbatasan Model Debit Sungai GloFAS v4 (Harrigan et al., 2020):**
   - Debit sungai ($m^3/s$) dari Open-Meteo Flood API merupakan keluaran model hidrologis LISFLOOD/GloFAS pada resolusi grid 0,05° (~5 km). Pada anak sungai sempit di hulu, angka absolut perlu dibaca bersama tren relatif (`ratio_to_mean`) dan verifikasi papan duga lapangan.

5. **Kejujuran Tutupan Awan (*Cloud Masking*):**
   - Menggunakan band **SCL (*Scene Classification Layer*)** Sentinel-2 L2A (membuang kelas `3`, `8`, `9`, `10`) serta menampilkan persentase `eo:cloud_cover` aktual dari Planetary Computer STAC.
   - Jika tutupan awan $\ge 60\%$, sistem **dilarang menginterpolasi angka palsu** dan wajib menandai status sebagai `cloud_obscured`.

---

## 3. Referensi (APA 7.0)

- Harrigan, S., Zsoter, E., Alfieri, L., Prudhomme, C., Salamon, P., Wetterhall, F., Barnard, C., Cloke, H., & Pappenberger, F. (2020). GloFAS-ERA5 operational global river discharge reanalysis 1979–present. *Earth System Science Data*, *12*(3), 2043–2060. https://doi.org/10.5194/essd-12-2043-2020
- Kementerian Lingkungan Hidup dan Kehutanan Republik Indonesia. (2020). *Peraturan Menteri Lingkungan Hidup dan Kehutanan Nomor P.14/MENLHK/SETJEN/KUM.1/7/2020 tentang Indeks Standar Pencemar Udara*. Jakarta: KLHK.
- Lacaux, J. P., Tourre, Y. M., Vignolles, C., Ndione, J. A., & Lafaye, M. (2007). Classification of ponds from high-spatial resolution remote sensing: Application to Rift Valley Fever epidemics in Senegal. *Remote Sensing of Environment*, *106*(1), 66–74. https://doi.org/10.1016/j.rse.2006.07.012
- Zippenfenig, P. (2023). *Open-Meteo.com Weather API* [Computer software]. Zenodo. https://doi.org/10.5281/zenodo.7970649
