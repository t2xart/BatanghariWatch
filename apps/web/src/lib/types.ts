export type ReportCategory =
  | "peat_fire"
  | "smoke"
  | "flood_level"
  | "river_turbidity"
  | "canal_block";

export type RiskLevel = "normal" | "waspada" | "siaga" | "awas";

export type IspuCategory =
  | "Baik"
  | "Sedang"
  | "Tidak Sehat"
  | "Sangat Tidak Sehat"
  | "Berbahaya";

export interface Regency {
  regency_code: string;
  regency_name: string;
  corridor: string;
  primary_sub_watershed: string;
  has_peatland_khg: boolean;
  center_lat: number;
  center_lon: number;
}

export interface DailyForecastItem {
  date: string;
  weather_code: number;
  weather_label: string;
  temp_max_c: number | null;
  temp_min_c: number | null;
  precipitation_mm: number;
  precipitation_prob_pct: number | null;
}

export interface RegencyEnvironment {
  regency_code: string;
  regency_name: string;
  corridor: string;
  primary_sub_watershed: string;
  has_peatland_khg: boolean;
  center_lat: number;
  center_lon: number;
  temperature_c: number | null;
  apparent_temperature_c: number | null;
  humidity_pct: number | null;
  precipitation_now_mm: number;
  wind_speed_kmh: number;
  wind_direction_deg: number;
  weather_code: number;
  weather_label: string;
  rain_24h_mm: number;
  rain_72h_mm: number;
  flood_risk_level: RiskLevel;
  forecast_days: DailyForecastItem[];
  pm2_5: number | null;
  pm10: number | null;
  carbon_monoxide: number | null;
  nitrogen_dioxide: number | null;
  ozone: number | null;
  us_aqi: number | null;
  european_aqi: number | null;
  ispu_category: IspuCategory;
  health_advice: string;
  observed_at: string;
  source_status: "live" | "cached" | "fallback";
}

export interface RiverDischargeStation {
  station_id: string;
  station_name: string;
  regency_code: string;
  regency_name: string;
  sub_watershed: string;
  latitude: number;
  longitude: number;
  current_discharge_m3s: number;
  mean_discharge_m3s: number;
  peak_forecast_m3s: number;
  ratio_to_mean: number;
  trend: "meningkat" | "stabil" | "menurun";
  status: RiskLevel;
  dates: string[];
  discharge_series: number[];
  mean_series: number[];
  source: string;
}

export interface BmkgForecastEntry {
  local_datetime: string;
  temperature_c: number | null;
  humidity_pct: number | null;
  weather_desc: string;
  wind_speed_kmh: number | null;
  wind_dir: string | null;
}

export interface BmkgQuake {
  tanggal: string;
  jam: string;
  magnitude: string;
  kedalaman: string;
  wilayah: string;
  potensi: string | null;
  dirasakan: string | null;
  coordinates: string | null;
  distance_to_jambi_km: number | null;
}

export interface BmkgFeed {
  status: "live" | "cached" | "fallback";
  location_label: string;
  adm4_code: string;
  forecasts: BmkgForecastEntry[];
  latest_earthquakes: BmkgQuake[];
  attribution: string;
}

export interface NaturalEvent {
  id: string;
  title: string;
  category: string;
  date: string | null;
  latitude: number | null;
  longitude: number | null;
  distance_to_jambi_km: number | null;
  source_url: string | null;
}

export interface SentinelScene {
  scene_id: string;
  acquired_at: string;
  cloud_cover_pct: number;
  platform: string;
  usable_for_ndti: boolean;
  note: string;
}

export interface PublicSourceStatus {
  id: string;
  name: string;
  provider: string;
  endpoint: string;
  status: "live" | "cached" | "fallback";
  requires_api_key: boolean;
  license: string;
  note: string;
}

export interface LivePublicFeedBundle {
  province: string;
  fetched_at: string;
  cache_ttl_seconds: number;
  sources: PublicSourceStatus[];
  regencies_env: RegencyEnvironment[];
  river_discharge: RiverDischargeStation[];
  bmkg: BmkgFeed;
  natural_events: NaturalEvent[];
  sentinel_scenes: SentinelScene[];
}

export interface JambiSummary {
  province: string;
  generated_at: string;
  data_mode: string;
  total_regencies: number;
  hotspots_24h: number;
  hotspots_in_peatland: number;
  high_confidence_hotspots: number;
  turbidity_anomaly_segments: number;
  turbidity_cloud_obscured_segments: number;
  watersheds_alert_count: number;
  citizen_reports_total: number;
  disclaimer: string;
}

export interface FloodRiskStation {
  regency_code: string;
  regency_name: string;
  sub_watershed: string;
  rain_24h_mm: number;
  rain_72h_mm: number;
  risk_level: RiskLevel;
  latest_staff_gauge_cm: number | null;
  wind_speed_kmh: number;
  wind_direction_deg: number;
  data_source: string;
  observed_at: string;
}

export interface GeoJsonFeature {
  type: "Feature";
  geometry: {
    type: "Point" | "LineString";
    coordinates: number[] | number[][];
  };
  properties: Record<string, unknown>;
}

export interface GeoJsonCollection {
  type: "FeatureCollection";
  metadata?: Record<string, unknown>;
  features: GeoJsonFeature[];
}

export interface CitizenReportDraft {
  id: string;
  client_created_at: string;
  category: ReportCategory;
  severity: number;
  latitude: number;
  longitude: number;
  regency_code?: string;
  water_level_cm?: number | null;
  description: string;
  photo_base64?: string | null;
  reporter_tier: "public" | "verified_mpa" | "opd_officer";
}
