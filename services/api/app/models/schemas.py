from __future__ import annotations

from datetime import datetime
from typing import Any, Literal
from uuid import UUID

from pydantic import BaseModel, Field, field_validator

from app.core.config import JAMBI_MAX_LAT, JAMBI_MAX_LON, JAMBI_MIN_LAT, JAMBI_MIN_LON

ReportCategory = Literal[
    "peat_fire",
    "smoke",
    "flood_level",
    "river_turbidity",
    "canal_block",
]

IspuCategory = Literal[
    "Baik",
    "Sedang",
    "Tidak Sehat",
    "Sangat Tidak Sehat",
    "Berbahaya",
]


class APIErrorDetail(BaseModel):
    code: str
    message: str
    details: Any | None = None


class APIErrorResponse(BaseModel):
    error: APIErrorDetail


class PaginationMeta(BaseModel):
    page: int
    pageSize: int
    totalItems: int
    totalPages: int


class RegencyOut(BaseModel):
    regency_code: str
    regency_name: str
    corridor: str
    primary_sub_watershed: str
    has_peatland_khg: bool
    center_lat: float
    center_lon: float


class FloodRiskStation(BaseModel):
    regency_code: str
    regency_name: str
    sub_watershed: str
    rain_24h_mm: float
    rain_72h_mm: float
    risk_level: Literal["normal", "waspada", "siaga", "awas"]
    latest_staff_gauge_cm: int | None = None
    wind_speed_kmh: float = 0.0
    wind_direction_deg: float = 0.0
    data_source: str
    observed_at: str


class DailyForecastItem(BaseModel):
    date: str
    weather_code: int
    weather_label: str
    temp_max_c: float | None = None
    temp_min_c: float | None = None
    precipitation_mm: float = 0.0
    precipitation_prob_pct: int | None = None


class RegencyEnvironmentOut(BaseModel):
    regency_code: str
    regency_name: str
    corridor: str
    primary_sub_watershed: str
    has_peatland_khg: bool
    center_lat: float
    center_lon: float
    # Cuaca live (Open-Meteo Weather API)
    temperature_c: float | None = None
    apparent_temperature_c: float | None = None
    humidity_pct: int | None = None
    precipitation_now_mm: float = 0.0
    wind_speed_kmh: float = 0.0
    wind_direction_deg: float = 0.0
    weather_code: int = 0
    weather_label: str = "Cerah Berawan"
    rain_24h_mm: float = 0.0
    rain_72h_mm: float = 0.0
    flood_risk_level: Literal["normal", "waspada", "siaga", "awas"] = "normal"
    forecast_days: list[DailyForecastItem] = Field(default_factory=list)
    # Kualitas Udara live (Open-Meteo Air Quality / CAMS)
    pm2_5: float | None = None
    pm10: float | None = None
    carbon_monoxide: float | None = None
    nitrogen_dioxide: float | None = None
    ozone: float | None = None
    us_aqi: int | None = None
    european_aqi: int | None = None
    ispu_category: IspuCategory = "Baik"
    health_advice: str = "Kualitas udara baik untuk aktivitas luar ruangan."
    observed_at: str
    source_status: Literal["live", "cached", "fallback"] = "live"


class RiverDischargeStationOut(BaseModel):
    station_id: str
    station_name: str
    regency_code: str
    regency_name: str
    sub_watershed: str
    latitude: float
    longitude: float
    current_discharge_m3s: float
    mean_discharge_m3s: float
    peak_forecast_m3s: float
    ratio_to_mean: float
    trend: Literal["meningkat", "stabil", "menurun"]
    status: Literal["normal", "waspada", "siaga", "awas"]
    dates: list[str]
    discharge_series: list[float]
    mean_series: list[float]
    source: str = "Open-Meteo GloFAS v4 (Copernicus)"


class BmkgForecastEntry(BaseModel):
    local_datetime: str
    temperature_c: float | None = None
    humidity_pct: int | None = None
    weather_desc: str
    wind_speed_kmh: float | None = None
    wind_dir: str | None = None


class BmkgQuakeOut(BaseModel):
    tanggal: str
    jam: str
    magnitude: str
    kedalaman: str
    wilayah: str
    potensi: str | None = None
    dirasakan: str | None = None
    coordinates: str | None = None
    distance_to_jambi_km: float | None = None


class BmkgFeedOut(BaseModel):
    status: Literal["live", "cached", "fallback"]
    location_label: str
    adm4_code: str
    forecasts: list[BmkgForecastEntry] = Field(default_factory=list)
    latest_earthquakes: list[BmkgQuakeOut] = Field(default_factory=list)
    attribution: str = "BMKG (Badan Meteorologi, Klimatologi, dan Geofisika)"


class NaturalEventOut(BaseModel):
    id: str
    title: str
    category: str
    date: str | None = None
    latitude: float | None = None
    longitude: float | None = None
    distance_to_jambi_km: float | None = None
    source_url: str | None = None


class SentinelSceneOut(BaseModel):
    scene_id: str
    acquired_at: str
    cloud_cover_pct: float
    platform: str
    usable_for_ndti: bool
    note: str


class PublicSourceStatusOut(BaseModel):
    id: str
    name: str
    provider: str
    endpoint: str
    status: Literal["live", "cached", "fallback"]
    requires_api_key: bool = False
    license: str
    note: str


class LivePublicFeedBundleOut(BaseModel):
    province: str = "Provinsi Jambi"
    fetched_at: str
    cache_ttl_seconds: int
    sources: list[PublicSourceStatusOut]
    regencies_env: list[RegencyEnvironmentOut]
    river_discharge: list[RiverDischargeStationOut]
    bmkg: BmkgFeedOut
    natural_events: list[NaturalEventOut]
    sentinel_scenes: list[SentinelSceneOut]


class CitizenReportCreate(BaseModel):
    id: UUID = Field(..., description="UUIDv4 dibangkitkan klien untuk idempotency sinkronisasi offline.")
    client_created_at: datetime
    category: ReportCategory
    severity: int = Field(..., ge=1, le=5)
    latitude: float = Field(..., ge=JAMBI_MIN_LAT, le=JAMBI_MAX_LAT)
    longitude: float = Field(..., ge=JAMBI_MIN_LON, le=JAMBI_MAX_LON)
    regency_code: str | None = Field(default=None, max_length=10)
    water_level_cm: int | None = Field(default=None, ge=0, le=2000)
    description: str = Field(..., min_length=5, max_length=600)
    photo_base64: str | None = Field(default=None, description="Opsional foto base64; EXIF dihapus otomatis.")
    reporter_tier: Literal["public", "verified_mpa", "opd_officer"] = "public"

    @field_validator("description")
    @classmethod
    def sanitize_description(cls, value: str) -> str:
        return " ".join(value.strip().split())


class CitizenReportOut(BaseModel):
    id: str
    client_created_at: str
    synced_at: str
    category: ReportCategory
    severity: int
    regency_code: str
    regency_name: str
    water_level_cm: int | None = None
    description: str
    exif_stripped: bool
    has_photo: bool
    reporter_tier: str
    verification_status: str
    public_grid_id: str
    public_lat: float
    public_lon: float
    duplicate_ignored: bool = False


class PaginatedReportsOut(BaseModel):
    data: list[CitizenReportOut]
    pagination: PaginationMeta


class JambiSummaryOut(BaseModel):
    province: str
    generated_at: str
    data_mode: str
    total_regencies: int
    hotspots_24h: int
    hotspots_in_peatland: int
    high_confidence_hotspots: int
    turbidity_anomaly_segments: int
    turbidity_cloud_obscured_segments: int
    watersheds_alert_count: int
    citizen_reports_total: int
    disclaimer: str


class GeoJsonFeatureCollection(BaseModel):
    type: Literal["FeatureCollection"] = "FeatureCollection"
    metadata: dict[str, Any] = Field(default_factory=dict)
    features: list[dict[str, Any]]
