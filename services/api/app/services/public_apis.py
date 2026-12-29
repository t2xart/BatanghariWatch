"""
Live Public Internet API Aggregator untuk BatanghariWatch.

Mengintegrasikan 6 API publik terbuka tanpa API key (Zero-Key Day-1 Live Utility):
1. Open-Meteo Weather Forecast API (batch 11 Kab/Kota Jambi)
2. Open-Meteo Air Quality API / CAMS (PM2.5, PM10, CO, NO2, O3, US AQI + pemetaan ISPU KLHK)
3. Open-Meteo GloFAS River Flood Discharge API (debit sungai DAS Batanghari m3/s)
4. BMKG Publik API (Prakiraan Cuaca Kota Jambi & Gempa Dirasakan TEWS)
5. NASA EONET v3 API (Kejadian Alam Aktif di Sumatra & Indonesia)
6. Microsoft Planetary Computer STAC API (Metadata citra terbaru Copernicus Sentinel-2 L2A Jambi)

Semua respon pihak ketiga dianggap tidak tepercaya (*untrusted*) dan divalidasi/disanitasi
pada lapisan boundary sebelum masuk ke kontrak API internal.
"""

from __future__ import annotations

import math
import time
from concurrent.futures import ThreadPoolExecutor
from typing import Any

import httpx

from app.models.schemas import (
    BmkgFeedOut,
    BmkgForecastEntry,
    BmkgQuakeOut,
    DailyForecastItem,
    IspuCategory,
    LivePublicFeedBundleOut,
    NaturalEventOut,
    PublicSourceStatusOut,
    RegencyEnvironmentOut,
    RiverDischargeStationOut,
    SentinelSceneOut,
)
from app.services.seed_data import REGENCIES, SEED_FLOOD_STATIONS, now_iso

JAMBI_CENTER_LAT = -1.6101
JAMBI_CENTER_LON = 103.6131
HTTP_HEADERS = {
    "User-Agent": "BatanghariWatch/1.2 (Open-Source Civic-Tech Provinsi Jambi)",
    "Accept": "application/json",
}

WMO_WEATHER_LABELS: dict[int, str] = {
    0: "Cerah",
    1: "Cerah Berawan",
    2: "Berawan Sebagian",
    3: "Berawan Tebal",
    45: "Berkabut",
    48: "Kabut Tebal",
    51: "Gerimis Ringan",
    53: "Gerimis Sedang",
    55: "Gerimis Lebat",
    61: "Hujan Ringan",
    63: "Hujan Sedang",
    65: "Hujan Lebat",
    80: "Hujan Lokal Ringan",
    81: "Hujan Lokal Sedang",
    82: "Hujan Lokal Deras",
    95: "Badai Petir",
    96: "Badai Petir & Hujan Es",
    99: "Badai Petir Ekstrem",
}

GLOFAS_STATIONS: list[dict[str, Any]] = [
    {
        "station_id": "DAS-KRC-01",
        "station_name": "Hulu Kerinci / Danau Kerinci",
        "regency_code": "1501",
        "regency_name": "Kabupaten Kerinci",
        "sub_watershed": "Hulu Batang Merangin",
        "latitude": -1.985,
        "longitude": 101.430,
    },
    {
        "station_id": "DAS-MRG-02",
        "station_name": "Batang Merangin (Bangko)",
        "regency_code": "1502",
        "regency_name": "Kabupaten Merangin",
        "sub_watershed": "Sub-DAS Batang Merangin",
        "latitude": -2.067,
        "longitude": 102.272,
    },
    {
        "station_id": "DAS-BNG-03",
        "station_name": "Batang Bungo (Muara Bungo)",
        "regency_code": "1509",
        "regency_name": "Kabupaten Bungo",
        "sub_watershed": "Sub-DAS Batang Bungo",
        "latitude": -1.495,
        "longitude": 102.117,
    },
    {
        "station_id": "DAS-BTH-04",
        "station_name": "Batanghari Tengah (Muara Bulian)",
        "regency_code": "1504",
        "regency_name": "Kabupaten Batanghari",
        "sub_watershed": "DAS Batanghari Tengah",
        "latitude": -1.716,
        "longitude": 103.272,
    },
    {
        "station_id": "DAS-KJB-05",
        "station_name": "Batanghari Hilir (Kota Jambi)",
        "regency_code": "1571",
        "regency_name": "Kota Jambi",
        "sub_watershed": "DAS Batanghari Hilir",
        "latitude": -1.590,
        "longitude": 103.615,
    },
    {
        "station_id": "DAS-TJT-06",
        "station_name": "Muara Batanghari (Tanjabtim)",
        "regency_code": "1506",
        "regency_name": "Kabupaten Tanjung Jabung Timur",
        "sub_watershed": "Hilir & Gambut Berbak-Sadu",
        "latitude": -1.132,
        "longitude": 103.860,
    },
]


def wmo_label(code: int | None) -> str:
    if code is None:
        return "Berawan"
    return WMO_WEATHER_LABELS.get(int(code), "Berawan")


def classify_ispu_pm25(pm2_5: float | None) -> tuple[IspuCategory, str]:
    """
    Memetakan konsentrasi PM2.5 (ug/m3) ke kategori ISPU Indonesia
    berdasarkan PermenLHK No. P.14/MENLHK/SETJEN/KUM.1/7/2020.
    """
    if pm2_5 is None or pm2_5 <= 15.5:
        return ("Baik", "Udara bersih dan aman untuk seluruh aktivitas luar ruangan.")
    if pm2_5 <= 55.4:
        return ("Sedang", "Aman bagi sebagian besar warga; kelompok sensitif sebaiknya pantau gejala pernapasan.")
    if pm2_5 <= 150.4:
        return ("Tidak Sehat", "Indikasi asap/partikulat meningkat. Gunakan masker medis/KN95 saat beraktivitas di luar.")
    if pm2_5 <= 250.4:
        return ("Sangat Tidak Sehat", "Kurangi aktivitas luar ruangan; lindungi anak-anak, lansia, dan penderita asma.")
    return ("Berbahaya", "Kualitas udara berbahaya! Tetap di dalam ruangan tertutup dan ikuti arahan BPBD/Dinkes Jambi.")


def classify_rain_risk(rain_24h: float, rain_72h: float) -> str:
    if rain_24h >= 100.0 or rain_72h >= 210.0:
        return "awas"
    if rain_24h >= 60.0 or rain_72h >= 140.0:
        return "siaga"
    if rain_24h >= 30.0 or rain_72h >= 80.0:
        return "waspada"
    return "normal"


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return round(2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a)), 1)


def _safe_float(value: Any, default: float = 0.0) -> float:
    try:
        if value is None:
            return default
        f = float(value)
        return default if math.isnan(f) or math.isinf(f) else round(f, 2)
    except (TypeError, ValueError):
        return default


def _safe_opt_float(value: Any) -> float | None:
    try:
        if value is None:
            return None
        f = float(value)
        return None if math.isnan(f) or math.isinf(f) else round(f, 2)
    except (TypeError, ValueError):
        return None


def _safe_opt_int(value: Any) -> int | None:
    try:
        if value is None:
            return None
        return int(round(float(value)))
    except (TypeError, ValueError):
        return None


def _parse_bmkg_coords(coord_str: str | None) -> tuple[float, float] | None:
    if not coord_str or "," not in coord_str:
        return None
    try:
        lat_s, lon_s = coord_str.split(",", 1)
        return float(lat_s.strip()), float(lon_s.strip())
    except ValueError:
        return None


class PublicApiAggregator:
    """Agregator tervalidasi dengan TTL cache untuk 6 API publik internet."""

    def __init__(self, cache_ttl_seconds: int = 600, enabled: bool = True) -> None:
        self.cache_ttl_seconds = max(30, cache_ttl_seconds)
        self.enabled = enabled
        self._cached_bundle: LivePublicFeedBundleOut | None = None
        self._cached_at_monotonic: float = 0.0

    def get_bundle(self, force_refresh: bool = False) -> LivePublicFeedBundleOut:
        now_m = time.monotonic()
        if (
            not force_refresh
            and self._cached_bundle is not None
            and (now_m - self._cached_at_monotonic) < self.cache_ttl_seconds
        ):
            return self._cached_bundle

        if not self.enabled:
            bundle = self._build_fallback_bundle()
            self._cached_bundle = bundle
            self._cached_at_monotonic = now_m
            return bundle

        with ThreadPoolExecutor(max_workers=6) as pool:
            f_weather = pool.submit(self._fetch_open_meteo_weather)
            f_aq = pool.submit(self._fetch_open_meteo_air_quality)
            f_flood = pool.submit(self._fetch_open_meteo_flood)
            f_bmkg = pool.submit(self._fetch_bmkg)
            f_eonet = pool.submit(self._fetch_nasa_eonet)
            f_stac = pool.submit(self._fetch_sentinel2_stac)

            weather_list, weather_live = f_weather.result()
            aq_list, aq_live = f_aq.result()
            river_list, flood_live = f_flood.result()
            bmkg_feed, bmkg_live = f_bmkg.result()
            eonet_list, eonet_live = f_eonet.result()
            stac_list, stac_live = f_stac.result()

        regencies_env = self._merge_regency_environment(weather_list, weather_live, aq_list, aq_live)

        sources = [
            PublicSourceStatusOut(
                id="open-meteo-weather",
                name="Open-Meteo Weather Forecast",
                provider="Open-Meteo (ECMWF / GFS)",
                endpoint="https://api.open-meteo.com/v1/forecast",
                status="live" if weather_live else "fallback",
                requires_api_key=False,
                license="CC BY 4.0",
                note="Cuaca, suhu, kelembapan, angin, dan akumulasi hujan 24j/72j seluruh 11 kab/kota Jambi.",
            ),
            PublicSourceStatusOut(
                id="open-meteo-air-quality",
                name="Open-Meteo Air Quality (CAMS)",
                provider="Copernicus Atmosphere Monitoring Service",
                endpoint="https://air-quality-api.open-meteo.com/v1/air-quality",
                status="live" if aq_live else "fallback",
                requires_api_key=False,
                license="CC BY 4.0",
                note="Konsentrasi PM2.5, PM10, CO, NO2, US AQI dan pemetaan indikatif ISPU KLHK untuk deteksi kabut asap.",
            ),
            PublicSourceStatusOut(
                id="open-meteo-glofas",
                name="Copernicus GloFAS River Flood",
                provider="Open-Meteo Flood API / GloFAS v4",
                endpoint="https://flood-api.open-meteo.com/v1/flood",
                status="live" if flood_live else "fallback",
                requires_api_key=False,
                license="CC BY 4.0",
                note="Model debit aliran sungai (m³/s) 9 hari di 6 segmen kunci hulu–hilir DAS Batanghari.",
            ),
            PublicSourceStatusOut(
                id="bmkg-open-data",
                name="BMKG Open Data (Cuaca & TEWS)",
                provider="BMKG Republik Indonesia",
                endpoint="https://api.bmkg.go.id/publik/prakiraan-cuaca",
                status="live" if bmkg_live else "fallback",
                requires_api_key=False,
                license="Data Terbuka BMKG (Atribusi Wajib)",
                note="Prakiraan cuaca resmi kecamatan Kota Jambi (adm4 15.71.01.1001) & info gempa dirasakan terbaru.",
            ),
            PublicSourceStatusOut(
                id="nasa-eonet",
                name="NASA EONET v3 Natural Events",
                provider="NASA Earth Observatory",
                endpoint="https://eonet.gsfc.nasa.gov/api/v3/events",
                status="live" if eonet_live else "fallback",
                requires_api_key=False,
                license="Public Domain (NASA)",
                note="Pelacak kejadian alam aktif (kebakaran, badai, gunung api, banjir) regional Sumatra–Indonesia.",
            ),
            PublicSourceStatusOut(
                id="planetary-computer-s2",
                name="Copernicus Sentinel-2 L2A STAC",
                provider="ESA / Microsoft Planetary Computer",
                endpoint="https://planetarycomputer.microsoft.com/api/stac/v1/search",
                status="live" if stac_live else "fallback",
                requires_api_key=False,
                license="Copernicus Open Access",
                note="Metadata lintasan satelit Sentinel-2 terbaru di atas DAS Batanghari (tanggal & persentase awan riil).",
            ),
        ]

        bundle = LivePublicFeedBundleOut(
            province="Provinsi Jambi",
            fetched_at=now_iso(),
            cache_ttl_seconds=self.cache_ttl_seconds,
            sources=sources,
            regencies_env=regencies_env,
            river_discharge=river_list,
            bmkg=bmkg_feed,
            natural_events=eonet_list,
            sentinel_scenes=stac_list,
        )
        self._cached_bundle = bundle
        self._cached_at_monotonic = now_m
        return bundle

    def _fetch_open_meteo_weather(self) -> tuple[list[dict[str, Any]], bool]:
        lats = ",".join(str(r["center_lat"]) for r in REGENCIES)
        lons = ",".join(str(r["center_lon"]) for r in REGENCIES)
        url = (
            "https://api.open-meteo.com/v1/forecast"
            f"?latitude={lats}&longitude={lons}"
            "&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m"
            "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max"
            "&past_days=2&forecast_days=4&timezone=Asia%2FJakarta"
        )
        try:
            with httpx.Client(timeout=10.0) as client:
                resp = client.get(url)
                resp.raise_for_status()
                payload = resp.json()
            if isinstance(payload, list) and len(payload) == len(REGENCIES):
                return payload, True
        except Exception:
            pass
        return [], False

    def _fetch_open_meteo_air_quality(self) -> tuple[list[dict[str, Any]], bool]:
        lats = ",".join(str(r["center_lat"]) for r in REGENCIES)
        lons = ",".join(str(r["center_lon"]) for r in REGENCIES)
        url = (
            "https://air-quality-api.open-meteo.com/v1/air-quality"
            f"?latitude={lats}&longitude={lons}"
            "&current=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,ozone,us_aqi,european_aqi"
            "&timezone=Asia%2FJakarta"
        )
        try:
            with httpx.Client(timeout=10.0) as client:
                resp = client.get(url)
                resp.raise_for_status()
                payload = resp.json()
            if isinstance(payload, list) and len(payload) == len(REGENCIES):
                return payload, True
        except Exception:
            pass
        return [], False

    def _fetch_open_meteo_flood(self) -> tuple[list[RiverDischargeStationOut], bool]:
        lats = ",".join(str(s["latitude"]) for s in GLOFAS_STATIONS)
        lons = ",".join(str(s["longitude"]) for s in GLOFAS_STATIONS)
        url = (
            "https://flood-api.open-meteo.com/v1/flood"
            f"?latitude={lats}&longitude={lons}"
            "&daily=river_discharge,river_discharge_mean,river_discharge_max"
            "&past_days=2&forecast_days=7"
        )
        try:
            with httpx.Client(timeout=10.0) as client:
                resp = client.get(url)
                resp.raise_for_status()
                payload = resp.json()
            if isinstance(payload, list) and len(payload) == len(GLOFAS_STATIONS):
                results: list[RiverDischargeStationOut] = []
                for meta, item in zip(GLOFAS_STATIONS, payload):
                    daily = item.get("daily", {}) if isinstance(item, dict) else {}
                    dates = [str(d) for d in daily.get("time", [])]
                    series = [_safe_float(v, 0.0) for v in daily.get("river_discharge", [])]
                    means = [_safe_float(v, 0.0) for v in daily.get("river_discharge_mean", [])]
                    if not dates or not series:
                        continue
                    # Index 2 adalah hari ini karena past_days=2
                    today_idx = min(2, len(series) - 1)
                    curr = series[today_idx]
                    mean_now = means[today_idx] if today_idx < len(means) and means[today_idx] > 0 else max(curr, 1.0)
                    peak = max(series[today_idx:])
                    ratio = round(curr / mean_now, 2) if mean_now > 0 else 1.0
                    prev_val = series[max(0, today_idx - 1)]
                    if peak > curr * 1.12 or curr > prev_val * 1.08:
                        trend = "meningkat"
                    elif curr < prev_val * 0.92:
                        trend = "menurun"
                    else:
                        trend = "stabil"

                    if ratio >= 2.2:
                        status_lvl = "awas"
                    elif ratio >= 1.6:
                        status_lvl = "siaga"
                    elif ratio >= 1.25:
                        status_lvl = "waspada"
                    else:
                        status_lvl = "normal"

                    results.append(
                        RiverDischargeStationOut(
                            station_id=meta["station_id"],
                            station_name=meta["station_name"],
                            regency_code=meta["regency_code"],
                            regency_name=meta["regency_name"],
                            sub_watershed=meta["sub_watershed"],
                            latitude=meta["latitude"],
                            longitude=meta["longitude"],
                            current_discharge_m3s=curr,
                            mean_discharge_m3s=round(mean_now, 2),
                            peak_forecast_m3s=round(peak, 2),
                            ratio_to_mean=ratio,
                            trend=trend,
                            status=status_lvl,
                            dates=dates,
                            discharge_series=series,
                            mean_series=means,
                        )
                    )
                if results:
                    return results, True
        except Exception:
            pass
        return self._fallback_river_discharge(), False

    def _fetch_bmkg(self) -> tuple[BmkgFeedOut, bool]:
        adm4 = "15.71.01.1001"
        forecasts: list[BmkgForecastEntry] = []
        quakes: list[BmkgQuakeOut] = []
        location_label = "Telanaipura, Kota Jambi"
        live_ok = False

        with httpx.Client(timeout=10.0, headers=HTTP_HEADERS, follow_redirects=True) as client:
            try:
                wx_resp = client.get(f"https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4={adm4}")
                if wx_resp.status_code == 200:
                    data = wx_resp.json()
                    loc = data.get("lokasi", {})
                    if loc.get("kecamatan") and loc.get("kotkab"):
                        location_label = f"{loc['kecamatan']}, {loc['kotkab']}"
                    cuaca_groups = data.get("data", [{}])[0].get("cuaca", [])
                    flat_entries: list[dict[str, Any]] = []
                    for grp in cuaca_groups:
                        if isinstance(grp, list):
                            flat_entries.extend(grp)
                    for entry in flat_entries[:8]:
                        forecasts.append(
                            BmkgForecastEntry(
                                local_datetime=str(entry.get("local_datetime", "")),
                                temperature_c=_safe_opt_float(entry.get("t")),
                                humidity_pct=_safe_opt_int(entry.get("hu")),
                                weather_desc=str(entry.get("weather_desc", "Berawan")),
                                wind_speed_kmh=_safe_opt_float(entry.get("ws")),
                                wind_dir=str(entry.get("wd", "")) or None,
                            )
                        )
                    if forecasts:
                        live_ok = True
            except Exception:
                pass

            try:
                q_resp = client.get("https://data.bmkg.go.id/DataMKG/TEWS/gempadirasakan.json")
                if q_resp.status_code == 200:
                    q_data = q_resp.json()
                    raw_quakes = q_data.get("Infogempa", {}).get("gempa", [])
                    if isinstance(raw_quakes, dict):
                        raw_quakes = [raw_quakes]
                    for q in raw_quakes[:6]:
                        coords_raw = str(q.get("Coordinates", "")) or None
                        parsed_xy = _parse_bmkg_coords(coords_raw)
                        dist = (
                            haversine_km(JAMBI_CENTER_LAT, JAMBI_CENTER_LON, parsed_xy[0], parsed_xy[1])
                            if parsed_xy
                            else None
                        )
                        quakes.append(
                            BmkgQuakeOut(
                                tanggal=str(q.get("Tanggal", "")),
                                jam=str(q.get("Jam", "")),
                                magnitude=str(q.get("Magnitude", "")),
                                kedalaman=str(q.get("Kedalaman", "")),
                                wilayah=str(q.get("Wilayah", "")),
                                potensi=str(q.get("Potensi", "")) or None,
                                dirasakan=str(q.get("Dirasakan", "")) or None,
                                coordinates=coords_raw,
                                distance_to_jambi_km=dist,
                            )
                        )
                    if quakes:
                        live_ok = True
            except Exception:
                pass

        return (
            BmkgFeedOut(
                status="live" if live_ok else "fallback",
                location_label=location_label,
                adm4_code=adm4,
                forecasts=forecasts,
                latest_earthquakes=quakes,
            ),
            live_ok,
        )

    def _fetch_nasa_eonet(self) -> tuple[list[NaturalEventOut], bool]:
        url = "https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=10&bbox=95,-11,141,6"
        try:
            with httpx.Client(timeout=14.0, headers=HTTP_HEADERS, follow_redirects=True) as client:
                resp = client.get(url)
                resp.raise_for_status()
                payload = resp.json()
            events: list[NaturalEventOut] = []
            for ev in payload.get("events", []):
                cats = ev.get("categories", [])
                cat_title = str(cats[0].get("title", "Natural Event")) if cats else "Natural Event"
                geoms = ev.get("geometry", [])
                latest_geom = geoms[-1] if geoms else {}
                coords = latest_geom.get("coordinates", [])
                lon = _safe_opt_float(coords[0]) if isinstance(coords, list) and len(coords) >= 2 else None
                lat = _safe_opt_float(coords[1]) if isinstance(coords, list) and len(coords) >= 2 else None
                dist = (
                    haversine_km(JAMBI_CENTER_LAT, JAMBI_CENTER_LON, lat, lon)
                    if lat is not None and lon is not None
                    else None
                )
                sources = ev.get("sources", [])
                src_url = str(sources[0].get("url", "")) if sources else None
                events.append(
                    NaturalEventOut(
                        id=str(ev.get("id", "")),
                        title=str(ev.get("title", "Kejadian Alam")),
                        category=cat_title,
                        date=str(latest_geom.get("date", "")) or None,
                        latitude=lat,
                        longitude=lon,
                        distance_to_jambi_km=dist,
                        source_url=src_url or None,
                    )
                )
            events.sort(key=lambda e: e.distance_to_jambi_km if e.distance_to_jambi_km is not None else 99999.0)
            return events, True
        except Exception:
            return [], False

    def _fetch_sentinel2_stac(self) -> tuple[list[SentinelSceneOut], bool]:
        url = "https://planetarycomputer.microsoft.com/api/stac/v1/search"
        body = {
            "collections": ["sentinel-2-l2a"],
            "bbox": [101.8, -2.35, 104.2, -1.05],
            "limit": 4,
            "sortby": [{"field": "properties.datetime", "direction": "desc"}],
        }
        try:
            with httpx.Client(timeout=10.0) as client:
                resp = client.post(url, json=body)
                resp.raise_for_status()
                payload = resp.json()
            scenes: list[SentinelSceneOut] = []
            for feat in payload.get("features", []):
                props = feat.get("properties", {})
                cloud = _safe_float(props.get("eo:cloud_cover"), 100.0)
                usable = cloud < 60.0
                scenes.append(
                    SentinelSceneOut(
                        scene_id=str(feat.get("id", "S2-UNKNOWN")),
                        acquired_at=str(props.get("datetime", now_iso())),
                        cloud_cover_pct=cloud,
                        platform=str(props.get("platform", "sentinel-2")).upper(),
                        usable_for_ndti=usable,
                        note=(
                            "Layak untuk komputasi NDTI/NDMI bebas awan."
                            if usable
                            else "Tertutup awan >=60% (Cloud Masking SCL: tidak diinterpolasi)."
                        ),
                    )
                )
            if scenes:
                return scenes, True
        except Exception:
            pass
        return self._fallback_sentinel_scenes(), False

    def _merge_regency_environment(
        self,
        weather_list: list[dict[str, Any]],
        weather_live: bool,
        aq_list: list[dict[str, Any]],
        aq_live: bool,
    ) -> list[RegencyEnvironmentOut]:
        seed_by_code = {s["regency_code"]: s for s in SEED_FLOOD_STATIONS}
        results: list[RegencyEnvironmentOut] = []

        for idx, reg in enumerate(REGENCIES):
            w_item = weather_list[idx] if weather_live and idx < len(weather_list) else {}
            aq_item = aq_list[idx] if aq_live and idx < len(aq_list) else {}
            seed = seed_by_code.get(reg["regency_code"], {})

            current_w = w_item.get("current", {}) if isinstance(w_item, dict) else {}
            daily_w = w_item.get("daily", {}) if isinstance(w_item, dict) else {}
            current_aq = aq_item.get("current", {}) if isinstance(aq_item, dict) else {}

            daily_rain = [_safe_float(v, 0.0) for v in daily_w.get("precipitation_sum", [])]
            if weather_live and len(daily_rain) >= 3:
                # past_days=2 => index 0 (H-2), index 1 (H-1), index 2 (Hari ini)
                rain_24h = round(daily_rain[2], 1)
                rain_72h = round(sum(daily_rain[:3]), 1)
            else:
                rain_24h = _safe_float(seed.get("rain_24h_mm"), 12.0)
                rain_72h = _safe_float(seed.get("rain_72h_mm"), 36.0)

            forecast_days: list[DailyForecastItem] = []
            dates = daily_w.get("time", [])
            w_codes = daily_w.get("weather_code", [])
            t_maxs = daily_w.get("temperature_2m_max", [])
            t_mins = daily_w.get("temperature_2m_min", [])
            p_probs = daily_w.get("precipitation_probability_max", [])
            if weather_live and len(dates) >= 3:
                for i in range(2, min(len(dates), 6)):
                    wc = int(w_codes[i]) if i < len(w_codes) and w_codes[i] is not None else 2
                    forecast_days.append(
                        DailyForecastItem(
                            date=str(dates[i]),
                            weather_code=wc,
                            weather_label=wmo_label(wc),
                            temp_max_c=_safe_opt_float(t_maxs[i]) if i < len(t_maxs) else None,
                            temp_min_c=_safe_opt_float(t_mins[i]) if i < len(t_mins) else None,
                            precipitation_mm=daily_rain[i] if i < len(daily_rain) else 0.0,
                            precipitation_prob_pct=_safe_opt_int(p_probs[i]) if i < len(p_probs) else None,
                        )
                    )

            pm2_5 = _safe_opt_float(current_aq.get("pm2_5")) if aq_live else 11.4
            pm10 = _safe_opt_float(current_aq.get("pm10")) if aq_live else 16.2
            ispu_cat, health_advice = classify_ispu_pm25(pm2_5)

            wc_now = int(current_w.get("weather_code", 2)) if weather_live and current_w.get("weather_code") is not None else 2
            results.append(
                RegencyEnvironmentOut(
                    regency_code=reg["regency_code"],
                    regency_name=reg["regency_name"],
                    corridor=reg["corridor"],
                    primary_sub_watershed=reg["primary_sub_watershed"],
                    has_peatland_khg=reg["has_peatland_khg"],
                    center_lat=reg["center_lat"],
                    center_lon=reg["center_lon"],
                    temperature_c=_safe_opt_float(current_w.get("temperature_2m")) if weather_live else 28.5,
                    apparent_temperature_c=_safe_opt_float(current_w.get("apparent_temperature")) if weather_live else 31.0,
                    humidity_pct=_safe_opt_int(current_w.get("relative_humidity_2m")) if weather_live else 80,
                    precipitation_now_mm=_safe_float(current_w.get("precipitation"), 0.0) if weather_live else 0.0,
                    wind_speed_kmh=_safe_float(current_w.get("wind_speed_10m"), _safe_float(seed.get("wind_speed_kmh"), 8.5))
                    if weather_live
                    else _safe_float(seed.get("wind_speed_kmh"), 8.5),
                    wind_direction_deg=_safe_float(
                        current_w.get("wind_direction_deg", current_w.get("wind_direction_10m")),
                        _safe_float(seed.get("wind_direction_deg"), 270.0),
                    )
                    if weather_live
                    else _safe_float(seed.get("wind_direction_deg"), 270.0),
                    weather_code=wc_now,
                    weather_label=wmo_label(wc_now),
                    rain_24h_mm=rain_24h,
                    rain_72h_mm=rain_72h,
                    flood_risk_level=classify_rain_risk(rain_24h, rain_72h),  # type: ignore[arg-type]
                    forecast_days=forecast_days,
                    pm2_5=pm2_5,
                    pm10=pm10,
                    carbon_monoxide=_safe_opt_float(current_aq.get("carbon_monoxide")) if aq_live else 210.0,
                    nitrogen_dioxide=_safe_opt_float(current_aq.get("nitrogen_dioxide")) if aq_live else 4.5,
                    ozone=_safe_opt_float(current_aq.get("ozone")) if aq_live else 38.0,
                    us_aqi=_safe_opt_int(current_aq.get("us_aqi")) if aq_live else 42,
                    european_aqi=_safe_opt_int(current_aq.get("european_aqi")) if aq_live else 24,
                    ispu_category=ispu_cat,
                    health_advice=health_advice,
                    observed_at=str(current_w.get("time") or now_iso()),
                    source_status="live" if (weather_live or aq_live) else "fallback",
                )
            )
        return results

    def _fallback_river_discharge(self) -> list[RiverDischargeStationOut]:
        sample_dates = [
            "H-2", "H-1", "Hari Ini", "H+1", "H+2", "H+3", "H+4", "H+5", "H+6",
        ]
        out: list[RiverDischargeStationOut] = []
        bases = [18.4, 42.0, 56.5, 198.0, 245.0, 310.0]
        for meta, base in zip(GLOFAS_STATIONS, bases):
            series = [round(base * f, 2) for f in (0.94, 0.98, 1.0, 1.04, 1.09, 1.06, 1.02, 0.97, 0.95)]
            means = [round(base * 0.95, 2) for _ in sample_dates]
            out.append(
                RiverDischargeStationOut(
                    station_id=meta["station_id"],
                    station_name=meta["station_name"],
                    regency_code=meta["regency_code"],
                    regency_name=meta["regency_name"],
                    sub_watershed=meta["sub_watershed"],
                    latitude=meta["latitude"],
                    longitude=meta["longitude"],
                    current_discharge_m3s=series[2],
                    mean_discharge_m3s=means[2],
                    peak_forecast_m3s=max(series[2:]),
                    ratio_to_mean=round(series[2] / means[2], 2),
                    trend="stabil",
                    status="normal",
                    dates=sample_dates,
                    discharge_series=series,
                    mean_series=means,
                    source="Fallback Deterministik (Offline Mode)",
                )
            )
        return out

    def _fallback_sentinel_scenes(self) -> list[SentinelSceneOut]:
        return [
            SentinelSceneOut(
                scene_id="S2A_MSIL2A_OFFLINE_SNAPSHOT_T48MVC",
                acquired_at=now_iso(),
                cloud_cover_pct=72.4,
                platform="SENTINEL-2A",
                usable_for_ndti=False,
                note="Mode offline/fallback — jalankan sinkronisasi internet untuk metadata STAC terbaru.",
            )
        ]

    def _build_fallback_bundle(self) -> LivePublicFeedBundleOut:
        return LivePublicFeedBundleOut(
            province="Provinsi Jambi",
            fetched_at=now_iso(),
            cache_ttl_seconds=self.cache_ttl_seconds,
            sources=[
                PublicSourceStatusOut(
                    id="open-meteo-weather",
                    name="Open-Meteo Weather Forecast",
                    provider="Open-Meteo",
                    endpoint="https://api.open-meteo.com/v1/forecast",
                    status="fallback",
                    requires_api_key=False,
                    license="CC BY 4.0",
                    note="Mode offline/uji lokal aktif.",
                )
            ],
            regencies_env=self._merge_regency_environment([], False, [], False),
            river_discharge=self._fallback_river_discharge(),
            bmkg=BmkgFeedOut(
                status="fallback",
                location_label="Telanaipura, Kota Jambi",
                adm4_code="15.71.01.1001",
                forecasts=[],
                latest_earthquakes=[],
            ),
            natural_events=[],
            sentinel_scenes=self._fallback_sentinel_scenes(),
        )
