"""
Data geospasial referensi Provinsi Jambi (9 Kabupaten + 2 Kota) dan dataset seed
deterministik untuk mode pengembangan lokal Zero-Docker.

Jika file hasil pipeline live (`data/live_weather.json` atau `data/live_hotspots.json`)
tersedia, loader otomatis memprioritaskan data live tersebut!
"""

from __future__ import annotations

import json
import math
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

DATA_DIR = Path(__file__).resolve().parents[2] / "data"

REGENCIES: list[dict[str, Any]] = [
    {"regency_code": "1501", "regency_name": "Kabupaten Kerinci", "corridor": "Pegunungan Barat", "primary_sub_watershed": "Hulu Batang Merangin / Danau Kerinci", "has_peatland_khg": False, "center_lat": -1.9850, "center_lon": 101.4300},
    {"regency_code": "1502", "regency_name": "Kabupaten Merangin", "corridor": "Tengah & DAS", "primary_sub_watershed": "Sub-DAS Batang Merangin", "has_peatland_khg": False, "center_lat": -2.0670, "center_lon": 102.2720},
    {"regency_code": "1503", "regency_name": "Kabupaten Sarolangun", "corridor": "Tengah & DAS", "primary_sub_watershed": "Sub-DAS Batang Tembesi", "has_peatland_khg": False, "center_lat": -2.3040, "center_lon": 102.7120},
    {"regency_code": "1504", "regency_name": "Kabupaten Batanghari", "corridor": "Tengah & DAS", "primary_sub_watershed": "DAS Batanghari Tengah", "has_peatland_khg": True, "center_lat": -1.7160, "center_lon": 103.2720},
    {"regency_code": "1505", "regency_name": "Kabupaten Muaro Jambi", "corridor": "Tengah & DAS", "primary_sub_watershed": "DAS Batanghari Hilir & KHG Sungai Gelam", "has_peatland_khg": True, "center_lat": -1.5530, "center_lon": 103.8220},
    {"regency_code": "1506", "regency_name": "Kabupaten Tanjung Jabung Timur", "corridor": "Pesisir & Gambut Timur", "primary_sub_watershed": "KHG Gambut Berbak-Sadu & Hilir Batanghari", "has_peatland_khg": True, "center_lat": -1.1320, "center_lon": 103.8600},
    {"regency_code": "1507", "regency_name": "Kabupaten Tanjung Jabung Barat", "corridor": "Pesisir & Gambut Timur", "primary_sub_watershed": "Sub-DAS Pengabuan & KHG Gambut Barat", "has_peatland_khg": True, "center_lat": -1.0950, "center_lon": 103.4350},
    {"regency_code": "1508", "regency_name": "Kabupaten Tebo", "corridor": "Tengah & DAS", "primary_sub_watershed": "Sub-DAS Batang Tebo", "has_peatland_khg": False, "center_lat": -1.4660, "center_lon": 102.4410},
    {"regency_code": "1509", "regency_name": "Kabupaten Bungo", "corridor": "Tengah & DAS", "primary_sub_watershed": "Sub-DAS Batang Bungo", "has_peatland_khg": False, "center_lat": -1.4950, "center_lon": 102.1170},
    {"regency_code": "1571", "regency_name": "Kota Jambi", "corridor": "Tengah & DAS", "primary_sub_watershed": "DAS Batanghari Hilir Perkotaan", "has_peatland_khg": False, "center_lat": -1.6101, "center_lon": 103.6131},
    {"regency_code": "1572", "regency_name": "Kota Sungai Penuh", "corridor": "Pegunungan Barat", "primary_sub_watershed": "Hulu Danau Kerinci / Batang Merao", "has_peatland_khg": False, "center_lat": -2.0630, "center_lon": 101.3960},
]

REGENCY_BY_CODE = {r["regency_code"]: r for r in REGENCIES}

# Titik panas sampel realistis berbasis koridor KHG gambut Jambi (Tanjabtim, Muaro Jambi, Tanjabbar, Batanghari)
SEED_HOTSPOTS: list[dict[str, Any]] = [
    {
        "external_id": "DEMO_VIIRS_TJT_01",
        "source_sensor": "VIIRS_SNPP_NRT (Seed Demo)",
        "acq_datetime": "2026-12-29T03:15:00Z",
        "latitude": -1.2485,
        "longitude": 104.1240,
        "confidence": "high",
        "frp": 24.6,
        "in_peatland": True,
        "regency_code": "1506",
        "district_name": "Berbak",
        "village_name": "Rantau Rasau / Penyangga TNBS",
        "wind_direction_deg": 315.0,
        "wind_speed_kmh": 14.2,
        "verification_status": "unverified",
    },
    {
        "external_id": "DEMO_VIIRS_TJT_02",
        "source_sensor": "VIIRS_NOAA20_NRT (Seed Demo)",
        "acq_datetime": "2026-12-29T04:05:00Z",
        "latitude": -1.3180,
        "longitude": 104.2650,
        "confidence": "nominal",
        "frp": 11.4,
        "in_peatland": True,
        "regency_code": "1506",
        "district_name": "Sadu",
        "village_name": "Air Hitam Laut",
        "wind_direction_deg": 310.0,
        "wind_speed_kmh": 12.8,
        "verification_status": "unverified",
    },
    {
        "external_id": "DEMO_VIIRS_MRJ_01",
        "source_sensor": "VIIRS_SNPP_NRT (Seed Demo)",
        "acq_datetime": "2026-12-29T02:40:00Z",
        "latitude": -1.7250,
        "longitude": 103.8420,
        "confidence": "high",
        "frp": 19.2,
        "in_peatland": True,
        "regency_code": "1505",
        "district_name": "Sungai Gelam",
        "village_name": "Gambut Jaya",
        "wind_direction_deg": 295.0,
        "wind_speed_kmh": 10.5,
        "verification_status": "confirmed_fire",
    },
    {
        "external_id": "DEMO_VIIRS_TJB_01",
        "source_sensor": "VIIRS_NOAA20_NRT (Seed Demo)",
        "acq_datetime": "2026-12-29T01:55:00Z",
        "latitude": -1.0410,
        "longitude": 103.3180,
        "confidence": "nominal",
        "frp": 8.9,
        "in_peatland": True,
        "regency_code": "1507",
        "district_name": "Bram Itam",
        "village_name": "Bram Itam Raya",
        "wind_direction_deg": 300.0,
        "wind_speed_kmh": 11.0,
        "verification_status": "unverified",
    },
    {
        "external_id": "DEMO_VIIRS_BTH_01",
        "source_sensor": "VIIRS_SNPP_NRT (Seed Demo)",
        "acq_datetime": "2026-12-28T23:10:00Z",
        "latitude": -1.7920,
        "longitude": 103.4150,
        "confidence": "low",
        "frp": 4.1,
        "in_peatland": False,
        "regency_code": "1504",
        "district_name": "Bajubang",
        "village_name": "Sungai Buluh",
        "wind_direction_deg": 280.0,
        "wind_speed_kmh": 8.4,
        "verification_status": "false_alarm",
    },
]

# Segmen sungai Sentinel-2 NDTI (termasuk 1 segmen cloud_obscured untuk kejujuran tutupan awan)
SEED_TURBIDITY_SEGMENTS: list[dict[str, Any]] = [
    {
        "segment_code": "S2-MRG-01",
        "river_name": "Batang Merangin (Hulu Bangko)",
        "sub_watershed": "Sub-DAS Batang Merangin",
        "regency_code": "1502",
        "scene_date": "2026-12-26",
        "cloud_cover_pct": 14.2,
        "status": "anomaly_high",
        "ndti_mean": 0.24,
        "ndti_baseline_30d": 0.08,
        "ndti_anomaly_zscore": 2.85,
        "pdam_downstream_note": "Berpotensi memengaruhi intake PDAM Tirta Buana Merangin",
        "coordinates": [[102.21, -2.09], [102.27, -2.065], [102.34, -2.03]],
    },
    {
        "segment_code": "S2-SRL-01",
        "river_name": "Batang Tembesi (Koridor Sarolangun)",
        "sub_watershed": "Sub-DAS Batang Tembesi",
        "regency_code": "1503",
        "scene_date": "2026-12-26",
        "cloud_cover_pct": 18.6,
        "status": "anomaly_high",
        "ndti_mean": 0.21,
        "ndti_baseline_30d": 0.09,
        "ndti_anomaly_zscore": 2.34,
        "pdam_downstream_note": "Dekat koridor air baku PDAM Tirta Sako Batuah Sarolangun",
        "coordinates": [[102.64, -2.33], [102.71, -2.30], [102.79, -2.24]],
    },
    {
        "segment_code": "S2-BNG-01",
        "river_name": "Batang Bungo (Muara Bungo)",
        "sub_watershed": "Sub-DAS Batang Bungo",
        "regency_code": "1509",
        "scene_date": "2026-12-25",
        "cloud_cover_pct": 22.0,
        "status": "elevated",
        "ndti_mean": 0.16,
        "ndti_baseline_30d": 0.09,
        "ndti_anomaly_zscore": 1.62,
        "pdam_downstream_note": "Pantauan sedimen menengah menuju pertemuan Batang Tebo",
        "coordinates": [[102.04, -1.53], [102.11, -1.495], [102.19, -1.47]],
    },
    {
        "segment_code": "S2-TBO-01",
        "river_name": "Batang Tebo (Muara Tebo)",
        "sub_watershed": "Sub-DAS Batang Tebo",
        "regency_code": "1508",
        "scene_date": "2026-12-25",
        "cloud_cover_pct": 74.5,
        "status": "cloud_obscured",
        "ndti_mean": None,
        "ndti_baseline_30d": 0.10,
        "ndti_anomaly_zscore": None,
        "pdam_downstream_note": "Citra optik tertutup awan >60% — tidak ada interpolasi palsu",
        "coordinates": [[102.38, -1.48], [102.45, -1.46], [102.56, -1.49]],
    },
    {
        "segment_code": "S2-BTH-01",
        "river_name": "Sungai Batanghari (Muara Bulian)",
        "sub_watershed": "DAS Batanghari Tengah",
        "regency_code": "1504",
        "scene_date": "2026-12-27",
        "cloud_cover_pct": 19.4,
        "status": "elevated",
        "ndti_mean": 0.17,
        "ndti_baseline_30d": 0.11,
        "ndti_anomaly_zscore": 1.48,
        "pdam_downstream_note": "Akumulasi aliran Tembesi + Tebo",
        "coordinates": [[103.16, -1.73], [103.27, -1.715], [103.38, -1.68]],
    },
    {
        "segment_code": "S2-KJB-01",
        "river_name": "Sungai Batanghari (Intake Kota Jambi)",
        "sub_watershed": "DAS Batanghari Hilir Perkotaan",
        "regency_code": "1571",
        "scene_date": "2026-12-27",
        "cloud_cover_pct": 12.1,
        "status": "normal",
        "ndti_mean": 0.12,
        "ndti_baseline_30d": 0.11,
        "ndti_anomaly_zscore": 0.42,
        "pdam_downstream_note": "Area layanan intake Perumda Air Minum Tirta Mayang",
        "coordinates": [[103.54, -1.62], [103.61, -1.59], [103.70, -1.56]],
    },
]

SEED_FLOOD_STATIONS: list[dict[str, Any]] = [
    {"regency_code": "1501", "regency_name": "Kabupaten Kerinci", "sub_watershed": "Hulu Batang Merangin / Danau Kerinci", "rain_24h_mm": 64.5, "rain_72h_mm": 142.0, "risk_level": "siaga", "latest_staff_gauge_cm": 195, "wind_speed_kmh": 11.2, "wind_direction_deg": 245.0, "data_source": "Seed Demo (Jalankan ingest_weather.py untuk Open-Meteo Live)", "observed_at": "2026-12-29T04:00:00Z"},
    {"regency_code": "1572", "regency_name": "Kota Sungai Penuh", "sub_watershed": "Hulu Danau Kerinci / Batang Merao", "rain_24h_mm": 52.0, "rain_72h_mm": 118.4, "risk_level": "waspada", "latest_staff_gauge_cm": 160, "wind_speed_kmh": 9.8, "wind_direction_deg": 240.0, "data_source": "Seed Demo", "observed_at": "2026-12-29T04:00:00Z"},
    {"regency_code": "1502", "regency_name": "Kabupaten Merangin", "sub_watershed": "Sub-DAS Batang Merangin", "rain_24h_mm": 48.2, "rain_72h_mm": 112.0, "risk_level": "waspada", "latest_staff_gauge_cm": 240, "wind_speed_kmh": 8.5, "wind_direction_deg": 260.0, "data_source": "Seed Demo", "observed_at": "2026-12-29T04:00:00Z"},
    {"regency_code": "1503", "regency_name": "Kabupaten Sarolangun", "sub_watershed": "Sub-DAS Batang Tembesi", "rain_24h_mm": 36.8, "rain_72h_mm": 88.5, "risk_level": "waspada", "latest_staff_gauge_cm": 215, "wind_speed_kmh": 7.4, "wind_direction_deg": 270.0, "data_source": "Seed Demo", "observed_at": "2026-12-29T04:00:00Z"},
    {"regency_code": "1509", "regency_name": "Kabupaten Bungo", "sub_watershed": "Sub-DAS Batang Bungo", "rain_24h_mm": 68.1, "rain_72h_mm": 151.2, "risk_level": "siaga", "latest_staff_gauge_cm": 285, "wind_speed_kmh": 10.1, "wind_direction_deg": 250.0, "data_source": "Seed Demo", "observed_at": "2026-12-29T04:00:00Z"},
    {"regency_code": "1508", "regency_name": "Kabupaten Tebo", "sub_watershed": "Sub-DAS Batang Tebo", "rain_24h_mm": 41.0, "rain_72h_mm": 96.0, "risk_level": "waspada", "latest_staff_gauge_cm": 260, "wind_speed_kmh": 8.0, "wind_direction_deg": 265.0, "data_source": "Seed Demo", "observed_at": "2026-12-29T04:00:00Z"},
    {"regency_code": "1504", "regency_name": "Kabupaten Batanghari", "sub_watershed": "DAS Batanghari Tengah", "rain_24h_mm": 22.4, "rain_72h_mm": 61.0, "risk_level": "normal", "latest_staff_gauge_cm": 310, "wind_speed_kmh": 8.4, "wind_direction_deg": 280.0, "data_source": "Seed Demo", "observed_at": "2026-12-29T04:00:00Z"},
    {"regency_code": "1505", "regency_name": "Kabupaten Muaro Jambi", "sub_watershed": "DAS Batanghari Hilir & KHG Sungai Gelam", "rain_24h_mm": 14.0, "rain_72h_mm": 38.2, "risk_level": "normal", "latest_staff_gauge_cm": 295, "wind_speed_kmh": 10.5, "wind_direction_deg": 295.0, "data_source": "Seed Demo", "observed_at": "2026-12-29T04:00:00Z"},
    {"regency_code": "1571", "regency_name": "Kota Jambi", "sub_watershed": "DAS Batanghari Hilir Perkotaan", "rain_24h_mm": 18.6, "rain_72h_mm": 47.5, "risk_level": "normal", "latest_staff_gauge_cm": 1120, "wind_speed_kmh": 9.3, "wind_direction_deg": 290.0, "data_source": "Seed Demo", "observed_at": "2026-12-29T04:00:00Z"},
    {"regency_code": "1507", "regency_name": "Kabupaten Tanjung Jabung Barat", "sub_watershed": "Sub-DAS Pengabuan & KHG Gambut Barat", "rain_24h_mm": 9.5, "rain_72h_mm": 24.0, "risk_level": "normal", "latest_staff_gauge_cm": None, "wind_speed_kmh": 11.0, "wind_direction_deg": 300.0, "data_source": "Seed Demo", "observed_at": "2026-12-29T04:00:00Z"},
    {"regency_code": "1506", "regency_name": "Kabupaten Tanjung Jabung Timur", "sub_watershed": "KHG Gambut Berbak-Sadu & Hilir Batanghari", "rain_24h_mm": 6.2, "rain_72h_mm": 18.5, "risk_level": "normal", "latest_staff_gauge_cm": None, "wind_speed_kmh": 14.2, "wind_direction_deg": 315.0, "data_source": "Seed Demo", "observed_at": "2026-12-29T04:00:00Z"},
]


def infer_nearest_regency(lat: float, lon: float) -> dict[str, Any]:
    """Menentukan kabupaten/kota terdekat di Jambi berdasarkan jarak Euclidean cepat."""
    return min(
        REGENCIES,
        key=lambda r: math.hypot(r["center_lat"] - lat, r["center_lon"] - lon),
    )


def load_hotspots() -> tuple[list[dict[str, Any]], str]:
    live_file = DATA_DIR / "live_hotspots.json"
    if live_file.exists():
        raw = json.loads(live_file.read_text(encoding="utf-8"))
        items = raw.get("hotspots", [])
        enriched: list[dict[str, Any]] = []
        for item in items:
            reg = infer_nearest_regency(item["latitude"], item["longitude"])
            enriched.append(
                {
                    **item,
                    "regency_code": item.get("regency_code") or reg["regency_code"],
                    "district_name": item.get("district_name") or "Area Pantauan",
                    "village_name": item.get("village_name") or reg["regency_name"],
                    "wind_direction_deg": item.get("wind_direction_deg", 300.0),
                    "wind_speed_kmh": item.get("wind_speed_kmh", 10.0),
                }
            )
        return enriched, raw.get("source", "NASA FIRMS Live")
    return SEED_HOTSPOTS, "Seed Demo (NASA FIRMS VIIRS schema)"


def load_flood_stations() -> tuple[list[dict[str, Any]], str]:
    live_file = DATA_DIR / "live_weather.json"
    if live_file.exists():
        raw = json.loads(live_file.read_text(encoding="utf-8"))
        stations = raw.get("stations", [])
        if stations:
            return stations, raw.get("source", "Open-Meteo Live")
    return SEED_FLOOD_STATIONS, "Seed Demo (Open-Meteo / BMKG schema)"


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()
