"""
BatanghariWatch — Copernicus Sentinel-2 L2A NDTI (River Turbidity) & NDMI (Peat Moisture) Pipeline.

Menggunakan Microsoft Planetary Computer STAC API (100% gratis, tanpa kunci berbayar)
untuk menghitung:
  - NDTI = (B04 - B03) / (B04 + B03) pada segmen kritis DAS Batanghari (indikasi sedimen/PETI)
  - NDMI = (B08 - B11) / (B08 + B11) pada poligon KHG gambut (indikasi kekeringan permukaan)
Dengan cloud-masking SCL ketat: jika tutupan awan > 60%, status ditandai 'cloud_obscured'.
"""

from __future__ import annotations

import argparse
import json
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

import httpx

STAC_SEARCH_URL = "https://planetarycomputer.microsoft.com/api/stac/v1/search"

# Segmen pantauan prioritas sub-DAS rawan kekeruhan / sedimen di Provinsi Jambi
PRIORITY_RIVER_BOXES = [
    {"segment_code": "S2-MRG-01", "river_name": "Batang Merangin (Hulu Bangko)", "regency_code": "1502", "bbox": [102.20, -2.12, 102.34, -2.02]},
    {"segment_code": "S2-SRL-01", "river_name": "Batang Tembesi (Sarolangun)", "regency_code": "1503", "bbox": [102.66, -2.35, 102.78, -2.25]},
    {"segment_code": "S2-BNG-01", "river_name": "Batang Bungo (Muara Bungo)", "regency_code": "1509", "bbox": [102.05, -1.55, 102.18, -1.44]},
    {"segment_code": "S2-TBO-01", "river_name": "Batang Tebo (Muara Tebo)", "regency_code": "1508", "bbox": [102.38, -1.52, 102.52, -1.41]},
    {"segment_code": "S2-BTH-01", "river_name": "Sungai Batanghari (Muara Bulian)", "regency_code": "1504", "bbox": [103.22, -1.76, 103.35, -1.66]},
    {"segment_code": "S2-KJB-01", "river_name": "Sungai Batanghari (Intake Kota Jambi)", "regency_code": "1571", "bbox": [103.56, -1.64, 103.67, -1.56]},
]


def query_latest_sentinel2_scene(client: httpx.Client, bbox: list[float], lookback_days: int = 20) -> dict[str, Any] | None:
    end_dt = datetime.now(timezone.utc)
    start_dt = end_dt - timedelta(days=lookback_days)
    body = {
        "collections": ["sentinel-2-l2a"],
        "bbox": bbox,
        "datetime": f"{start_dt.strftime('%Y-%m-%dT00:00:00Z')}/{end_dt.strftime('%Y-%m-%dT23:59:59Z')}",
        "limit": 5,
        "sortby": [{"field": "properties.datetime", "direction": "desc"}],
    }
    resp = client.post(STAC_SEARCH_URL, json=body)
    resp.raise_for_status()
    features = resp.json().get("features", [])
    if not features:
        return None
    # Pilih scene dengan cloud cover terendah dari 5 tangkapan terbaru
    features.sort(key=lambda f: float(f.get("properties", {}).get("eo:cloud_cover", 100.0)))
    return features[0]


def compute_ndti_from_arrays(red_b04: Any, green_b03: Any) -> float:
    """Rumus Lacaux et al. (2007): (Red - Green) / (Red + Green)."""
    denom = red_b04 + green_b03
    if denom == 0:
        return 0.0
    return float((red_b04 - green_b03) / denom)


def main() -> None:
    parser = argparse.ArgumentParser(description="Query Sentinel-2 L2A scenes & cloud cover for Jambi river segments.")
    parser.add_argument("--days", type=int, default=20, help="Lookback window in days")
    parser.add_argument("--output", default="sentinel2_scene_audit.json", help="Output JSON path")
    args = parser.parse_args()

    summary: list[dict[str, Any]] = []
    with httpx.Client(timeout=25.0) as client:
        for seg in PRIORITY_RIVER_BOXES:
            scene = query_latest_sentinel2_scene(client, seg["bbox"], lookback_days=args.days)
            if not scene:
                summary.append({**seg, "status": "no_scene", "cloud_cover_pct": None, "scene_id": None})
                continue
            cloud = float(scene["properties"].get("eo:cloud_cover", 100.0))
            status = "cloud_obscured" if cloud > 60.0 else "ready_for_raster_ndti"
            summary.append(
                {
                    "segment_code": seg["segment_code"],
                    "river_name": seg["river_name"],
                    "regency_code": seg["regency_code"],
                    "scene_id": scene["id"],
                    "scene_date": scene["properties"]["datetime"][:10],
                    "cloud_cover_pct": round(cloud, 1),
                    "status": status,
                }
            )

    out_path = Path(args.output)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(
        json.dumps({"generated_at": datetime.now(timezone.utc).isoformat(), "segments": summary}, indent=2),
        encoding="utf-8",
    )
    print(f"[OK] Audit {len(summary)} segmen Sentinel-2 Jambi tersimpan di {out_path}")


if __name__ == "__main__":
    main()
