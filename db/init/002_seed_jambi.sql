-- Seed Referensi 9 Kabupaten & 2 Kota Provinsi Jambi (Kode BPS/Kemendagri)
INSERT INTO admin_regencies (regency_code, regency_name, corridor, primary_sub_watershed, has_peatland_khg, center_lat, center_lon, geom)
VALUES
  ('1501', 'Kabupaten Kerinci', 'Pegunungan Barat', 'Hulu Batang Merangin / Danau Kerinci', FALSE, -1.9850, 101.4300, ST_SetSRID(ST_MakePoint(101.4300, -1.9850), 4326)),
  ('1502', 'Kabupaten Merangin', 'Tengah & DAS', 'Sub-DAS Batang Merangin', FALSE, -2.0670, 102.2720, ST_SetSRID(ST_MakePoint(102.2720, -2.0670), 4326)),
  ('1503', 'Kabupaten Sarolangun', 'Tengah & DAS', 'Sub-DAS Batang Tembesi', FALSE, -2.3040, 102.7120, ST_SetSRID(ST_MakePoint(102.7120, -2.3040), 4326)),
  ('1504', 'Kabupaten Batanghari', 'Tengah & DAS', 'DAS Batanghari Tengah', TRUE, -1.7160, 103.2720, ST_SetSRID(ST_MakePoint(103.2720, -1.7160), 4326)),
  ('1505', 'Kabupaten Muaro Jambi', 'Tengah & DAS', 'DAS Batanghari Hilir & KHG Sungai Gelam', TRUE, -1.5530, 103.8220, ST_SetSRID(ST_MakePoint(103.8220, -1.5530), 4326)),
  ('1506', 'Kabupaten Tanjung Jabung Timur', 'Pesisir & Gambut Timur', 'KHG Gambut Berbak-Sadu & Hilir Batanghari', TRUE, -1.1320, 103.8600, ST_SetSRID(ST_MakePoint(103.8600, -1.1320), 4326)),
  ('1507', 'Kabupaten Tanjung Jabung Barat', 'Pesisir & Gambut Timur', 'Sub-DAS Pengabuan & KHG Gambut Barat', TRUE, -1.0950, 103.4350, ST_SetSRID(ST_MakePoint(103.4350, -1.0950), 4326)),
  ('1508', 'Kabupaten Tebo', 'Tengah & DAS', 'Sub-DAS Batang Tebo', FALSE, -1.4660, 102.4410, ST_SetSRID(ST_MakePoint(102.4410, -1.4660), 4326)),
  ('1509', 'Kabupaten Bungo', 'Tengah & DAS', 'Sub-DAS Batang Bungo', FALSE, -1.4950, 102.1170, ST_SetSRID(ST_MakePoint(102.1170, -1.4950), 4326)),
  ('1571', 'Kota Jambi', 'Tengah & DAS', 'DAS Batanghari Hilir Perkotaan', FALSE, -1.6101, 103.6131, ST_SetSRID(ST_MakePoint(103.6131, -1.6101), 4326)),
  ('1572', 'Kota Sungai Penuh', 'Pegunungan Barat', 'Hulu Danau Kerinci / Batang Merao', FALSE, -2.0630, 101.3960, ST_SetSRID(ST_MakePoint(101.3960, -2.0630), 4326))
ON CONFLICT (regency_code) DO NOTHING;
