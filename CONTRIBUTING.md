# Panduan Kontribusi — BatanghariWatch

Terima kasih telah membantu membangun infrastruktur data ekologis terbuka untuk Provinsi Jambi!

## Cara Berkontribusi
1. **Pengembang Perangkat Lunak:** Ambil isu berlabel `good first issue`, pastikan `pytest` (backend) dan `npm run build` (frontend) lulus sebelum membuka Pull Request.
2. **Peneliti / Mahasiswa GIS (UNJA, UIN STS, dll.):** Bantu validasi kalibrasi indeks **NDTI** dan **NDMI**, pembaruan poligon batas desa/KHG, atau dokumentasi `docs/DATA_PROVENANCE.md`.
3. **Relawan / MPA / Warga Jambi:** Laporkan masalah keterpakaian (*usability*) di HP Android RAM rendah atau sinyal 2G/3G melalui GitHub Issues.

## Prinsip Wajib Kontributor
- **No PII / Privacy-by-Design:** Jangan pernah menyimpan data identitas pribadi pelapor atau koordinat presisi publik tanpa *spatial fuzzing*.
- **No Unverified Accusations:** Jangan menambahkan label tuduhan nama perusahaan atau pelaku ilegal pada data satelit.
- **Honest Data Gaps:** Jika data sumber tidak tersedia atau tertutup awan, tampilkan status eksplisit (jangan mengarang angka interpolasi).
