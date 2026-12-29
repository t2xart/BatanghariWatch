from __future__ import annotations

import math
from typing import Any

from fastapi import APIRouter, Header, HTTPException, Query, Request, status

from app.adapters.base import BwsAwlrStubAdapter, SipalagaStubAdapter
from app.models.schemas import (
    BmkgFeedOut,
    CitizenReportCreate,
    CitizenReportOut,
    FloodRiskStation,
    GeoJsonFeatureCollection,
    JambiSummaryOut,
    LivePublicFeedBundleOut,
    NaturalEventOut,
    PaginatedReportsOut,
    PaginationMeta,
    RegencyEnvironmentOut,
    RegencyOut,
    RiverDischargeStationOut,
    SentinelSceneOut,
)
from app.services.public_apis import PublicApiAggregator
from app.services.repository import IdempotencyKeyConflictError, ReportRepository
from app.services.seed_data import (
    REGENCIES,
    REGENCY_BY_CODE,
    SEED_TURBIDITY_SEGMENTS,
    load_flood_stations,
    load_hotspots,
    now_iso,
)

router = APIRouter(prefix="/api/v1", tags=["BatanghariWatch v1"])


def get_repo(request: Request) -> ReportRepository:
    return request.app.state.report_repo


def get_aggregator(request: Request) -> PublicApiAggregator:
    return request.app.state.public_api_aggregator


@router.get("/health")
def health_check(request: Request) -> dict[str, Any]:
    aggregator = get_aggregator(request)
    return {
        "status": "ok",
        "service": "batanghari-watch-api",
        "version": request.app.version,
        "storage_mode": "sqlite_zero_docker" if not request.app.state.database_url else "postgis",
        "live_public_apis_enabled": aggregator.enabled,
        "cache_ttl_seconds": aggregator.cache_ttl_seconds,
        "external_adapters": [
            BwsAwlrStubAdapter().status(),
            SipalagaStubAdapter().status(),
        ],
        "timestamp": now_iso(),
    }


@router.get("/regencies", response_model=list[RegencyOut])
def list_regencies() -> list[RegencyOut]:
    return [RegencyOut(**r) for r in REGENCIES]


@router.get("/live/public-feeds", response_model=LivePublicFeedBundleOut, tags=["Live Public APIs"])
def get_live_public_feeds(
    request: Request,
    refresh: bool = Query(default=False, description="Paksa penyegaran cache TTL dari API publik internet"),
) -> LivePublicFeedBundleOut:
    return get_aggregator(request).get_bundle(force_refresh=refresh)


@router.get("/live/environment", response_model=list[RegencyEnvironmentOut], tags=["Live Public APIs"])
def get_live_environment(
    request: Request,
    regency_code: str | None = Query(default=None, description="Kode Kemendagri/BPS Kab/Kota (1501..1572)"),
) -> list[RegencyEnvironmentOut]:
    bundle = get_aggregator(request).get_bundle()
    items = bundle.regencies_env
    if regency_code:
        items = [r for r in items if r.regency_code == regency_code]
    return items


@router.get("/live/river-discharge", response_model=list[RiverDischargeStationOut], tags=["Live Public APIs"])
def get_live_river_discharge(
    request: Request,
    regency_code: str | None = Query(default=None),
) -> list[RiverDischargeStationOut]:
    bundle = get_aggregator(request).get_bundle()
    items = bundle.river_discharge
    if regency_code:
        items = [s for s in items if s.regency_code == regency_code]
    return items


@router.get("/live/bmkg", response_model=BmkgFeedOut, tags=["Live Public APIs"])
def get_live_bmkg(request: Request) -> BmkgFeedOut:
    return get_aggregator(request).get_bundle().bmkg


@router.get("/live/natural-events", response_model=list[NaturalEventOut], tags=["Live Public APIs"])
def get_live_natural_events(request: Request) -> list[NaturalEventOut]:
    return get_aggregator(request).get_bundle().natural_events


@router.get("/live/sentinel2-scenes", response_model=list[SentinelSceneOut], tags=["Live Public APIs"])
def get_live_sentinel2_scenes(request: Request) -> list[SentinelSceneOut]:
    return get_aggregator(request).get_bundle().sentinel_scenes


@router.get("/summary/jambi", response_model=JambiSummaryOut)
def get_jambi_summary(request: Request) -> JambiSummaryOut:
    hotspots, hs_source = load_hotspots()
    stations, wx_source = load_flood_stations()
    repo = get_repo(request)

    return JambiSummaryOut(
        province="Provinsi Jambi",
        generated_at=now_iso(),
        data_mode=f"Hotspots: {hs_source} | Cuaca: {wx_source} + Live Public APIs",
        total_regencies=len(REGENCIES),
        hotspots_24h=len(hotspots),
        hotspots_in_peatland=sum(1 for h in hotspots if h.get("in_peatland")),
        high_confidence_hotspots=sum(1 for h in hotspots if h.get("confidence") == "high"),
        turbidity_anomaly_segments=sum(1 for s in SEED_TURBIDITY_SEGMENTS if s["status"] == "anomaly_high"),
        turbidity_cloud_obscured_segments=sum(1 for s in SEED_TURBIDITY_SEGMENTS if s["status"] == "cloud_obscured"),
        watersheds_alert_count=sum(1 for w in stations if w["risk_level"] in {"waspada", "siaga", "awas"}),
        citizen_reports_total=repo.count_reports(),
        disclaimer=(
            "Data titik panas (VIIRS), kekeruhan sungai (Sentinel-2 NDTI), kualitas udara CAMS, "
            "dan debit GloFAS adalah indikator biofisik/model terbuka untuk mempercepat kewaspadaan "
            "dan verifikasi lapangan, bukan alat bukti hukum maupun pengukuran laboratorium kadar merkuri (Hg)."
        ),
    )


@router.get("/hotspots.geojson", response_model=GeoJsonFeatureCollection)
def get_hotspots_geojson(
    peat_only: bool = Query(default=False, description="Filter hanya titik panas di zona KHG gambut"),
    regency_code: str | None = Query(default=None, description="Kode Kemendagri/BPS Kab/Kota (1501..1572)"),
) -> GeoJsonFeatureCollection:
    hotspots, source_label = load_hotspots()
    features: list[dict[str, Any]] = []

    for h in hotspots:
        if peat_only and not h.get("in_peatland"):
            continue
        if regency_code and h.get("regency_code") != regency_code:
            continue
        reg_name = REGENCY_BY_CODE.get(h.get("regency_code", ""), {}).get("regency_name", "Provinsi Jambi")
        features.append(
            {
                "type": "Feature",
                "geometry": {
                    "type": "Point",
                    "coordinates": [h["longitude"], h["latitude"]],
                },
                "properties": {
                    "external_id": h["external_id"],
                    "source_sensor": h["source_sensor"],
                    "acq_datetime": h["acq_datetime"],
                    "confidence": h["confidence"],
                    "frp": h["frp"],
                    "in_peatland": h["in_peatland"],
                    "regency_code": h.get("regency_code"),
                    "regency_name": reg_name,
                    "district_name": h.get("district_name"),
                    "village_name": h.get("village_name"),
                    "wind_direction_deg": h.get("wind_direction_deg"),
                    "wind_speed_kmh": h.get("wind_speed_kmh"),
                    "verification_status": h.get("verification_status", "unverified"),
                },
            }
        )

    return GeoJsonFeatureCollection(
        metadata={"source": source_label, "count": len(features), "generated_at": now_iso()},
        features=features,
    )


@router.get("/watershed/turbidity.geojson", response_model=GeoJsonFeatureCollection)
def get_turbidity_geojson(
    regency_code: str | None = Query(default=None),
) -> GeoJsonFeatureCollection:
    features: list[dict[str, Any]] = []
    for seg in SEED_TURBIDITY_SEGMENTS:
        if regency_code and seg["regency_code"] != regency_code:
            continue
        reg_name = REGENCY_BY_CODE.get(seg["regency_code"], {}).get("regency_name", "Provinsi Jambi")
        features.append(
            {
                "type": "Feature",
                "geometry": {
                    "type": "LineString",
                    "coordinates": seg["coordinates"],
                },
                "properties": {
                    "segment_code": seg["segment_code"],
                    "river_name": seg["river_name"],
                    "sub_watershed": seg["sub_watershed"],
                    "regency_code": seg["regency_code"],
                    "regency_name": reg_name,
                    "scene_date": seg["scene_date"],
                    "cloud_cover_pct": seg["cloud_cover_pct"],
                    "status": seg["status"],
                    "ndti_mean": seg["ndti_mean"],
                    "ndti_baseline_30d": seg["ndti_baseline_30d"],
                    "ndti_anomaly_zscore": seg["ndti_anomaly_zscore"],
                    "pdam_downstream_note": seg["pdam_downstream_note"],
                },
            }
        )

    return GeoJsonFeatureCollection(
        metadata={
            "source": "Copernicus Sentinel-2 L2A (NDTI = (B04-B03)/(B04+B03), SCL Cloud Masked)",
            "count": len(features),
            "generated_at": now_iso(),
        },
        features=features,
    )


@router.get("/watershed/flood-risk", response_model=list[FloodRiskStation])
def get_flood_risk(
    regency_code: str | None = Query(default=None),
) -> list[FloodRiskStation]:
    stations, _ = load_flood_stations()
    if regency_code:
        stations = [s for s in stations if s["regency_code"] == regency_code]
    return [FloodRiskStation(**s) for s in stations]


@router.get("/reports", response_model=PaginatedReportsOut)
def list_public_reports_paginated(
    request: Request,
    page: int = Query(default=1, ge=1),
    pageSize: int = Query(default=20, ge=1, le=100),
    regency_code: str | None = Query(default=None),
    category: str | None = Query(default=None),
) -> PaginatedReportsOut:
    repo = get_repo(request)
    total = repo.count_reports(regency_code=regency_code, category=category)
    offset = (page - 1) * pageSize
    items = repo.list_public_reports(
        regency_code=regency_code,
        category=category,
        limit=pageSize,
        offset=offset,
    )
    total_pages = max(1, math.ceil(total / pageSize)) if total > 0 else 1
    return PaginatedReportsOut(
        data=items,
        pagination=PaginationMeta(
            page=page,
            pageSize=pageSize,
            totalItems=total,
            totalPages=total_pages,
        ),
    )


@router.get("/reports.geojson", response_model=GeoJsonFeatureCollection)
def get_public_reports_geojson(
    request: Request,
    regency_code: str | None = Query(default=None),
) -> GeoJsonFeatureCollection:
    repo = get_repo(request)
    reports = repo.list_public_reports(regency_code=regency_code)
    features = [
        {
            "type": "Feature",
            "geometry": {
                "type": "Point",
                # Privacy-by-Design: selalu kembalikan koordinat ter-fuzzing ~1.1 km di endpoint publik
                "coordinates": [r.public_lon, r.public_lat],
            },
            "properties": r.model_dump(),
        }
        for r in reports
    ]
    return GeoJsonFeatureCollection(
        metadata={
            "privacy_policy": "Koordinat publik digeneralisasi ke grid ~1.1 km; EXIF foto dihapus otomatis.",
            "count": len(features),
            "generated_at": now_iso(),
        },
        features=features,
    )


@router.post("/reports", response_model=CitizenReportOut, status_code=status.HTTP_201_CREATED)
def submit_citizen_report(
    payload: CitizenReportCreate,
    request: Request,
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key"),
) -> CitizenReportOut:
    repo = get_repo(request)
    try:
        return repo.create_idempotent(payload, idempotency_key=idempotency_key)
    except IdempotencyKeyConflictError as exc:
        raise HTTPException(
            status_code=422,
            detail={
                "code": "IDEMPOTENCY_KEY_REUSED",
                "message": str(exc),
            },
        ) from exc
    except Exception as exc:  # pragma: no cover - defensive error handling for corrupt base64
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "code": "INVALID_REPORT_PAYLOAD",
                "message": f"Gagal memproses laporan lapangan: {exc}",
            },
        ) from exc


@router.get("/metadata/satudata")
def get_satu_data_metadata() -> dict[str, Any]:
    """Katalog metadata berbasis DCAT/JSON-LD siap ditautkan ke Satu Data Jambi (data.jambiprov.go.id)."""
    return {
        "@context": "https://schema.org",
        "@type": "DataCatalog",
        "name": "BatanghariWatch — Katalog Data Terbuka Multi-Bahaya Provinsi Jambi",
        "description": (
            "Feed GeoJSON & JSON terbuka untuk titik panas gambut (NASA FIRMS VIIRS), "
            "anomali kekeruhan sungai (Sentinel-2 NDTI), kualitas udara & cuaca live (Open-Meteo/CAMS/BMKG), "
            "debit sungai DAS Batanghari (Copernicus GloFAS), kejadian alam (NASA EONET), "
            "dan laporan lapangan terverifikasi MPA/warga."
        ),
        "license": "https://creativecommons.org/licenses/by/4.0/",
        "spatialCoverage": {
            "@type": "Place",
            "name": "Provinsi Jambi, Indonesia",
            "geo": {"@type": "GeoShape", "box": "-2.85 101.05 -0.65 104.75"},
        },
        "dataset": [
            {"name": "Jambi Active Hotspots (VIIRS 375m)", "encodingFormat": "application/geo+json", "contentUrl": "/api/v1/hotspots.geojson"},
            {"name": "DAS Batanghari River Turbidity (Sentinel-2 NDTI)", "encodingFormat": "application/geo+json", "contentUrl": "/api/v1/watershed/turbidity.geojson"},
            {"name": "DAS Batanghari Upstream Rainfall Flood Proxy", "encodingFormat": "application/json", "contentUrl": "/api/v1/watershed/flood-risk"},
            {"name": "Privacy-Preserving Citizen & MPA Field Reports", "encodingFormat": "application/geo+json", "contentUrl": "/api/v1/reports.geojson"},
            {"name": "Live 11-Regency Weather & Air Quality (Open-Meteo / CAMS ISPU)", "encodingFormat": "application/json", "contentUrl": "/api/v1/live/environment"},
            {"name": "DAS Batanghari 9-Day River Discharge (Copernicus GloFAS)", "encodingFormat": "application/json", "contentUrl": "/api/v1/live/river-discharge"},
            {"name": "BMKG Jambi Forecast & TEWS Seismic Feed", "encodingFormat": "application/json", "contentUrl": "/api/v1/live/bmkg"},
            {"name": "NASA EONET v3 Regional Natural Events & Sentinel-2 STAC", "encodingFormat": "application/json", "contentUrl": "/api/v1/live/public-feeds"},
        ],
    }
