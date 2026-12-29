# Arsitektur Civic-Tech Berbasis Bukti untuk Provinsi Jambi: Analisis Struktural Lima Sektor dan Blueprint Open-Source *BatanghariWatch*

**Perspektif Analisis:** Perencanaan Pembangunan Wilayah (*Regional Planning*), Kebijakan Publik, Tata Kelola Data Pemerintahan (SPBE/GovTech), dan Arsitektur Perangkat Lunak Open-Source (*Civic-Tech*)  
**Cakupan Spasial:** 9 Kabupaten & 2 Kota di Provinsi Jambi (Koridor Pegunungan Barat Kerinci–Sungai Penuh; Koridor Tengah & DAS Batanghari: Merangin, Sarolangun, Bungo, Tebo, Batanghari, Muaro Jambi, Kota Jambi; Koridor Pesisir & Gambut Timur: Tanjung Jabung Barat, Tanjung Jabung Timur)  
**Asumsi Profil Pengembang (Default Realistis):** Tim kecil (1–4 orang) atau *solo developer* fullstack/geospatial dengan anggaran infrastruktur awal gratis hingga maksimal Rp200.000/bulan.

---

## Catatan Metodologi & Integritas Bukti

Analisis ini disusun dengan pendekatan triangulasi bukti empiris (periode 2024–2026) yang memisahkan secara tegas antara **data statistik/kebijakan resmi** (BPS Provinsi Jambi, Kementerian PANRB, Dinas Perkebunan Provinsi Jambi, Kementerian PU/BWS Sumatera VI, KLHK/Kemenhut, BRGM, NASA/ESA), **laporan investigasi/media regional-nasional**, dan **batasan akses data terbuka**. Ketegangan atau kontradiksi antar-sumber (misalnya antara capaian indikator makro jalan mantap atau skor SPBE perkotaan dengan realitas kerentanan di koridor tambang dan desa pedalaman) diungkapkan secara eksplisit sebagai dasar perumusan akar masalah. Seluruh klaim teknis membedakan secara jujur mana sumber data yang dapat diakses publik sejak Hari Pertama dan mana yang memerlukan MoU/PPID pemerintah.

---

# TAHAP 1: ANALISIS MENDALAM LIMA SEKTOR KRUSIAL PROVINSI JAMBI

Secara geografis dan fungsional, Provinsi Jambi tidak dapat diperlakukan sebagai satu entitas homogen. Struktur masalahnya membentuk **kontinum ekologis–ekonomi barat ke timur** yang saling memicu:

```mermaid
flowchart LR
    W["KORIDOR BARAT (Hulu & Pegunungan)\nKerinci, Sungai Penuh\n• Kopi Arabika, Cassiavera, Hortikultura\n• TNKS & Gunung Kerinci\n• Rawan longsor, blank spot, akses jauh"]
    C["KORIDOR TENGAH (DAS Batanghari & Transit)\nMerangin, Sarolangun, Bungo, Tebo, Batanghari, Muaro Jambi, Kota Jambi\n• Sawit Rakyat, Karet, Tambang Batu Bara & PETI\n• Geopark Merangin & KCBN Muaro Jambi\n• Kemacetan hauling, kekeruhan PDAM, banjir kiriman"]
    E["KORIDOR TIMUR (Pesisir & KHG Gambut)\nTanjabbar, Tanjabtim\n• Pinang, Kelapa, Sawit Gambut, Perikanan\n• TN Berbak-Sembilang, Muara Sabak/Ujung Jabung\n• Karhutla gambut dalam (200-300 cm), banjir rob/hilir"]

    W -->|"Debit hujan hulu &\nlogistik komoditas tinggi"| C
    C -->|"Sedimen PETI, luapan DAS &\nbeban logistik tambang"| E
    E -.->|"Kabut asap lintas-kabupaten &\nakses ekspor pelabuhan"| C
```

---

## 1. Ekonomi & Komoditas Unggulan

### Realitas Empiris
Perekonomian Provinsi Jambi tumbuh **4,50%** pada 2024 (PDRB ADHB ~Rp322,98 triliun), berakselerasi menjadi **4,93%** pada 2025 (PDRB ADHB **Rp349,66 triliun**; PDRB per kapita **Rp92,79 juta**), dan mencatat pertumbuhan kumulatif triwulan III 2026 sebesar **4,13%** (*c-to-c*) (BPS Provinsi Jambi, 2025, 2026). Kabupaten Kerinci sebagai sentra pertanian dataran tinggi mencatatkan PDRB ADHB 2025 sebesar **Rp15,81 triliun** (tumbuh **4,61%**) dengan sektor pertanian menyumbang lebih dari Rp8 triliun (BPS Kabupaten Kerinci, 2026).

Namun, di balik pertumbuhan makro tersebut terdapat paradoks struktural yang tajam pada **perkebunan rakyat**:
- **Sawit Rakyat:** Dari total ~1,13–1,14 juta hektare kebun sawit di Jambi, sekitar **59% (±655.592 ha)** merupakan perkebunan rakyat (dominan di Muaro Jambi, Batanghari, Tanjung Jabung Barat, dan Merangin) (Dinas Perkebunan Provinsi Jambi / Elaeis, 2025). Meskipun Disbun Jambi menetapkan harga acuan TBS yang kuat pada 2024–2025 (mencapai **Rp3.300–Rp3.600+/kg** untuk tanaman umur 10–20 tahun), harga tersebut secara hukum hanya mengikat petani **mitra/plasma**. Petani **swadaya** mengalami potongan harga oleh tengkulak/tauke sebesar **Rp250–Rp300+/kg** (dan lebih dalam di wilayah pelosok) akibat rantai pasok berlapis (Disbun Jambi; studi tata niaga TBS Jambi, 2024–2025).
- **Karet Bokar, Pinang, dan Kopi Kerinci:** Petani karet di Batanghari, Tebo, dan Sarolangun terjebak ketergantungan pada pengumpul lokal akibat tidak aktifnya Unit Pengolahan dan Pemasaran Bokar (UPPB) / lelang desa. Sementara itu, pinang (Tanjabtim, Tanjabbar, Muaro Jambi) dan Kopi Arabika Kerinci / *cassiavera* masih rentan terhadap fluktuasi harga ekspor bahan mentah dan minim dokumentasi ketelusuran mutu (*traceability*).

### Akar Masalah (*Root Cause*)
1. **Asimetri Informasi & Ikatan Patronase Modal:** Petani swadaya tidak mengetahui selisih harga riil antar-Pabrik Kelapa Sawit (PKS) atau UPPB di kecamatan sebelah, sekaligus terikat pinjaman tunai cepat dari tauke/tengkulak karena ketiadaan rekam jejak legalitas lahan untuk mengakses kredit formal.
2. **Kesenjangan Kepatuhan Geospasial terhadap EUDR:** Regulasi Bebas Deforestasi Uni Eropa (*European Union Deforestation Regulation* / EUDR) mewajibkan bukti poligon geolokasi kebun dan kepastian bebas deforestasi pasca-31 Desember 2020 untuk komoditas sawit dan karet. Mayoritas petani swadaya Jambi belum memiliki **Surat Tanda Daftar Budidaya (STDB)** berbasis poligon koordinat (wajib untuk lahan <25 ha), dan sistem penjualan campur lewat tengkulak memutus rantai ketelusuran (*traceability*).

### Celah Solusi (*Gap Analysis*)
- Pengumuman harga TBS Disbun Jambi hanya berbentuk dokumen/infografis statis mingguan untuk petani mitra, tidak mencerminkan harga beli riil di tingkat *ramp* (peron) sawit atau PKS bagi petani swadaya.
- Sistem nasional **e-STDB** merupakan instrumen administratif hilir yang bergantung pada kapasitas tenaga penyuluh/petugas kabupaten yang sangat terbatas; proses pengukuran poligon lapangan secara manual memakan biaya tinggi dan lambat, sementara aplikasi marketplace UMKM/komoditas generik gagal karena tidak menyelesaikan persoalan kredit mikro, logistik angkut, dan syarat legalitas lahan.

### Peluang Intervensi Teknologi Open-Source
- **Pra-Verifikasi Poligon Kebun Offline-First & Indeks Harga Transparan:** Alat pemetaan poligon GeoJSON/KML berbasis ponsel pintar *offline* bagi kelompok tani/KUD yang otomatis melakukan *overlay* terhadap peta kawasan hutan/gambut dan *tree cover loss* pasca-2020 (data terbuka Global Forest Watch) untuk menghasilkan berkas siap-unggah **e-STDB**, digabungkan dengan indeks harga *ramp*/PKS/UPPB terverifikasi komunitas.

---

## 2. Lingkungan, Ekologi & Kebencanaan

### Realitas Empiris
Provinsi Jambi mengalami **siklus bencana ekologis kembar (*twin ecological hazard*)** yang berulang setiap tahun dan diperparah oleh degradasi kualitas air kronis:
1. **Karhutla Ekosistem Gambut (Musim Kemarau):** Konsentrasi tertinggi terjadi di Kesatuan Hidrologis Gambut (KHG) pesisir dan dataran rendah, khususnya **Tanjung Jabung Timur** (Berbak, Sadu, Pandan Sejahtera, penyangga Taman Nasional Berbak-Sembilang), **Muaro Jambi** (Sungai Gelam), **Tanjung Jabung Barat**, dan **Batanghari**. Kebakaran gambut di Jambi kerap berupa **kebakaran bawah permukaan (*underground fire*)** pada kedalaman 200–300 cm, sehingga sulit dipadamkan melalui operasi darat biasa, memicu kabut asap lintas-kabupaten/provinsi, dan menyedot anggaran darurat (*water bombing*).
2. **Banjir Luapan DAS Batanghari (Musim Hujan):** Curah hujan ekstrem di koridor hulu (Kerinci, Bungo, Merangin, Sarolangun) mengalirkan debit besar melalui sungai-sungai utama menuju wilayah tengah dan hilir (Batanghari, Muaro Jambi, Kota Jambi, Tanjabtim), merendam ribuan rumah di bantaran dan melumpuhkan ekonomi lokal secara musiman.
3. **Krisis Kualitas Air Akibat PETI (Penambangan Emas Tanpa Izin):** Aktivitas pengerukan rakit dompeng dan alat berat di sub-DAS hulu (**Merangin, Sarolangun, Bungo, Tebo**) menyebabkan lonjakan kekeruhan (*turbidity*/NTU & TSS jauh melampaui baku mutu) serta kontaminasi logam berat **merkuri (Hg)** dari proses amalgamasi (studi kualitas air DAS Batanghari; laporan Mongabay & Antara, 2024–2025). Dampaknya langsung menghantam *intake* air baku PDAM (Merangin, Tirta Sako Batuah Sarolangun, Bungo, hingga hilir), membengkakkan biaya bahan kimia koagulan PDAM dan mengancam kesehatan masyarakat pelanggan air bersih.

### Akar Masalah (*Root Cause*)
1. **Fragmentasi Hidrologi Hulu–Hilir dan Degradasi Tata Guna Lahan:** Kanalisasi perkebunan mengeringkan muka air tanah gambut di timur, sementara deforestasi dan PETI di hulu merusak fungsi retensi air dan memicu sedimentasi masif di Sungai Batanghari.
2. **Kebutaan Spasial *Near-Real-Time* di Tingkat Tapak (Desa/MPA/PDAM):** Informasi risiko bencana terpecah di berbagai portal pusat dengan jeda waktu dan format teknis yang tidak dapat ditindaklanjuti secara operasional oleh Masyarakat Peduli Api (MPA), pemerintah desa, maupun operator *intake* PDAM.

### Celah Solusi (*Gap Analysis*)
Sistem yang sudah ada sebenarnya cukup banyak, namun **terisolasi (*siloed*), satu arah (*top-down*), atau tertutup**:
- **Asap Digital (Polda Jambi):** Inovasi CCTV termal/asap dengan radius pantauan ~4 km (~1.200 ha per menara) yang efektif menekan karhutla di titik terpasang (Polda Jambi, 2024–2025), namun bersifat *command-center* tertutup aparat, berbiaya *hardware* dan pemeliharaan tinggi, serta mustahil menjangkau ratusan ribu hektare gambut secara merata.
- **SIPONGI+ (Kemenhut/KLHK), SIPALAGA (BRGM), dan PADAMARAN (BWS Sumatera VI):** Masing-masing berdiri sendiri (SIPONGI untuk titik panas, SIPALAGA untuk telemetri TMA gambut, PADAMARAN untuk TMA Sungai Batanghari). API publik BWS Sumatera VI dan SIPALAGA tidak terbuka secara standar bagi pengembang sipil tanpa prosedur PPID/MoU, tidak menyertakan **pemantauan kekeruhan sungai (dampak PETI)**, dan tidak memiliki mekanisme *ground-truth crowdsourcing* *offline-first* bagi warga/MPA di desa rawan.

### Peluang Intervensi Teknologi Open-Source
- **Platform Intelijen Multi-Bahaya DAS & Gambut Terpadu:** Memadukan data satelit terbuka *near-real-time* (NASA FIRMS VIIRS 375m untuk titik panas; Copernicus Sentinel-2 untuk indeks kelembapan gambut NDMI, bekas terbakar dNBR, dan **indeks kekeruhan sungai NDTI** guna mendeteksi anomali sedimen PETI secara objektif) + prakiraan hujan hulu & arah angin (BMKG/Open-Meteo) + PWA *offline-first* bagi MPA/warga bantaran/operator PDAM.

---

## 3. Infrastruktur, Mobilitas & Logistik

### Realitas Empiris & Kontradiksi Bukti
Di permukaan, data Kementerian PU menunjukkan kemantapan jalan nasional di Provinsi Jambi berada pada level tinggi, sekitar **90%–92% mantap** (BPJN/Kementerian PU, 2024–2026), sementara proyek strategis **Jalan Tol Betung–Tempino–Jambi (Betejam)** mulai menampakkan hasil nyata: Seksi 3 (Bayung Lencir–Tempino) beroperasi sejak akhir 2024 dan segmen **Tempino–Simpang Ness (Pijoan)** mulai bertarif resmi pada Agustus 2026, memangkas waktu tempuh lintas selatan secara signifikan.

Namun, terdapat **kontradiksi struktural yang akut di lapangan**:
- **Krisis Angkutan Batu Bara di Jalan Publik:** Ribuan truk batu bara dari kantong tambang di Sarolangun, Batanghari, dan Tebo menumpuk di ruas jalan nasional menuju pelabuhan di Muaro Jambi/Talang Duku. Akibatnya: kemacetan berjam-jam yang melumpuhkan distribusi pangan dan layanan ambulans, lonjakan kecelakaan lalu lintas fatal, serta percepatan degradasi struktur jalan akibat kendaraan *Over Dimension Over Loading* (ODOL).
- **Keterlambatan Jalan Khusus (*Hauling*):** Proyek jalan khusus oleh swasta (PT Sinar Anugerah Sukses/SAS, PT Putra Bulian Propertindo/PBP, PT Inti Tirta/IBS, beserta masuknya investor konsorsium tambahan) berulang kali meleset dari target 2024 karena hambatan Pinjam Pakai Kawasan Hutan (PPKH), pembebasan lahan, dan konflik tata ruang batas Kota Jambi–Muaro Jambi. Hanya sebagian ruas (seperti segmen PT IBS) yang berfungsi bertahap.
- **Disparitas Konektivitas Barat–Timur:** Di saat konektivitas selatan menuju Sumatera Selatan membaik lewat Tol Betejam, **koridor barat (Kerinci–Sungai Penuh)** masih terisolasi oleh jalan berkelok rawan longsor/banjir, dan **koridor pelabuhan timur (Pelabuhan Muara Sabak & proyek strategis Pelabuhan Ujung Jabung)** belum terintegrasi dalam jaringan logistik *end-to-end* dengan sentra produksi di barat–tengah.

### Akar Masalah (*Root Cause*)
1. **Eksternalisasi Biaya Logistik Industri Ekstraktif ke Infrastruktur Publik:** Perusahaan tambang menikmati subsidi terselubung melalui penggunaan jalan nasional/provinsi yang dibiayai APBN/APBD, tanpa mekanisme akuntabilitas kuantitatif atas kerusakan perkerasan jalan dan kerugian waktu ekonomi warga.
2. **Penegakan Regulasi yang Reaktif & Tidak Terukur Data:** Kebijakan buka-tutup operasional truk batu bara, penomoran lambung, dan pengalihan ke jalur Sungai Batanghari kerap berubah-ubah tanpa data telemetri koridor independen yang transparan bagi publik maupun DPRD.

### Celah Solusi (*Gap Analysis*)
- Pengawasan nomor lambung dan jam operasional oleh Dishub/Ditlantas bergantung pada pos jaga fisik dan pelaporan manual yang mudah ditembus di jam gelap atau ruas tanpa pengawasan.
- Warga hanya mengeluhkan kemacetan secara sporadis di media sosial (TikTok/Facebook/Instagram) tanpa agregasi geospasial, sehingga keluhan warga tidak pernah berubah menjadi **bukti audit kebijakan** untuk menagih kompensasi kerusakan jalan atau menegakkan sanksi pencabutan izin operasional angkutan.

### Peluang Intervensi Teknologi Open-Source
- **Telemetri Koridor Logistik & Audit Kerusakan Jalan Berbasis Civic Data:** Pencatatan *geotagged* anomali kemacetan, pelanggaran jam operasional/ODOL, dan titik kerusakan jalan provinsi/kabupaten yang otomatis menghitung estimasi beban kerusakan perkerasan (ESAL sederhana) dan peta prioritas perbaikan jalan berbasis bukti untuk Dishub, Dinas PUPR, BPJN, dan Bappeda. *(Catatan kritis: proyek investigatif angkutan batu bara memiliki risiko resistensi politik-ekonomi tinggi jika dijalankan secara konfrontatif oleh pengembang independen tanpa payung institusi.)*

---

## 4. Layanan Publik & Tata Kelola Pemerintahan (GovTech/SPBE)

### Realitas Empiris & Kontradiksi Bukti
Evaluasi Sistem Pemerintahan Berbasis Elektronik (SPBE) oleh Kementerian PANRB memperlihatkan **ketimpangan kapasitas digital yang ekstrem** di internal Provinsi Jambi:
- **Puncak Maturitas di Kota Jambi:** Pemerintah Kota Jambi mencetak skor Indeks SPBE **4,27** dan meningkat menjadi **4,32 (Predikat "Memuaskan", Peringkat 4 Nasional kategori Kota)**, sekaligus mulai mengonsolidasikan layanan melalui *Super App* **JAGA** (Diskominfo Kota Jambi; KemenPANRB, 2024–2025).
- **Kesenjangan Kabupaten & Provinsi:** Sementara Kota Jambi melaju di tingkat nasional, Pemerintah Provinsi Jambi dan mayoritas 9 kabupaten serta Kota Sungai Penuh masih berjuang meningkatkan domain manajemen, keamanan informasi, interoperabilitas data, serta integrasi layanan untuk secara konsisten melampaui/mempertahankan standar predikat "Baik" (>3,00) dan menghidupkan portal **Satu Data Jambi** (`data.jambiprov.go.id`).
- **Realitas *Blank Spot* Internet Desa:** Data Pendataan Potensi Desa (Podes) dan pelaporan Diskominfo Jambi mengonfirmasi masih adanya puluhan hingga ratusan desa yang mengalami *blank spot* atau hanya terjangkau sinyal dasar 2G/3G, terutama di kantong perbukitan dan pedalaman **Kerinci, Merangin, Bungo, dan Tanjung Jabung Barat** (Diskominfo Provinsi Jambi, 2024–2025).

### Akar Masalah (*Root Cause*)
1. **Budaya Pengadaan Aplikasi Per-OPD (*App Sprawl* & *Vendor Lock-In*):** Setiap OPD cenderung membangun aplikasi sektoral sendiri tiap tahun anggaran tanpa standar API terbuka (*interoperability*), sehingga data kependudukan, kebencanaan, kesehatan, dan perkebunan tidak saling berbicara.
2. **Bias Desain Urban (*Urban-Centric GovTech*):** Mayoritas aplikasi pemerintah daerah dirancang dengan asumsi pengguna memiliki koneksi 4G stabil dan ponsel kelas menengah—mengabaikan realitas desa *blank spot* di koridor barat dan pesisir gambut timur.

### Celah Solusi (*Gap Analysis*)
- Portal **Satu Data Jambi** sebagian besar masih berupa repositori tabel statis/PDF tahunan (bukan *machine-readable live API* spasial) yang lambat diperbarui oleh OPD produsen data.
- **SP4N-LAPOR!** sebagai kanal aduan nasional memang terhubung ke seluruh pemda di Jambi, tetapi alurnya terasa panjang bagi warga, miskin konteks geospasial *real-time*, dan sering tersendat pada persoalan lintas kewenangan (misalnya jalan provinsi vs jalan nasional, atau sungai kewenangan BWS Pusat vs Pemda).

### Peluang Intervensi Teknologi Open-Source
- **Arsitektur *Open-API First* & *Offline-First PWA* yang Selaras Standar Satu Data Indonesia:** Setiap sistem *civic-tech* yang dibangun untuk Jambi wajib menyediakan endpoint GeoJSON/JSON standar, katalog metadata terbuka, dan lisensi permissive agar dapat langsung ditautkan sebagai simpul interoperabilitas oleh Diskominfo Provinsi/Kabupaten (secara langsung mendongkrak indikator **Interoperabilitas & Keterpaduan Layanan** dalam penilaian Indeks SPBE tanpa belanja vendor miliaran).

---

## 5. Pariwisata, Budaya & Potensi Lokal

### Realitas Empiris
Pariwisata Jambi sedang mengalami momentum lonjakan permintaan yang signifikan: jumlah perjalanan wisatawan nusantara (wisnus) ke Provinsi Jambi melonjak dari **4,58 juta perjalanan (2024)** menjadi **5,38 juta perjalanan (2025)**, dengan Kabupaten Kerinci sendiri menyerap lebih dari **760 ribu perjalanan pada 2025** (BPS Provinsi Jambi, 2026). Jambi memiliki **tiga jangkar destinasi kelas dunia** yang membentang utuh dari timur ke barat:
1. **KCBN Muaro Jambi:** Kompleks percandian Buddha-Hindu terluas di Asia Tenggara di tepi Sungai Batanghari (sedang diperkuat pemugaran & tata kelolanya menuju Warisan Dunia UNESCO).
2. **Merangin Jambi UNESCO Global Geopark:** Resmi ditetapkan UNESCO pada 2023 dengan fosil flora purba berusia ~350 juta tahun dan warisan budaya Rumah Tuo Rantau Panjang.
3. **Gunung Kerinci (3.805 mdpl) & Taman Nasional Kerinci Seblat (TNKS):** Situs Warisan Dunia UNESCO, Danau Gunung Tujuh, Danau Kaco, serta agrowisata teh Kayu Aro dan kopi Arabika Kerinci.

### Akar Masalah (*Root Cause*)
1. **Keterputusan Ekosistem Antar-Kabupaten & *Economic Leakage*:** Wisatawan dari Bandara Sultan Thaha (Kota Jambi) ke KCBN Muaro Jambi, Merangin, dan Kerinci harus merangkai transportasi, pemandu, penginapan, dan tiket secara terpisah lewat informasi tidak terstandar. Akibatnya, lama tinggal (*length of stay*) pendek dan belanja wisatawan lebih banyak tersedot ke operator luar daerah daripada UMKM lokal.
2. **Ketiadaan Manajemen Kapasitas (*Carrying Capacity*), Keselamatan, dan Transparansi Retribusi:** Pendakian Gunung Kerinci, arung jeram Geopark Merangin, dan kunjungan puncak KCBN belum terhubung secara digital dengan peringatan cuaca/vulkanik *real-time* maupun pencatatan retribusi transparan yang mencegah kebocoran PAD.

### Celah Solusi (*Gap Analysis*)
- Situs web dinas pariwisata kabupaten/provinsi umumnya hanyalah **brosur statis** (foto destinasi dan artikel profil) yang tidak diperbarui dan tidak terintegrasi dengan jadwal transit riil, kuota izin masuk (SIMAKSI/tiket), cuaca BMKG, atau direktori UMKM terverifikasi.

### Peluang Intervensi Teknologi Open-Source
- **Orkestrator Koridor Wisata Lintas-Kabupaten & Buku Besar Retribusi Digital:** Platform rute multimodal (Bandara/Tol Betejam → KCBN → Geopark Merangin → Kerinci), manajemen kuota *carrying capacity* terhubung peringatan cuaca/aktivitas gunung api, serta integrasi QRIS/retribusi transparan bagi desa wisata dan koperasi kopi/batik Jambi.

---

# TAHAP 2: REKOMENDASI PROYEK GITHUB BERDAMPAK GANDA & MATRIKS EVALUASI

Berdasarkan temuan struktural Tahap 1, berikut adalah **4 konsep proyek teknologi open-source** pada spektrum yang berbeda, dirancang ketat untuk menghindari solusi klise:

1. **`BatanghariWatch` (Geo-Hazard & Watershed Civic Intelligence):** Platform intelijen multi-bahaya *near-real-time* untuk Provinsi Jambi yang menggabungkan pemantauan **karhutla gambut** (NASA FIRMS VIIRS + Sentinel-2 NDMI/dNBR), **risiko banjir DAS Batanghari** (akumulasi hujan hulu BMKG/Open-Meteo + papan duga warga), dan **deteksi anomali kekeruhan sungai akibat PETI** (Sentinel-2 NDTI) dalam satu PWA *offline-first* + Open API + Bot Peringatan Dini desa/MPA/PDAM.
2. **`TaniTrace-Jambi` (Smallholder Geo-Traceability, e-STDB Pre-Check & Price Ledger):** Platform PWA *offline-first* bagi petani swadaya sawit (655.592 ha), karet bokar, dan kopi Kerinci untuk memetakan poligon kebun (GeoJSON/KML), melakukan *pre-check* kepatuhan EUDR (bebas kawasan hutan/deforestasi pasca-2020) agar siap diajukan ke **e-STDB Disbun**, sekaligus melacak harga riil *ramp*/PKS/UPPB dibanding acuan resmi Disbun Jambi.
3. **`JambiHaul-Audit` (Heavy Logistics Telemetry & Road-Damage Accounting):** Sistem audit spasial berbasis *crowdsourcing* terverifikasi untuk memetakan kemacetan koridor batu bara (Sarolangun–Batanghari–Muaro Jambi), pelanggaran jam operasional/ODOL, dan estimasi beban kerusakan perkerasan jalan (APBN/APBD) sebagai bahan pengawasan Dishub, BPJN, dan DPRD.
4. **`JambiHeritage-Grid` (Intermodal UNESCO-Corridor & Retribution Orchestrator):** Platform perencana rute multimodal lintas 3 jangkar wisata (KCBN Muaro Jambi – Geopark Merangin – Gunung Kerinci/TNKS) dengan integrasi kuota *carrying capacity*, peringatan cuaca/bencana, katalog UMKM kopi/batik/homestay lokal, dan modul pencatatan retribusi digital transparan.

## Matriks Evaluasi Komparatif (Skala 1–5)

| Kriteria Evaluasi (Bobot) | 1. `BatanghariWatch` (Multi-Hazard DAS & Gambut) | 2. `TaniTrace-Jambi` (Sawit/Karet EUDR & Harga) | 3. `JambiHaul-Audit` (Audit Koridor Batu Bara) | 4. `JambiHeritage-Grid` (Koridor Wisata UNESCO) |
| :--- | :---: | :---: | :---: | :---: |
| **Urgensi Masalah di Jambi (25%)** | **5.0** — Menyangkut keselamatan nyawa, krisis air baku PDAM (PETI), banjir tahunan, dan karhutla gambut lintas 11 kab/kota. | **4.5** — Menyangkut nafkah ratusan ribu pekebun swadaya & ancaman blokir ekspor EUDR. | **4.5** — Friksi harian sangat tinggi di koridor tengah, tetapi terlokalisasi di ruas tambang tertentu. | **3.0** — Potensi pertumbuhan ekonomi tinggi, namun bukan krisis keselamatan mendesak. |
| **Dampak Nyata Masyarakat (20%)** | **5.0** — Peringatan dini asap/banjir tingkat desa, perlindungan kesehatan air baku, alat kerja harian MPA. | **5.0** — Pengurangan margin tengkulak (Rp250–300+/kg) & kepastian legalitas jual kebun rakyat. | **4.0** — Advokasi kebijakan & info rute hindar macet, namun tidak langsung menghentikan truk tanpa penegakan hukum. | **3.5** — Peningkatan pendapatan homestay/pemandu/UMKM & keselamatan pendaki. |
| **Nilai Strategis Pemda (20%)** | **5.0** — Menghemat biaya darurat karhutla & kimia PDAM, menyatukan data BPBD/DLH/Bappeda, mendongkrak skor SPBE. | **4.5** — Mempercepat target e-STDB Disbun, mengamankan DBH Sawit & daya saing ekspor daerah. | **2.5** — Tinggi bagi pengawasan BPJN/DPRD, tetapi rawan resistensi politik-ekonomi tinggi di level lokal. | **4.0** — Mendorong transparansi PAD retribusi wisata & *branding* UNESCO Jambi. |
| **Kelayakan Teknis Tim Kecil & Budget ≤Rp200rb/bln (20%)** | **5.0** — **Unggul mutlak:** Data satelit/cuaca terbuka 100% hidup sejak Hari Pertama (*Zero-User Day-1 Utility*). | **3.5** — Secara teknis layak, tetapi mengalami *cold-start problem* (butuh jaringan KUD/petani aktif agar data harga & poligon hidup). | **3.0** — Tantangan moderasi spam/hoaks, akurasi estimasi tonase dari foto, dan keamanan hukum pelapor. | **4.0** — Secara teknis mudah dibangun, namun butuh pemeliharaan data jadwal/mitra UMKM secara intensif. |
| **Potensi Adopsi Jangka Panjang (15%)** | **4.5** — *Non-partisan*, dibutuhkan setiap musim hujan & kemarau, mudah diadopsi kampus (UNJA), MPA, BPBD, PDAM, dan Diskominfo. | **4.0** — Tinggi jika bermitra dengan KUD/Disbun/NGO sawit berkelanjutan (SPKS/Setara Jambi). | **2.0** — Risiko tinggi proyek mandek jika jalan khusus rampung atau mendapat tekanan aktor tambang. | **3.5** — Bergantung pada konsistensi kerja sama 3 pemkab berbeda (Muaro Jambi, Merangin, Kerinci). |
| **SKOR TERTIMBANG (Maks 5.00)** | **4.93 (PRIORITAS #1 — FLAGSHIP)** | **4.35 (Runner-Up Kuat)** | **3.33** | **3.58** |

### Rasional Pemilihan Flagship: Mengapa `BatanghariWatch` Mengungguli `TaniTrace-Jambi`?
Secara dampak ekonomi, `TaniTrace-Jambi` adalah runner-up yang sangat kuat. Namun, dari sudut pandang **arsitektur sistem dan kelayakan adopsi bagi developer independen/tim kecil**, `BatanghariWatch` memiliki keunggulan decisif berupa **"Utilitas Hari Pertama Tanpa Ketergantungan Pengguna Awal" (*Zero-User Day-1 Utility*)**:
- Bahkan saat pengguna baru 0 orang, `BatanghariWatch` **sudah hidup, otomatis diperbarui setiap hari/jam, dan bernilai operasional penuh** untuk seluruh 9 kabupaten & 2 kota di Jambi karena ditenagai *open remote-sensing API* (NASA FIRMS VIIRS 375m, Copernicus Sentinel-2 NDMI/NDTI, BMKG/Open-Meteo).
- Sebaliknya, platform harga komoditas atau pelaporan murni warga berisiko terjebak dalam *"empty dashboard syndrome"* sebelum mencapai massa kritis. Di `BatanghariWatch`, laporan lapangan *crowdsourcing* warga/MPA berfungsi sebagai **lapisan verifikasi & pengayaan (*force multiplier*)**, bukan titik kegagalan tunggal (*single point of failure*).
- Lebih jauh, `BatanghariWatch` secara langsung **menyatukan ketiga koridor geografis Jambi** dalam satu narasi ekologis utuh: hujan & PETI di hulu barat–tengah (Kerinci, Merangin, Sarolangun, Bungo, Tebo) → banjir & air baku PDAM di tengah (Batanghari, Muaro Jambi, Kota Jambi) → karhutla gambut di timur (Muaro Jambi, Tanjabbar, Tanjabtim).

---

# BLUEPRINT PROYEK PRIORITAS UTAMA (*FLAGSHIP PROJECT*)

## A. Konsep & Proporsi Nilai Ganda (*Dual-Value Proposition*)

### 1. Identitas Proyek & Repositori GitHub
- **Nama Platform:** **BatanghariWatch** — *Open-Source Multi-Hazard Watershed, Peatland Fire & River Turbidity Intelligence for Jambi Province*
- **Repositori GitHub:** `github.com/<org-or-user>/batanghari-watch`
- **Tagline Teknis:** *Satu Peta Terbuka, Tiga Risiko Utama Jambi: Gambut, Banjir DAS, dan Air Baku Batanghari.*

### 2. Pernyataan Masalah Spesifik Jambi
Di Provinsi Jambi, tiga ancaman ekologis terbesar — **karhutla gambut dalam** (Tanjabtim, Muaro Jambi, Tanjabbar, Batanghari), **banjir musiman luapan DAS Batanghari** (hulu Kerinci/Bungo/Merangin ke hilir Kota Jambi/Muaro Jambi), dan **pencemaran kekeruhan/merkuri akibat PETI** (sub-DAS Merangin, Sarolangun, Bungo, Tebo) — terjadi pada satu sistem hidrologis yang sama tetapi dipantau oleh sistem yang terpecah, lambat, dan tertutup bagi warga. Akibatnya:
- **Masyarakat & MPA (Masyarakat Peduli Api)** di desa gambut sering baru mengetahui titik api setelah kebakaran menembus lapisan gambut bawah permukaan (*underground fire*), membuat pemadaman darat hampir mustahil.
- **Warga bantaran Sungai Batanghari** menerima informasi banjir saat air sudah merendam rumah karena tidak ada korelasi terbuka antara curah hujan ekstrem di hulu dengan estimasi waktu tiba debit di hilir.
- **Operator PDAM dan warga pengguna air sungai** di Merangin, Sarolangun, Bungo, hingga hilir menghadapi lonjakan kekeruhan (NTU/TSS) mendadak akibat pengerukan PETI tanpa sistem pemantauan spasial objektif yang merekam pola pelanggaran dari waktu ke waktu.

### 3. Mekanisme Dampak Masyarakat (*Before vs. After*)

| Kelompok Warga | Kondisi Sebelum (`Before`) | Kondisi Sesudah dengan `BatanghariWatch` (`After`) |
| :--- | :--- | :--- |
| **MPA & Warga Desa Gambut** (Tanjabtim, Sungai Gelam, Tanjabbar) | Mengandalkan info berantai WhatsApp/portal pusat yang berat dibuka di sinyal 2G/3G; tidak tahu arah angin sebaran asap dan kondisi kebasahan gambut sekitar. | Menerima notifikasi dini ringan (WhatsApp/Telegram/PWA) ketika titik panas VIIRS 375m muncul dalam radius 5 km dari desa + peta arah angin BMKG + indeks kekeringan gambut (NDMI), serta bisa mengirim laporan verifikasi *offline* (foto + GPS + status sekat kanal). |
| **Warga Bantaran DAS Batanghari** (Tebo, Batanghari, Muaro Jambi, Kota Jambi) | Kaget oleh banjir kiriman dari hulu; tidak punya satu referensi spasial terpadu status hujan hulu dan elevasi genangan sekitar. | Melihat dasbor status siaga berjenjang per sub-DAS (akumulasi hujan hulu 24–72 jam + catatan tinggi muka air warga di pos jembatan) sehingga punya waktu 12–48 jam lebih awal untuk mengamankan aset, ternak, dan dokumen. |
| **Pelanggan PDAM & Warga Sungai Hulu–Tengah** (Merangin, Sarolangun, Bungo, Kota Jambi) | Air PDAM tiba-tiba keruh/mati atau sungai berubah warna pekat tanpa bukti spasial lokasi sumber sedimen PETI. | Akses publik ke **Indeks Kekeruhan Sungai Berbasis Satelit (Sentinel-2 NDTI)** berkala di sepanjang segmen Sungai Batanghari, Merangin, Tebo, dan Bungo yang memperlihatkan titik anomali lonjakan sedimen secara objektif sebagai dasar advokasi air bersih. |

### 4. Keuntungan Konkret Pemerintah Daerah (Per OPD & Metrik Kinerja)

| OPD / Instansi Sasaran | Nilai Strategis & Efisiensi Langsung | Metrik Kinerja Pemerintahan yang Terdongkrak |
| :--- | :--- | :--- |
| **BPBD Provinsi & Kab/Kota + Satgas Karhutla** | Mempercepat *triage* titik panas (memisahkan *false alarm* dari kebakaran gambut riil lewat verifikasi foto *geotagged* MPA) dan memangkas biaya operasional darurat (*water bombing*). | Waktu respons awal karhutla (*initial attack time*), penurunan luas lahan terbakar (ha), skor Indeks Ketahanan Daerah (IKD). |
| **DLH Provinsi/Kabupaten & PDAM (Tirta Mayang, Merangin, Sarolangun, Bungo)** | Mendeteksi segmen sub-DAS dengan lonjakan kekeruhan (NDTI) berulang secara transparan tanpa patroli mahal ke seluruh sungai; PDAM memperoleh peringatan dini lonjakan sedimen untuk mengoptimalkan dosis koagulan. | Efisiensi biaya bahan kimia pengolahan air baku PDAM, ketepatan sasaran patroli pengawasan kualitas air & penertiban PETI. |
| **Diskominfo Provinsi & 11 Kab/Kota** | Memperoleh modul geospasial *open-source* siap-pasang (*zero license cost*) yang menyediakan API standar GeoJSON/JSON dan katalog metadata siap dihubungkan ke **Satu Data Jambi**. | **Indeks SPBE** (domain Layanan Publik, Tata Kelola Data, dan Interoperabilitas Aplikasi) serta maturitas Satu Data Indonesia. |
| **Bappeda Provinsi & Kab/Kota** | Basis bukti spasial historis (peta panas kejadian berulang karhutla, banjir, dan kekeruhan per kecamatan/desa) untuk penajaman alokasi APBD (pembangunan sekat kanal, embung, penguatan tebing, dan prioritas sanitasi). | Kualitas perencanaan berbasis data (*evidence-based RKPD/RPJMD*) dan efektivitas serapan anggaran kebencanaan. |

---

## B. Arsitektur Sistem & Spesifikasi Teknis

### 1. Bentuk Produk & Alasan Pemilihan Platform
Produk dirancang sebagai **ekosistem 4-kanal ringan**:
1. **Offline-First Progressive Web App (PWA)** (berbasis web standar, dapat di-*install* ke *home screen* Android tanpa Play Store, ukuran bundle <300 KB).
2. **Interactive Geospatial Intelligence Dashboard** (peta vektor cepat untuk desktop OPD, jurnalis, akademisi, dan posko BPBD).
3. **Open REST & GeoJSON API** (dokumentasi OpenAPI/Swagger untuk integrasi Satu Data Jambi, kampus, dan aplikasi pihak ketiga).
4. **Low-Bandwidth Alert Bot (Telegram & Webhook WhatsApp/RSS)** agar warga desa dan MPA di wilayah sinyal lemah tetap menerima peringatan teks <2 KB tanpa harus membuka peta interaktif.

**Justifikasi Kontekstual Jambi:** Mengingat puluhan hingga ratusan desa di Kerinci, Merangin, Bungo, dan Tanjabbar masih mengalami *blank spot* atau hanya terjangkau 2G/3G, membangun aplikasi native Android/iOS berat (50–100 MB) yang *online-only* akan langsung gagal di lapangan. PWA *offline-first* dengan penyimpanan lokal **IndexedDB + Background Sync** dan peta vektor statis terkompresi (**PMTiles**) memungkinkan MPA menyimpan laporan foto terkompresi (<150 KB, WebP) beserta koordinat GPS satelit (yang bekerja tanpa internet!) di tengah lahan gambut, lalu otomatis tersinkronisasi saat perangkat masuk kembali ke area sinyal.

### 2. Arsitektur Sistem (*End-to-End Pipeline*)

```mermaid
flowchart TD
    subgraph Ingestion["1. Automated Open Data Ingestion (GitHub Actions / Cron Python)"]
        F["NASA FIRMS API\n(VIIRS 375m / MODIS)"]
        S2["Copernicus Sentinel-2 L2A\n(Planetary Computer / CDSE STAC)\nHitung: NDMI, dNBR, NDTI"]
        W["BMKG Open Data API &\nOpen-Meteo API\n(Hujan Hulu, Angin, Suhu)"]
        AD["Pluggable Adapters\n(Siap MoU: SIPALAGA,\nPADAMARAN BWS, PDAM)"]
    end

    subgraph Processing["2. Geospatial Processing & Risk Engine (Python FastAPI / Worker)"]
        ETL["Spatial Join (PostGIS):\nTitik vs Poligon Desa, KHG Gambut,\nSub-DAS Batanghari & Radius PDAM"]
        SCORE["Composite Risk Scorer:\n• Fire Risk (VIIRS + NDMI + Angin)\n• Flood Proxy (Hujan Hulu 24-72j)\n• Turbidity Anomaly (Delta NDTI)"]
    end

    subgraph Storage["3. Storage & Low-Cost Static Serving"]
        PG[("Supabase PostgreSQL +\nPostGIS (Free/Low-tier)")]
        R2[("Cloudflare R2 / Object Storage\n• PMTiles (Peta Vektor Jambi)\n• Snapshot GeoJSON & Foto WebP")]
    end

    subgraph Delivery["4. Multi-Channel Civic & GovTech Delivery"]
        PWA["Next.js Offline-First PWA\n(MapLibre GL JS + IndexedDB\n+ Background Sync)"]
        API["Open GeoJSON/REST API\n(Satu Data Jambi Ready)"]
        BOT["Alert Dispatcher\n(Telegram Bot / WA Webhook\nper Kecamatan/Desa)"]
    end

    F --> ETL
    S2 --> ETL
    W --> ETL
    AD -.->|"Opsional Pasca-MoU"| ETL
    ETL --> SCORE
    SCORE --> PG
    SCORE --> R2
    PG --> API
    R2 --> PWA
    API --> PWA
    PWA -->|"Laporan Offline MPA/Warga\n(Auto-strip EXIF)"| API
    SCORE --> BOT
```

### 3. Tech Stack Modern & Estimasi Biaya Infrastruktur (Tahap MVP)

| Lapisan | Pilihan Teknologi Open-Source | Alasan Teknis | Estimasi Biaya MVP/Bulan |
| :--- | :--- | :--- | :--- |
| **Frontend & PWA** | **Next.js (App Router) + TypeScript + Tailwind CSS + Serwist/Workbox + IndexedDB (Dexie.js)** | Performa tinggi, dukungan *offline caching* & *background sync* matang, mudah dikontribusikan developer Indonesia. | **Rp0** (Cloudflare Pages / Vercel Hobby) |
| **Mapping Engine** | **MapLibre GL JS + PMTiles (Protomaps)** | 100% open-source (bebas tagihan tak terduga Mapbox/Google Maps API); satu file PMTiles peta dasar Jambi (~80–150 MB) dilayani langsung via HTTP Range Request. | **Rp0** (Cloudflare R2 free tier 10 GB, zero egress fee) |
| **Backend API & Auth** | **FastAPI (Python 3.12) + Pydantic v2** (atau Supabase Edge/PostgREST untuk CRUD ringan) | Ekosistem Python tak tertandingi untuk geospasial (`shapely`, `rasterio`, `pystac-client`, `geopandas`) dan mudah dipelihara akademisi/peneliti. | **Rp0 – Rp85.000** (Fly.io / Railway / VPS lokal 2GB RAM) |
| **Database Spasial** | **PostgreSQL 16 + PostGIS** | Standar industri untuk query spasial (`ST_Intersects`, `ST_DWithin`, agregasi H3 grid & batas desa/KHG). | **Rp0** (Supabase Free Tier 500 MB) atau masuk VPS Rp85.000 |
| **Scheduled Satellite ETL** | **GitHub Actions (Cron 3-jam untuk FIRMS/Cuaca; Mingguan untuk Sentinel-2 STAC)** | Menghilangkan kebutuhan server 24/7 besar untuk *batch processing* citra satelit; transparan & *reproducible*. | **Rp0** (Repo publik GitHub mendapat kuota Actions gratis tidak terbatas untuk runner standar) |
| **Notifikasi & Domain** | **Telegram Bot API (Gratis) + Domain `.id`/`.org`** | Telegram API gratis total; WhatsApp dapat memakai jalur *channel*/webhook berbiaya rendah saat fase adopsi. | **~Rp20.000 – Rp80.000/bln** (amortisasi domain + cadangan VPS) |
| **TOTAL ESTIMASI MVP** | — | **Sangat aman di bawah batas Rp200.000/bulan** | **Rp0 – Rp165.000 / bulan** |

### 4. Audit Kejujuran Sumber Data (Terbuka vs. Tertutup/Butuh MoU)

| Tier Akses | Sumber Data | Parameter & Format | Status Riil & Strategi Arsitektur |
| :--- | :--- | :--- | :--- |
| **Tier 1: 100% Terbuka Hari Pertama (Tanpa MoU)** | **NASA FIRMS API** (`VIIRS SNPP/NOAA-20/21` 375m) | Koordinat titik panas, *brightness temp*, FRP (*Fire Radiative Power*), *confidence*, timestamp (CSV/JSON via *free* `MAP_KEY`). | **Langsung aktif Hari-1.** Ditarik tiap 1–3 jam untuk *bounding box* Jambi (`101.1°E–104.7°E`, `0.7°S–2.8°S`). |
| **Tier 1: 100% Terbuka Hari Pertama** | **Copernicus Sentinel-2 L2A** (via Microsoft Planetary Computer / CDSE STAC API) | Band B03 (Green), B04 (Red), B08 (NIR), B11/B12 (SWIR), SCL (*cloud mask*), resolusi 10–20m, revisi ~5 hari. | **Langsung aktif Hari-1.** Menghitung: (1) **NDMI** `=(B08-B11)/(B08+B11)` untuk indeks kekeringan gambut; (2) **dNBR** untuk bekas terbakar; (3) **NDTI** `=(B04-B03)/(B04+B03)` sepanjang poligon Sungai Batanghari/Merangin/Bungo/Tebo sebagai proksi objektif kekeruhan/sedimen PETI. |
| **Tier 1: 100% Terbuka Hari Pertama** | **BMKG Open Data (`data.bmkg.go.id`) & Open-Meteo API** | Prakiraan cuaca per kecamatan/kelurahan, curah hujan historis & prakiraan 72 jam di 11 kab/kota, arah & kecepatan angin. | **Langsung aktif Hari-1.** Open-Meteo menjadi *fallback* otomatis & sumber grid curah hujan hulu resolusi tinggi jika endpoint BMKG mengalami *downtime* atau perubahan skema. |
| **Tier 1: 100% Terbuka Hari Pertama** | **OpenStreetMap, Batas Administrasi BIG/BPS, & Layer Publik Gambut/KHG** | Poligon 11 kab/kota, kecamatan, desa, jaringan sungai Batanghari, jalan utama, dan indikasi sebaran gambut (GFW / KLHK WebGIS publik). | **Langsung aktif Hari-1.** Diindeks di PostGIS & dikompilasi ke PMTiles. |
| **Tier 2: Semi-Terbuka / Tanpa API Resmi Publik** | **PADAMARAN BWS Sumatera VI** (AWLR TMA Sungai), **SIPALAGA BRGM** (TMA Gambut), **SIPONGI+ KLHK** | Tinggi Muka Air (TMA) sungai *real-time*, TMA tanah gambut per sensor, luas karhutla resmi. | **Jujur secara teknis:** Dasbor web publiknya ada, namun **tidak menyediakan REST API publik yang stabil/terdokumentasi** tanpa permohonan PPID atau MoU. **Solusi MVP:** Jangan membangun ketergantungan rapuh pada *scraping*! Gunakan (a) model proksi hujan akumulasi hulu (Open-Meteo/BMKG) + (b) input foto papan duga (*staff-gauge*) *crowdsourcing* warga/MPA + (c) tulis *interface adapter* (`IngestionAdapter`) yang siap dihubungkan begitu MoU/PPID disetujui. |
| **Tier 3: Tertutup / Wajib MoU** | **Asap Digital Polda Jambi** (CCTV), **Data Lab Kualitas Air & Intake PDAM**, **Peta HGU/PBPH Resmi** | *Stream* CCTV termal, nilai NTU/Hg laboratorium harian, kepemilikan konsesi legal. | **Di luar cakupan akses publik MVP.** Platform secara tegas **tidak** mengklaim kepemilikan konsesi lahan terbakar atau kadar merkuri lab; fitur *private tenant layer* disediakan untuk OPD/PDAM bila mengadopsi di Tahap 2. |

### 5. Skema Database Spasial Inti (PostGIS) & Kontrak Open API (Siap PRD)

```sql
-- 1. Referensi Wilayah & Ekosistem (dimuat sekali, diperbarui berkala)
CREATE TABLE admin_villages (
  village_code VARCHAR(16) PRIMARY KEY, -- Kode BPS/Kemendagri
  regency_name VARCHAR(64) NOT NULL,    -- 9 Kab + 2 Kota Jambi
  district_name VARCHAR(64) NOT NULL,
  village_name VARCHAR(100) NOT NULL,
  is_peatland BOOLEAN DEFAULT FALSE,
  sub_watershed VARCHAR(64),            -- e.g., 'Batang Merangin', 'Batang Tebo', 'Batanghari Hilir'
  geom GEOMETRY(MultiPolygon, 4326) NOT NULL
);
CREATE INDEX idx_villages_geom ON admin_villages USING GIST (geom);

-- 2. Deteksi Titik Panas Satelit (NASA FIRMS)
CREATE TABLE satellite_hotspots (
  id BIGSERIAL PRIMARY KEY,
  source_sensor VARCHAR(24) NOT NULL,   -- 'VIIRS_SNPP', 'VIIRS_NOAA20'
  acq_datetime TIMESTAMPTZ NOT NULL,
  confidence VARCHAR(16),               -- 'low', 'nominal', 'high'
  frp DOUBLE PRECISION,                 -- Fire Radiative Power (MW)
  in_peatland BOOLEAN DEFAULT FALSE,
  village_code VARCHAR(16) REFERENCES admin_villages(village_code),
  verification_status VARCHAR(24) DEFAULT 'unverified', -- unverified | confirmed_fire | false_alarm | extinguished
  geom GEOMETRY(Point, 4326) NOT NULL,
  UNIQUE (source_sensor, acq_datetime, geom)
);

-- 3. Metrik Biofisik Sungai & Gambut Berkala (Sentinel-2 NDTI & NDMI)
CREATE TABLE river_turbidity_segments (
  id BIGSERIAL PRIMARY KEY,
  segment_code VARCHAR(32) NOT NULL,    -- Segmen 2 km sepanjang Sungai Batanghari & anak sungai
  sub_watershed VARCHAR(64) NOT NULL,
  scene_date DATE NOT NULL,
  cloud_cover_pct REAL,
  ndti_mean REAL,                       -- Normalized Difference Turbidity Index
  ndti_baseline_30d REAL,
  ndti_anomaly_zscore REAL,             -- > 2.0 memicu flag anomali kekeruhan
  geom GEOMETRY(LineString, 4326) NOT NULL
);

-- 4. Laporan Lapangan Offline-First (MPA / Warga / Relawan)
CREATE TABLE citizen_reports (
  id UUID PRIMARY KEY,                  -- Dibangkitkan di klien (offline idempotency!)
  client_created_at TIMESTAMPTZ NOT NULL,
  synced_at TIMESTAMPTZ DEFAULT NOW(),
  category VARCHAR(24) NOT NULL,        -- 'peat_fire', 'smoke', 'flood_level', 'river_turbidity', 'canal_block'
  severity SMALLINT CHECK (severity BETWEEN 1 AND 5),
  water_level_cm INTEGER,               -- Opsional untuk papan duga banjir/sekat kanal
  description TEXT,
  photo_r2_key TEXT,                    -- WebP terkompresi, EXIF wajib dihapus di klien & server
  reporter_tier VARCHAR(24) DEFAULT 'public', -- 'public' | 'verified_mpa' | 'opd_officer'
  h3_index_public VARCHAR(16) NOT NULL, -- Resolusi H3 ~1 km untuk tampilan publik (privasi pelapor)
  exact_geom GEOMETRY(Point, 4326) NOT NULL   -- Hanya diakses role verifikator terotorisasi
);
```

**Kontrak Endpoint Open API (v1 — Publik, Read-Only & Satu Data Ready):**
- `GET /api/v1/summary/jambi` — Ringkasan kondisi harian 11 kab/kota (jumlah *hotspot* 24j di gambut, sub-DAS siaga hujan hulu, segmen sungai dengan anomali NDTI, jumlah laporan terverifikasi).
- `GET /api/v1/hotspots.geojson?hours=24&peat_only=true&regency=Tanjung+Jabung+Timur` — Feed GeoJSON titik panas ter-*join* dengan nama desa & arah angin lokal.
- `GET /api/v1/watershed/turbidity.geojson?sub_watershed=Batang+Merangin&days=30` — Tren anomali kekeruhan satelit (NDTI) per segmen sungai.
- `GET /api/v1/watershed/flood-risk?regency=Kota+Jambi` — Indeks akumulasi hujan hulu 24/48/72 jam + catatan papan duga warga terbaru.
- `POST /api/v1/reports` — *Idempotent endpoint* penerima antrean sinkronisasi PWA *offline* (dengan validasi batas geografis Jambi, pembersihan EXIF, dan *rate-limiting*).
- `GET /api/v1/metadata/satudata` — Metadata dataset sesuai skema katalog Satu Data Indonesia (JSON-LD / DCAT).

### 6. Fitur MVP (Tahap 1: Minggu 1–12) vs. Fitur Skala Penuh (Tahap 2)

| Dimensi | Tahap 1 — MVP (Siap Rilis v1.0 dalam 12 Minggu) | Tahap 2 — Skala Penuh (Pasca-Adopsi & MoU OPD) |
| :--- | :--- | :--- |
| **Karhutla Gambut** | Peta *hotspot* VIIRS 375m near-real-time + *overlay* batas desa & gambut + vektor arah angin BMKG + indeks kekeringan gambut Sentinel-2 (NDMI) berkala + verifikasi lapangan MPA. | Integrasi telemetri SIPALAGA BRGM (*real-time* TMA gambut via MoU), model prediksi perambatan asap 24 jam, dan *dashboard* taktis logistik sekat kanal/sumur bor BPBD. |
| **Banjir DAS Batanghari** | Pemantau akumulasi curah hujan hulu (Kerinci, Bungo, Merangin, Sarolangun) berbasis Open-Meteo/BMKG + pencatatan foto papan duga manual warga/relawan di titik jembatan strategis. | Konektor resmi ke AWLR PADAMARAN BWS Sumatera VI + kalibrasi model hidrologi sederhana (*lag-time* hulu–hilir berbasis data historis TMA). |
| **Kekeruhan & PETI** | Pemantauan berkala indeks kekeruhan satelit Sentinel-2 (**NDTI**) dengan deteksi anomali (*z-score*) pada 4 sub-DAS kritis (Merangin, Sarolangun/Tembesi, Bungo, Tebo) + pelaporan kekeruhan warga. | Integrasi data *intake* harian PDAM (NTU & dosis koagulan) untuk peringatan dini operasional PDAM + *machine learning* klasifikasi pembukaan lahan tepi sungai berbasis Sentinel-1 SAR (tembus awan!). |
| **Notifikasi & Offline** | PWA *offline-first* (IndexedDB + peta vektor PMTiles Jambi) + Bot Telegram peringatan dini berlangganan per kecamatan/desa. | *Gateway* WhatsApp Business resmi OPD/BPBD, *SMS fallback* untuk desa *blank spot* total, serta integrasi *Single Sign-On* (SSO) / *bridge* ke SP4N-LAPOR! & Satu Data Jambi. |

---

## C. Strategi Publikasi GitHub & Ekosistem Open-Source

### 1. Struktur Direktori Repositori (Standar Industri & Ramah Kontributor)

```text
batanghari-watch/
├── .github/
│   ├── workflows/
│   │   ├── ci-test-lint.yml            # Unit test, PostGIS test, typecheck
│   │   ├── ingest-hotspots-weather.yml # Cron tiap 3 jam (NASA FIRMS + BMKG/Open-Meteo)
│   │   └── ingest-sentinel2-indices.yml# Cron mingguan (NDMI & NDTI via Planetary Computer)
│   └── ISSUE_TEMPLATE/                 # Bug report, data-source request, field-feedback
├── apps/
│   └── web/                            # Next.js Offline-First PWA + MapLibre GL JS
│       ├── public/sw.js                # Service Worker (Workbox/Serwist)
│       └── src/
│           ├── components/map/         # Layer switcher (Hotspot, NDTI, Flood, Wind)
│           ├── features/offline-queue/ # Dexie.js IndexedDB + EXIF stripper + sync
│           └── lib/api-client.ts
├── services/
│   └── api/                            # FastAPI + SQLAlchemy/GeoAlchemy2 + Alembic
│       ├── app/
│       │   ├── api/v1/                 # Endpoints GeoJSON, Reports, Satu Data metadata
│       │   ├── adapters/               # Pluggable connectors (firms, bmkg, stac, sipalaga_stub)
│       │   └── core/privacy.py         # EXIF stripping & H3 spatial fuzzing
│       └── tests/
├── pipelines/
│   └── geospatial/                     # Skrip Python independen (reproducible)
│       ├── compute_ndti_rivers.py      # Ekstraksi kekeruhan sungai Sentinel-2
│       ├── compute_ndmi_peat.py        # Ekstraksi kekeringan gambut KHG
│       └── build_jambi_pmtiles.sh      # Generator basemap vektor ringan Jambi
├── data/
│   └── seeds/                          # GeoJSON referensi ringan (segmen sungai, pusat kecamatan)
├── docs/
│   ├── adr/                            # Architecture Decision Records (mengapa PMTiles, Apache 2.0, dll.)
│   ├── DATA_PROVENANCE.md              # Audit sumber data terbuka vs keterbatasan/asumsi ilmiah
│   ├── POLICY_BRIEF_JAMBI.md           # Ringkasan 2 halaman non-teknis siap cetak untuk Kepala OPD
│   └── FIELD_TESTING_PROTOCOL.md       # Panduan uji lapangan di desa sinyal lemah
├── docker-compose.yml                  # 1-command local setup (PostGIS + API + Web)
├── LICENSE                             # Apache License 2.0 (kode)
├── DATA_LICENSE.md                     # CC BY 4.0 (data agregat & dokumentasi)
├── CONTRIBUTING.md
└── README.md                           # Bilingual (Indonesia & English) + Live Demo + Arsitektur
```

### 2. Rekomendasi Lisensi Open-Source
- **Kode Sumber: `Apache License 2.0`**
  - *Alasan Kebijakan & GovTech:* Berbeda dengan GPLv3 (*strong copyleft*) yang kerap ditolak oleh bagian hukum Pemda atau vendor integrasi SPBE karena kekhawatiran kewajiban membuka seluruh kode sistem internal OPD yang terintegrasi, **Apache 2.0** bersifat permisif, memungkinkan Pemprov/Pemkab Jambi melakukan *fork* atau *self-hosting* di pusat data pemerintah secara legal dan gratis, sekaligus menyertakan **klausul perlindungan paten eksplisit (*patent grant*)** dan kewajiban mencantumkan atribusi serta catatan perubahan (*NOTICE*).
- **Dataset Agregat Terbuka & Dokumentasi: `CC BY 4.0`** (dengan pengecualian data mentah pihak ketiga seperti OSM yang mengikuti ODbL dan citra Copernicus/NASA sesuai lisensi sumber masing-masing).

### 3. Strategi Validasi & Adopsi Lapangan (Anti-*Portfolio Graveyard*)
Banyak repositori *civic-tech* mati dalam 3 bulan karena pengembang menunggu birokrasi menyetujui proposal sebelum ada bukti kerja. Strategi adopsi `BatanghariWatch` membalik urutan tersebut (**"Show Working Value First, Formalize Later"**):
1. **Validasi Akar Rumput Terlebih Dahulu (*Grassroots-First*):** Gandeng 1–2 kelompok **MPA (Masyarakat Peduli Api)** di titik panas paling riil (misalnya Kecamatan Sungai Gelam di Muaro Jambi atau Berbak di Tanjabtim) dan komunitas peduli sungai/pemerhati lingkungan lokal (seperti jejaring KKI Warsi atau komunitas lokal DAS Batanghari) pada Minggu 9–10. Fokuskan validasi pada: *"Apakah peringatan bot dan form offline ini benar-benar mempercepat kerja mereka di HP murah?"*
2. **Jangkar Akademik untuk Keberlanjutan (*Academic Anchor*):** Undang dosen/mahasiswa **Universitas Jambi (UNJA)** (Fakultas Sains & Teknologi — Sistem Informasi/Teknik Lingkungan, serta Fakultas Kehutanan) dan UIN STS Jambi menjadi *co-maintainer* dan validator ilmiah kalibrasi NDTI/NDMI. Kampus memiliki insentif kuat (penelitian, pengabdian masyarakat, KKN tematik, skripsi) sehingga proyek tetap hidup meski pengembang awal sibuk.
3. **Pendekatan Birokrasi Berbasis KPI Mereka (*GovTech Alignment*):** Jangan datang ke Pemprov/Pemkab dengan narasi "mengkritik pemerintah", melainkan hadirkan **bukti demo langsung + Policy Brief 2 halaman** ke **Diskominfo Provinsi Jambi (tim Satu Data & SPBE)**, **BPBD**, dan **PDAM**. Tunjukkan bagaimana API terbuka `BatanghariWatch` dapat langsung dicantumkan sebagai sumber data interoperabel yang membantu menaikkan skor **Indeks SPBE** dan menghemat biaya operasional tanpa membebani APBD di tahap awal.
4. **Momentum Musiman & Media Lokal:** Rilis publik `v1.0.0` dan bagikan visualisasi peta anomali kekeruhan/karhutla bertepatan dengan transisi musim kemarau atau puncak musim hujan bersama media kredibel (misalnya *Jambi One*, *Antara Jambi*, dan *Mongabay Indonesia*) agar tercipta permintaan publik yang sehat.

---

## D. Analisis Risiko, Kritik Jujur (*Devil's Advocate*) & Mitigasi

Sebuah blueprint yang jujur harus menguji titik lemahnya sendiri sebelum satu baris kode pun ditulis:

| # | Titik Kegagalan Nyata di Lapangan | Mengapa Ini Berbahaya di Jambi? | Mitigasi Teknis | Mitigasi Non-Teknis / Kelembagaan |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **Resistensi Birokrasi, Ego Sektoral & "Sindrom Proyek APBD"** | OPD kadang enggan mengadopsi sistem *open-source* gratis dari luar karena tidak membuka ruang pengadaan baru, atau khawatir data kekeruhan/karhutla yang terlalu transparan mempermalukan kinerja daerah. | Sediakan fitur *white-label / self-hosted* (`docker-compose`) agar Diskominfo/BPBD dapat memasangnya di server resmi `*.jambiprov.go.id` dengan *branding* resmi mereka, serta tampilkan *status tindak lanjut* agar keberhasilan respons OPD ikut terlihat publik. | Framing narasi sebagai **"Akselerator Indeks SPBE & Satu Data"** (bukan aplikasi pemantau/penghukum OPD); mulai dari OPD yang punya beban biaya langsung (PDAM & BPBD) sebelum meminta integrasi penuh lintas-OPD. |
| **2** | ***Blank Spot* Internet & Literasi Digital Rendah di Pedalaman** | Desa gambut (Tanjabtim/Tanjabbar) dan hulu (Kerinci/Merangin/Bungo) memiliki area tanpa sinyal 4G; pengguna lapangan kerap memakai HP Android RAM 2–3 GB dengan kuota terbatas. | Arsitektur PWA *offline-first* (IndexedDB + *Background Sync*), kompresi foto WebP di sisi klien (<150 KB), basemap vektor statis **PMTiles** yang di-*cache* lokal, UI 3-ketuk berbasis ikon besar, dan peringatan teks via Telegram/WA (<2 KB). | Uji keterpakaian (*usability testing*) langsung pada perangkat Android lama di lokasi sinyal 2G/3G sebelum rilis v1.0; sediakan panduan poster 1 halaman bergambar bagi MPA/perangkat desa. |
| **3** | **Keamanan Pelapor & Retaliasi Aktor Ilegal (Pemodal PETI / Pembakar Lahan)** | Praktik PETI di Merangin/Sarolangun/Bungo dan pembukaan lahan bakar melibatkan jaringan pemodal ilegal; warga yang melapor secara terbuka rentan terintimidasi secara fisik maupun hukum (UU ITE). | **Privacy-by-Design:** Hapus otomatis seluruh metadata EXIF/perangkat di sisi klien sebelum unggah; tampilkan laporan publik hanya teragregasi pada **grid heksagonal H3 (~1 km)** tanpa nama pelapor; tidak memuat kolom tuduhan nama pelaku/perusahaan — fokus murni pada **indikator biofisik objektif (NDTI, titik panas, tinggi air)**. | Cantumkan *disclaimer* metodologis tegas pada UI bahwa anomali satelit adalah *indikator indikatif biofisik* (bukan vonis hukum) yang memerlukan verifikasi otoritas resmi (DLH/KLHK/Polri). |
| **4** | **Keterbatasan Satelit (*Cloud Cover* Tropis) & *False Positive*** | Jambi beriklim tropis basah dengan tutupan awan tinggi; citra optik Sentinel-2 bisa terhalang awan berminggu-minggu di musim hujan, sementara VIIRS bisa mendeteksi panas atap pabrik/cerobong sebagai *hotspot*. | Terapkan *cloud-masking* ketat menggunakan band SCL Sentinel-2 (tampilkan label eksplisit *"Data Tertutup Awan — Pembaruan Terakhir Tgl X"* alih-alih angka palsu!); saring *static thermal anomaly* (lokasi pabrik/kilang diketahui) dan berikan skor kepercayaan bertingkat (`Indikasi Satelit` vs `Terverifikasi Lapangan`). | Edukasi pengguna/media melalui `DATA_PROVENANCE.md` tentang margin kesalahan penginderaan jauh; di Tahap 2 tambahkan integrasi radar **Sentinel-1 SAR** (tembus awan) untuk deteksi genangan banjir & bukaan tepi sungai. |
| **5** | **Kelelahan *Crowdsourcing* & "Bus Factor = 1" (Proyek Mati Setelah Rilis)** | Pengembang independen bisa kehabisan waktu/biaya server setelah 6 bulan, sementara relawan berhenti melapor jika merasa laporannya tidak berguna. | Rancang arsitektur **static-first & serverless**: hasil pipeline GitHub Actions ditulis sebagai file JSON/GeoJSON statis di Cloudflare R2 sehingga peta baca-saja tetap hidup dengan **biaya Rp0** dan tahan lonjakan trafik saat bencana besar meski backend mati sementara! | Serah-kelola dan kolaborasi sejak awal dengan laboratorium/UKM kampus di **UNJA** serta komunitas tech lokal Jambi agar hak akses *maintainer* terdistribusi minimal 3 orang. |

---

## E. Roadmap Eksekusi 12 Minggu (Menuju Rilis v1.0 di GitHub)

Dirancang realistis untuk **1–3 pengembang** (estimasi komitmen 12–15 jam/minggu):

| Minggu | Fase | Fokus Teknis & Lapangan | Deliverable Konkret | Kriteria Lulus (*Definition of Done*) |
| :---: | :--- | :--- | :--- | :--- |
| **M1** | **Riset & Fondasi Data** | Akuisisi batas administrasi 11 kab/kota & desa Jambi (BIG/BPS), layer publik gambut/KHG, jaringan sungai DAS Batanghari; daftar *free* `MAP_KEY` NASA FIRMS; uji endpoint BMKG & Open-Meteo. | `docs/DATA_PROVENANCE.md`, skema SQL PostGIS, dan *seed dataset* batas wilayah Jambi. | Query PostGIS `ST_Intersects` berhasil memetakan koordinat sampel ke nama desa, kecamatan, status gambut, dan sub-DAS dalam <50 ms. |
| **M2** | **Desain Sistem & Repo Setup** | Inisialisasi monorepo GitHub (Lisensi Apache 2.0 + CC BY 4.0), `docker-compose.yml` (PostGIS + FastAPI + Next.js), ADR (*Architecture Decision Records*), dan pembuatan basemap vektor ringan **PMTiles** Provinsi Jambi. | Repo GitHub siap kolaborasi + file `jambi.pmtiles` di Cloudflare R2 + CI *pipeline* dasar hijau. | `docker compose up` langsung menjalankan lingkungan lokal penuh; peta dasar Jambi termuat <1,5 detik pada simulasi jaringan *Slow 3G*. |
| **M3** | **Pipeline Ingestion #1 (Api & Cuaca)** | Bangun skrip Python penarik NASA FIRMS VIIRS 375m + curah hujan hulu/arah angin (BMKG + Open-Meteo), *spatial join* ke desa/KHG, dan otomasi GitHub Actions tiap 3 jam. | `.github/workflows/ingest-hotspots-weather.yml` + output GeoJSON otomatis di PostGIS & R2. | 72 jam berjalan otomatis tanpa gagal; titik panas historis Jambi terpetakan akurat beserta nama desa dan vektor angin. |
| **M4** | **Pipeline Ingestion #2 (Sentinel-2 NDTI & NDMI)** | Bangun pipeline STAC (`pystac-client` + `rasterio`) ke Microsoft Planetary Computer untuk menghitung **NDTI** pada segmen 2 km Sungai Batanghari/Merangin/Bungo/Tebo dan **NDMI** pada poligon KHG gambut, lengkap dengan *cloud masking* (SCL). | `pipelines/geospatial/compute_ndti_rivers.py` & `compute_ndmi_peat.py` + cron mingguan. | Terbukti menghasilkan skor NDTI dan *z-score* anomali pada citra bebas awan tanpa *memory overflow* di runner GitHub Actions (7 GB RAM). |
| **M5** | **Backend Open API & Privasi** | Implementasi FastAPI (`/api/v1/summary/jambi`, `/hotspots.geojson`, `/watershed/turbidity.geojson`, `/watershed/flood-risk`, `/reports`, `/metadata/satudata`), pembersih EXIF otomatis, dan konversi koordinat publik ke grid **H3**. | API terdokumentasi di `/docs` (OpenAPI/Swagger) + unit & integration test (Pytest). | Seluruh endpoint lulus uji otomatis; uji penetrasi dasar memastikan foto unggahan tidak lagi menyimpan EXIF GPS/model HP dan koordinat publik ter-fuzzing H3. |
| **M6** | **Frontend Dashboard Geospasial** | Bangun antarmuka peta interaktif MapLibre GL JS (Next.js) dengan *layer switcher* (Karhutla Gambut, Banjir Hulu–Hilir, Kekeruhan NDTI), filter 11 kab/kota, grafik tren 30 hari, dan indikator *freshness*/tutupan awan. | Preview live dashboard di Cloudflare Pages/Vercel. | Skor Lighthouse Performance ≥85 & Accessibility ≥90 pada profil mobile; seluruh 11 kab/kota Jambi dapat difilter mulus. |
| **M7** | **Modul PWA Offline-First** | Implementasi Service Worker (Serwist/Workbox), caching *offline* aset & peta wilayah terpilih, form pelaporan 3-ketuk (kompresi foto WebP klien + penyimpanan **IndexedDB** + *auto-sync* saat daring kembali). | Modul `apps/web/src/features/offline-queue/` berfungsi penuh dalam *Airplane Mode*. | Laporan foto + GPS yang dibuat dalam kondisi 100% *offline* berhasil tersinkronisasi otomatis tanpa duplikasi (*idempotent UUID*) saat internet menyala. |
| **M8** | **Alert Bot & Moderasi** | Bangun Bot Telegram peringatan dini berbasis langganan kecamatan/desa (peringatan *hotspot* radius 5 km di gambut + peringatan hujan ekstrem hulu) serta panel verifikasi sederhana bagi *verified MPA/admin*. | Bot Telegram aktif + alur status `unverified` → `confirmed_fire` / `false_alarm`. | Pesan peringatan terkirim <5 menit setelah siklus ingest mendeteksi pemicu, dengan ukuran payload teks ringan. |
| **M9** | **Uji Lapangan (*Field Testing*) Jambi** | Uji langsung bersama sampel **15–20 pengguna nyata** di 2 koridor kontras: (a) perwakilan MPA/warga wilayah gambut (Muaro Jambi/Tanjabtim) dan (b) warga bantaran sungai/mahasiswa lokal (Kota Jambi/Merangin) memakai HP Android harian mereka. | Laporan temuan uji lapangan (`docs/FIELD_TEST_REPORT.md`) berisi *bug*, friksi UX, dan metrik keterpakaian. | ≥80% partisipan berhasil mengirim 1 laporan *offline* dan membaca status desa mereka tanpa dibantu tim pengembang. |
| **M10** | **Hardening, Kalibrasi & Perbaikan UX** | Perbaikan seluruh *bug* kritis hasil uji lapangan, penyesuaian bahasa antarmuka (istilah lokal Jambi yang lugas), kalibrasi ambang batas *z-score* NDTI & hujan hulu, serta *load testing* simulasi lonjakan trafik bencana. | Rilis kandidat `v0.9.0-rc1` + hasil uji beban (*load test*). | Sistem tahan 500 pengguna bersamaan membaca peta statis R2 dengan latensi p95 <500 ms dan biaya Rp0 tambahan. |
| **M11** | **Dokumentasi, Policy Brief & Demo** | Lengkapi `README.md` (dwibahasa ID/EN), panduan instalasi mandiri OPD (`SELF_HOSTING.md`), video demo 3 menit, dan **Policy Brief 2 halaman** siap cetak untuk BPBD, Diskominfo, DLH, PDAM, dan UNJA. | Paket dokumentasi lengkap + `docs/POLICY_BRIEF_JAMBI.md`. | Developer baru dari luar tim dapat menjalankan seluruh stack lokal dalam <15 menit hanya mengikuti `README.md`. |
| **M12** | **Rilis Publik v1.0 & Sosialisasi** | Publikasi resmi tag `v1.0.0` di GitHub, peluncuran publik bersama komunitas tech/akademisi UNJA, pengiriman *Policy Brief* + demo interaktif ke Diskominfo/BPBD/PDAM Provinsi Jambi, serta pembukaan *roadmap* Tahap 2 (*good first issues*). | Rilis GitHub `v1.0.0` + minimal 2 sesi pemaparan (komunitas/kampus & instansi daerah). | Repositori aktif dengan dokumentasi kontribusi terbuka, pipeline otomatis berjalan stabil, dan terbukanya jalur validasi lanjutan menuju MoU data Tahap 2. |

---

## Daftar Pustaka & Provenansi Bukti (APA 7.0)

*Catatan Provenansi:* Daftar referensi di bawah ini hanya memuat sumber nyata yang diverifikasi selama penelusuran bukti (2024–2026) dan dikelompokkan berdasarkan otoritas sumber (*Evidence Hierarchy*).

### Sumber Resmi Pemerintah, Statistik & Badan Ilmiah (Tier Bukti Tinggi)
- Badan Meteorologi, Klimatologi, dan Geofisika (BMKG). (2025). *Portal Data Terbuka BMKG (Open Data & Layanan Cuaca/Iklim)*. https://data.bmkg.go.id
- Badan Pusat Statistik (BPS) Kabupaten Kerinci. (2026). *Produk Domestik Regional Bruto Kabupaten Kerinci Menurut Lapangan Usaha 2025*. BPS Kabupaten Kerinci.
- Badan Pusat Statistik (BPS) Provinsi Jambi. (2025). *Pertumbuhan Ekonomi Provinsi Jambi Tahun 2024 dan Tahun 2025 (PDRB ADHB & Per Kapita)*. https://jambi.bps.go.id
- Badan Pusat Statistik (BPS) Provinsi Jambi. (2026). *Berita Resmi Statistik: Perkembangan Pariwisata (Perjalanan Wisatawan Nusantara 2024–2025) dan Pertumbuhan Ekonomi Triwulan III 2026 Provinsi Jambi*. https://jambi.bps.go.id
- Balai Wilayah Sungai (BWS) Sumatera VI, Direktorat Jenderal Sumber Daya Air, Kementerian Pekerjaan Umum. (2025). *Sistem Informasi Hidrologi, Pemantauan TMA DAS Batanghari, dan Layanan PADAMARAN*. https://sda.pu.go.id / https://bwssumvi.com
- Dinas Komunikasi dan Informatika (Diskominfo) Pemerintah Kota Jambi. (2025). *Capaian Evaluasi Indeks SPBE Pemerintah Kota Jambi (4,27–4,32 / Predikat Memuaskan) dan Integrasi Layanan Aplikasi JAGA*. https://jambikota.go.id
- Dinas Komunikasi dan Informatika (Diskominfo) Provinsi Jambi. (2025). *Portal Satu Data Provinsi Jambi dan Strategi Penanganan Blank Spot Desa di Provinsi Jambi*. https://data.jambiprov.go.id & https://jambiprov.go.id
- Kementerian Kehutanan Republik Indonesia (sebelumnya KLHK). (2025). *SiPongi+: Sistem Pemantauan Kebakaran Hutan dan Lahan Nasional*. https://sipongi.menlhk.go.id
- Kementerian Pendayagunaan Aparatur Negara dan Reformasi Birokrasi (KemenPANRB). (2025). *Hasil Evaluasi Sistem Pemerintahan Berbasis Elektronik (SPBE) Instansi Pusat dan Pemerintah Daerah*. https://menpan.go.id
- Kementerian Pekerjaan Umum (PU) & PT Hutama Karya. (2026). *Progres Konstruksi dan Pengoperasian Jalan Tol Trans Sumatera Ruas Betung–Tempino–Jambi (Seksi Bayung Lencir–Tempino–Simpang Ness) serta Kemantapan Jalan Nasional Provinsi Jambi*. https://pu.go.id
- NASA Earthdata. (2025). *Fire Information for Resource Management System (FIRMS): VIIRS 375m Active Fire Data & Open API Documentation*. National Aeronautics and Space Administration. https://firms.modaps.eosdis.nasa.gov
- UNESCO Global Geoparks. (2023). *Merangin Jambi UNESCO Global Geopark (Indonesia)*. United Nations Educational, Scientific and Cultural Organization.

### Sumber Akademik, Kebijakan Sektoral & Jurnalisme Investigasi (Tier Bukti Pendukung & Lapangan)
- Badan Restorasi Gambut dan Mangrove (BRGM). (2024–2025). *Sistem Pemantauan Air Lahan Gambut (SIPALAGA) dan Restorasi Kesatuan Hidrologis Gambut (KHG) Provinsi Jambi*.
- Dinas Perkebunan Provinsi Jambi & Analisis Industri Kelapa Sawit (GAPKI / InfoSawit / Elaeis). (2024–2025). *Statistik Luas Perkebunan Kelapa Sawit Rakyat Jambi (±655.592 ha), Penetapan Harga TBS Mitra, dan Percepatan e-STDB Menghadapi EU Deforestation Regulation (EUDR)*.
- Kepolisian Daerah (Polda) Jambi. (2024–2025). *Implementasi Aplikasi Asap Digital untuk Deteksi Dini Karhutla Lahan Gambut Provinsi Jambi*. https://polri.go.id
- Mongabay Indonesia & Antara News Jambi. (2024–2026). *Liputan Dampak Penambangan Emas Tanpa Izin (PETI) terhadap Kekeruhan/Merkuri DAS Batanghari & PDAM, serta Dinamika Angkutan dan Pembangunan Jalan Khusus Batu Bara Provinsi Jambi*.

---

## Pernyataan Pengungkapan Penggunaan AI (*AI Disclosure Statement*)

Sesuai prinsip integritas riset (*Academic Research Skills / ARS*), dokumen ini disusun dengan bantuan asisten AI (*Antigravity*) untuk penelusuran sumber terbuka terkini, sintesis lintas-disiplin, perancangan arsitektur sistem, dan penyusunan blueprint teknis. Seluruh angka empiris makro (PDRB, luas sawit rakyat, kunjungan wisatawan, skor SPBE Kota Jambi, progres Tol Betejam) bersumber dari penelusuran dokumen/rilis publik 2024–2026; keterbatasan akses data (seperti tidak tersedianya API publik resmi AWLR BWS Sumatera VI atau SIPALAGA tanpa MoU/PPID) telah diungkapkan secara eksplisit. Sebelum implementasi produksi atau publikasi kebijakan resmi, pengembang dan pemangku kepentingan dianjurkan memverifikasi ulang kode wilayah BPS terbaru, ambang batas baku mutu air setempat, serta menguji akurasi model di lapangan.
