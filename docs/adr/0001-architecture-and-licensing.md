# ADR-0001: Arsitektur Offline-First, Dual-Mode Storage, dan Lisensi Apache 2.0

**Tanggal:** 2026-12-29  
**Status:** Accepted

## Konteks
BatanghariWatch dikembangkan oleh *solo developer* dengan target biaya infrastruktur MVP ≤ Rp200.000/bulan, namun harus beroperasi andal untuk kondisi nyata Provinsi Jambi: (1) masih adanya desa *blank spot* / 2G–3G di Kerinci, Merangin, Bungo, dan pesisir gambut timur; (2) lonjakan trafik mendadak saat krisis asap atau banjir besar; (3) kebutuhan adopsi bebas hambatan hukum oleh instansi pemerintah daerah (Pemprov/Pemkab Jambi).

## Keputusan
1. **PWA Offline-First + MapLibre GL JS (bukan Native App berat & bukan Google Maps berbayar):**
   - Menghindari biaya API peta berbayar yang bisa meledak saat krisis bencana.
   - IndexedDB + antrean *idempotent UUIDv4* memungkinkan pelaporan di area tanpa sinyal.
2. **Dual-Mode Persistence (PostgreSQL+PostGIS untuk Produksi/Docker + SQLite/JSON Fallback untuk Dev Lokal Tanpa Docker):**
   - Skema produksi (`db/init/001_schema.sql`) memanfaatkan indeks spasial `GIST` PostGIS.
   - Saat `DATABASE_URL` tidak mengarah ke PostgreSQL, backend FastAPI otomatis memakai `sqlite3` lokal yang terisi *seed dataset* 11 kabupaten/kota Jambi sehingga *developer* dapat menjalankan seluruh *stack* dan *automated test* dalam hitungan detik tanpa Docker Desktop.
3. **Privacy-by-Design pada Laporan Warga:**
   - EXIF dihapus di klien dan diulang di server (Pillow/stripping).
   - Endpoint publik hanya mengekspos koordinat *fuzzed* beresolusi grid ~1 km (menghindari potensi retaliasi terhadap pelapor di area rawan PETI/pembakaran lahan).
4. **Lisensi Apache License 2.0 (Kode) + CC BY 4.0 (Data Agregat):**
   - Memungkinkan *self-hosting* dan integrasi SPBE Pemda tanpa kekhawatiran *copyleft contagion* GPL, sambil tetap melindungi kontributor lewat klausul paten eksplisit.

## Konsekuensi
- Kompleksitas kecil pada abstraksi repositori backend (`PostgresRepository` vs `SqliteRepository`), namun terbayar lunas oleh kecepatan pengembangan, kemudahan *onboarding* kontributor kampus, dan keandalan CI/CD.
