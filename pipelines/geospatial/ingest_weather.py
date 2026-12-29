"""
BatanghariWatch — Open-Meteo Upstream Rainfall & Wind Ingestion Pipeline for Jambi.

Menarik data curah hujan akumulasi 24j & 72j (proksi risiko banjir hulu-hilir DAS Batanghari)
serta arah & kecepatan angin lokal di 11 kabupaten/kota Provinsi Jambi (100% gratis, tanpa API key).
"""

from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import httpx

JAMBI_STATIONS = [
    {"regency_code": "1501", "name": "Kabupaten Kerinci", "sub_watershed": "Hulu Batang Merangin / Danau Kerinci", "lat": -1.9850, "lon": 101.4300},
    {"regency_code": "1572", "name": "Kota Sungai Penuh", "sub_watershed": "Hulu Danau Kerinci / Batang Merao", "lat": -2.0630, "lon": 101.3960},
    {"regency_code": "1502", "name": "Kabupaten Merangin", "sub_watershed": "Sub-DAS Batang Merangin", "lat": -2.0670, "lon": 102.2720},
    {"regency_code": "1503", "name": "Kabupaten Sarolangun", "sub_watershed": "Sub-DAS Batang Tembesi", "lat": -2.3040, "lon": 102.7120},
    {"regency_code": "1509", "name": "Kabupaten Bungo", "sub_watershed": "Sub-DAS Batang Bungo", "lat": -1.4950, "lon": 102.1170},
    {"regency_code": "1508", "name": "Kabupaten Tebo", "sub_watershed": "Sub-DAS Batang Tebo", "lat": -1.4660, "lon": 102.4410},
    {"regency_code": "1504", "name": "Kabupaten Batanghari", "sub_watershed": "DAS Batanghari Tengah", "lat": -1.7160, "lon": 103.2720},
    {"regency_code": "1505", "name": "Kabupaten Muaro Jambi", "sub_watershed": "DAS Batanghari Hilir & KHG Sungai Gelam", "lat": -1.5530, "lon": 103.8220},
    {"regency_code": "1571", "name": "Kota Jambi", "sub_watershed": "DAS Batanghari Hilir Perkotaan", "lat": -1.6101, "lon": 103.6131},
    {"regency_code": "1507", "name": "Kabupaten Tanjung Jabung Barat", "sub_watershed": "Sub-DAS Pengabuan & KHG Gambut Barat", "lat": -1.0950, "lon": 103.4350},
    {"regency_code": "1506", "name": "Kabupaten Tanjung Jabung Timur", "sub_watershed": "KHG Gambut Berbak-Sadu & Hilir Batanghari", "lat": -1.1320, "lon": 103.8600},
]


def classify_flood_proxy(rain_24h_mm: float, rain_72h_mm: float) -> str:
    if rain_24h_mm >= 100.0 or rain_72h_mm >= 200.0:
        return "awas"
    if rain_24h_mm >= 60.0 or rain_72h_mm >= 130.0:
        return "siaga"
    if rain_24h_mm >= 30.0 or rain_72h_mm >= 75.0:
        return "waspada"
    return "normal"


def fetch_station_weather(client: httpx.Client, station: dict[str, Any]) -> dict[str, Any]:
    resp = client.get(
        "https://api.open-meteo.com/v1/forecast",
        params={
            "latitude": station["lat"],
            "longitude": station["lon"],
            "past_days": 3,
            "forecast_days": 1,
            "hourly": "precipitation,wind_speed_10m,wind_direction_10m",
            "timezone": "Asia/Jakarta",
        },
    )
    resp.raise_for_status()
    data = resp.json()
    precip = [float(x or 0.0) for x in data.get("hourly", {}).get("precipitation", [])]
    wind_spd = data.get("hourly", {}).get("wind_speed_10m", [0.0])
    wind_dir = data.get("hourly", {}).get("wind_direction_10m", [0.0])

    # 72 jam terakhir & 24 jam terakhir dari jendela past_days=3
    hist = precip[:72]
    rain_72h = round(sum(hist), 1)
    rain_24h = round(sum(hist[-24:]), 1)
    latest_wind_spd = round(float(wind_spd[-1] or 0.0), 1)
    latest_wind_dir = round(float(wind_dir[-1] or 0.0), 1)

    return {
        "regency_code": station["regency_code"],
        "regency_name": station["name"],
        "sub_watershed": station["sub_watershed"],
        "rain_24h_mm": rain_24h,
        "rain_72h_mm": rain_72h,
        "risk_level": classify_flood_proxy(rain_24h, rain_72h),
        "wind_speed_kmh": latest_wind_spd,
        "wind_direction_deg": latest_wind_dir,
        "data_source": "Open-Meteo API (Asia/Jakarta)",
        "observed_at": datetime.now(timezone.utc).isoformat(),
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Fetch live Open-Meteo rainfall & wind for Jambi 11 regencies.")
    parser.add_argument("--output", default="live_weather.json", help="Output JSON path")
    args = parser.parse_args()

    results: list[dict[str, Any]] = []
    with httpx.Client(timeout=20.0) as client:
        for st in JAMBI_STATIONS:
            results.append(fetch_station_weather(client, st))

    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "source": "Open-Meteo Weather API",
        "stations": results,
    }
    out_path = Path(args.output)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(f"[OK] Tersimpan data cuaca/curah hujan untuk {len(results)} kab/kota ke {out_path}")


if __name__ == "__main__":
    main()
