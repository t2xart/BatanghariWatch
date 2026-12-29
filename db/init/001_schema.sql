-- BatanghariWatch Production Spatial Schema (PostgreSQL 16 + PostGIS 3.4)
CREATE EXTENSION IF NOT EXISTS postgis;

-- 1. Wilayah Administrasi (11 Kabupaten/Kota & Desa Prioritas Provinsi Jambi)
CREATE TABLE IF NOT EXISTS admin_regencies (
    regency_code VARCHAR(10) PRIMARY KEY, -- Kode Kemendagri/BPS (1501..1572)
    regency_name VARCHAR(64) NOT NULL,
    corridor VARCHAR(32) NOT NULL,        -- 'Pegunungan Barat' | 'Tengah & DAS' | 'Pesisir & Gambut Timur'
    primary_sub_watershed VARCHAR(64) NOT NULL,
    has_peatland_khg BOOLEAN DEFAULT FALSE,
    center_lat DOUBLE PRECISION NOT NULL,
    center_lon DOUBLE PRECISION NOT NULL,
    geom GEOMETRY(Point, 4326) NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_admin_regencies_geom ON admin_regencies USING GIST (geom);

-- 2. Deteksi Titik Panas Satelit (NASA FIRMS VIIRS 375m / MODIS)
CREATE TABLE IF NOT EXISTS satellite_hotspots (
    id BIGSERIAL PRIMARY KEY,
    external_id VARCHAR(64) UNIQUE NOT NULL,
    source_sensor VARCHAR(32) NOT NULL,   -- 'VIIRS_SNPP_NRT', 'VIIRS_NOAA20_NRT'
    acq_datetime TIMESTAMPTZ NOT NULL,
    confidence VARCHAR(16) NOT NULL,      -- 'low' | 'nominal' | 'high'
    frp DOUBLE PRECISION NOT NULL,        -- Fire Radiative Power (MW)
    in_peatland BOOLEAN DEFAULT FALSE,
    regency_code VARCHAR(10) REFERENCES admin_regencies(regency_code),
    district_name VARCHAR(64),
    village_name VARCHAR(100),
    wind_direction_deg REAL,
    wind_speed_kmh REAL,
    verification_status VARCHAR(24) DEFAULT 'unverified', -- unverified | confirmed_fire | false_alarm | extinguished
    geom GEOMETRY(Point, 4326) NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_hotspots_geom ON satellite_hotspots USING GIST (geom);
CREATE INDEX IF NOT EXISTS idx_hotspots_acq ON satellite_hotspots (acq_datetime DESC);

-- 3. Segmen Kekeruhan Sungai (Copernicus Sentinel-2 NDTI)
CREATE TABLE IF NOT EXISTS river_turbidity_segments (
    id BIGSERIAL PRIMARY KEY,
    segment_code VARCHAR(32) UNIQUE NOT NULL,
    river_name VARCHAR(64) NOT NULL,
    sub_watershed VARCHAR(64) NOT NULL,
    regency_code VARCHAR(10) REFERENCES admin_regencies(regency_code),
    scene_date DATE NOT NULL,
    cloud_cover_pct REAL NOT NULL,
    status VARCHAR(24) NOT NULL,          -- 'normal' | 'elevated' | 'anomaly_high' | 'cloud_obscured'
    ndti_mean REAL,
    ndti_baseline_30d REAL,
    ndti_anomaly_zscore REAL,
    geom GEOMETRY(LineString, 4326) NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_turbidity_geom ON river_turbidity_segments USING GIST (geom);

-- 4. Ringkasan Risiko Banjir Hulu-Hilir (Akumulasi Hujan Open-Meteo/BMKG + Papan Duga)
CREATE TABLE IF NOT EXISTS watershed_flood_status (
    sub_watershed VARCHAR(64) PRIMARY KEY,
    regency_code VARCHAR(10) REFERENCES admin_regencies(regency_code),
    rain_24h_mm REAL NOT NULL,
    rain_72h_mm REAL NOT NULL,
    risk_level VARCHAR(16) NOT NULL,      -- 'normal' | 'waspada' | 'siaga' | 'awas'
    latest_staff_gauge_cm INTEGER,
    data_source VARCHAR(64) NOT NULL,
    observed_at TIMESTAMPTZ NOT NULL
);

-- 5. Laporan Lapangan Offline-First (MPA / Warga / Relawan) dengan Privacy-by-Design
CREATE TABLE IF NOT EXISTS citizen_reports (
    id UUID PRIMARY KEY,                  -- UUIDv4 dari klien (idempotency offline sync)
    client_created_at TIMESTAMPTZ NOT NULL,
    synced_at TIMESTAMPTZ DEFAULT NOW(),
    category VARCHAR(32) NOT NULL,        -- 'peat_fire' | 'smoke' | 'flood_level' | 'river_turbidity' | 'canal_block'
    severity SMALLINT NOT NULL CHECK (severity BETWEEN 1 AND 5),
    regency_code VARCHAR(10) REFERENCES admin_regencies(regency_code),
    water_level_cm INTEGER,
    description TEXT NOT NULL,
    photo_storage_key TEXT,               -- EXIF wajib sudah dihapus
    exif_stripped BOOLEAN NOT NULL DEFAULT TRUE,
    reporter_tier VARCHAR(24) DEFAULT 'public', -- 'public' | 'verified_mpa' | 'opd_officer'
    verification_status VARCHAR(24) DEFAULT 'pending',
    public_grid_id VARCHAR(24) NOT NULL,  -- Grid ~1 km untuk privasi publik
    public_lat DOUBLE PRECISION NOT NULL,
    public_lon DOUBLE PRECISION NOT NULL,
    exact_geom GEOMETRY(Point, 4326) NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_reports_geom ON citizen_reports USING GIST (exact_geom);
CREATE INDEX IF NOT EXISTS idx_reports_synced ON citizen_reports (synced_at DESC);
