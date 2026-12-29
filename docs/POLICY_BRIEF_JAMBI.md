# Policy Brief: BatanghariWatch — Infrastruktur Data Terbuka Multi-Bahaya untuk Efisiensi Anggaran, Perlindungan Air Baku, dan Akselerasi Indeks SPBE Provinsi Jambi

**Ditujukan kepada:** Diskominfo Provinsi Jambi, BPBD Provinsi Jambi, DLH Provinsi Jambi, Bappeda Provinsi Jambi, Direksi PDAM se-Provinsi Jambi, dan Mitra Akademik (Universitas Jambi / UIN STS Jambi)  
**Status Proyek:** Open-Source Civic-Tech (Lisensi Apache 2.0 — Bebas Biaya Lisensi & Bebas *Vendor Lock-In*)

---

## 1. Masalah Kebijakan yang Dipecahkan
Provinsi Jambi menanggung beban fiskal dan sosial tahunan dari tiga bencana yang berada pada satu jaringan hidrologis yang sama:
1. **Karhutla lahan gambut dalam (200–300 cm)** di Tanjung Jabung Timur, Muaro Jambi, Tanjung Jabung Barat, dan Batanghari yang memicu biaya operasi darurat (*water bombing*) tinggi dan krisis kabut asap.
2. **Banjir luapan musiman DAS Batanghari** dari curah hujan ekstrem koridor hulu (Kerinci, Bungo, Merangin, Sarolangun) menuju koridor tengah dan hilir.
3. **Lonjakan kekeruhan air baku (TSS/NTU) akibat PETI** di sub-DAS hulu yang membengkakkan biaya bahan kimia koagulan PDAM dan mengancam kesehatan pelanggan air bersih.

Sistem pemantauan saat ini (SIPONGI+, SIPALAGA, PADAMARAN BWS, Asap Digital) berjalan terpisah-pisah (*siloed*), sulit diakses di desa dengan sinyal 2G/3G, dan belum menyediakan API terbuka terpadu bagi portal **Satu Data Jambi**.

---

## 2. Solusi: BatanghariWatch
**BatanghariWatch** adalah platform geospasial *open-source* yang memadukan data satelit terbuka (NASA FIRMS VIIRS 375m, Copernicus Sentinel-2 NDTI/NDMI), cuaca (BMKG/Open-Meteo), dan pelaporan *offline-first* Masyarakat Peduli Api (MPA)/warga ke dalam:
- **Dasbor Peta Terpadu 11 Kabupaten/Kota** untuk posko dan perencanaan.
- **PWA *Offline-First*** yang tetap berfungsi di wilayah *blank spot* internet.
- **Open GeoJSON/REST API** yang mematuhi standar katalog **Satu Data Indonesia**.

---

## 3. Manfaat Terukur bagi OPD Provinsi & Kabupaten/Kota Jambi

| OPD / BUMD | Manfaat Operasional & Fiskal Langsung | Dampak pada Indikator Kinerja |
| :--- | :--- | :--- |
| **Diskominfo** | Mendapat modul geospasial *open-source* siap *self-host* di infrastruktur Pemda dengan **biaya lisensi Rp0** dan standar interoperabilitas OpenAPI/GeoJSON. | Mendongkrak domain Layanan Publik & Tata Kelola Data pada **Indeks SPBE** serta pengayaan **Satu Data Jambi**. |
| **BPBD & Satgas Karhutla** | Mempercepat pemilahan (*triage*) *hotspot* satelit melalui verifikasi foto *geotagged* MPA sebelum api masuk ke lapisan gambut bawah permukaan. | Menurunkan *initial attack time*, menekan biaya darurat, dan meningkatkan Indeks Ketahanan Daerah (IKD). |
| **DLH & PDAM** | Deteksi berkala segmen sungai dengan lonjakan kekeruhan (Sentinel-2 NDTI) memberikan peringatan dini perubahan air baku dan memfokuskan patroli pengawasan. | Efisiensi biaya bahan kimia penjernih PDAM dan ketepatan sasaran pengawasan kualitas air DAS. |
| **Bappeda** | Menyediakan rekaman spasial historis kejadian berulang per kecamatan/desa untuk prioritas belanja APBD (sekat kanal, embung, perkuatan tebing). | Penguatan perencanaan pembangunan berbasis bukti (*evidence-based RKPD*). |

---

## 4. Opsi Kolaborasi Tanpa Beban APBD Awal
1. **Tahap Uji Coba (0 Rupiah APBD):** Penautan feed Open API `BatanghariWatch` ke portal Satu Data Jambi dan uji coba lapangan bersama 1–2 kelompok MPA (Muaro Jambi / Tanjabtim) + peneliti Universitas Jambi.
2. **Tahap Integrasi Resmi (MoU Data):** Mengaktifkan *pluggable adapter* untuk menerima feed TMA resmi (BWS Sumatera VI / SIPALAGA) atau *private layer* intake PDAM, serta opsi *self-hosting* mandiri di server `*.jambiprov.go.id` di bawah lisensi Apache 2.0.
