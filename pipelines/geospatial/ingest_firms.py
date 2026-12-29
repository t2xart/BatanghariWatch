"""
BatanghariWatch — NASA FIRMS VIIRS 375m Near-Real-Time Hotspot Ingestion Pipeline.

Menarik titik panas aktif untuk bounding box Provinsi Jambi (101.1E - 104.7E, 2.8S - 0.7S)
dari NASA FIRMS Open API (https://firms.modaps.eosdis.nasa.gov/api/area/).
Membutuhkan variabel lingkungan NASA_FIRMS_MAP_KEY (gratis). Jika belum diset,
skrip keluar dengan pesan jelas tanpa menghasilkan data palsu.
"""

from __future__ import annotations

import argparse
import csv
import io
import json
import os
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import httpx

# Bounding box Provinsi Jambi: west,south,east,north
JAMBI_BBOX = "101.1,-2.8,104.7,-0.7"
DEFAULT_SOURCE = "VIIRS_SNPP_NRT"

# Zona perkiraan Kesatuan Hidrologis Gambut (KHG) utama Jambi untuk penandaan cepat
# (pada mode produksi PostGIS, gunakan ST_Intersects terhadap poligon KHG resmi).
PEATLAND_BOXES = [
    {"name": "KHG Tanjabtim (Berbak-Sadu)", "w": 103.65, "s": -1.55, "e": 104.55, "n": -0.95},
    {"name": "KHG Muaro Jambi (Sungai Gelam-Kumpeh)", "w": 103.60, "s": -1.85, "e": 104.15, "n": -1.45},
    {"name": "KHG Tanjabbar (Betara-Bram Itam)", "w": 103.10, "s": -1.35, "e": 103.65, "n": -0.75},
]


def is_in_peatland_approx(lat: float, lon: float) -> bool:
    return any(
        box["w"] <= lon <= box["e"] and box["s"] <= lat <= box["n"]
        for box in PEATLAND_BOXES
    )


def fetch_firms_hotspots(
    map_key: str,
    source: str = DEFAULT_SOURCE,
    day_range: int = 1,
) -> list[dict[str, Any]]:
    url = f"https://firms.modaps.eosdis.nasa.gov/api/area/csv/{map_key}/{source}/{JAMBI_BBOX}/{day_range}"
    with httpx.Client(timeout=30.0) as client:
        resp = client.get(url)
        resp.raise_for_status()

    reader = csv.DictReader(io.StringIO(resp.text))
    records: list[dict[str, Any]] = []
    for row in reader:
        lat = float(row["latitude"])
        lon = float(row["longitude"])
        acq_date = row.get("acq_date", "")
        acq_time = row.get("acq_time", "0000").zfill(4)
        acq_iso = f"{acq_date}T{acq_time[:2]}:{acq_time[2:]}:00Z"
        confidence_raw = (row.get("confidence") or "n").lower()
        confidence_map = {"l": "low", "n": "nominal", "h": "high"}
        confidence = confidence_map.get(confidence_raw, confidence_raw)
        frp = float(row.get("frp") or 0.0)
        external_id = f"{source}_{acq_date}_{acq_time}_{lat:.4f}_{lon:.4f}"

        records.append(
            {
                "external_id": external_id,
                "source_sensor": source,
                "acq_datetime": acq_iso,
                "latitude": lat,
                "longitude": lon,
                "confidence": confidence,
                "frp": frp,
                "in_peatland": is_in_peatland_approx(lat, lon),
                "verification_status": "unverified",
            }
        )
    return records


def main() -> None:
    parser = argparse.ArgumentParser(description="Ingest NASA FIRMS VIIRS hotspots for Jambi Province.")
    parser.add_argument("--source", default=DEFAULT_SOURCE, help="FIRMS sensor source (default: VIIRS_SNPP_NRT)")
    parser.add_argument("--days", type=int, default=1, choices=range(1, 6), help="Day range 1-5")
    parser.add_argument("--output", default="live_hotspots.json", help="Output JSON path")
    args = parser.parse_args()

    map_key = os.getenv("NASA_FIRMS_MAP_KEY", "").strip()
    if not map_key:
        print(
            "[SKIP] NASA_FIRMS_MAP_KEY belum diset. Daftar gratis di "
            "https://firms.modaps.eosdis.nasa.gov/api/area/ lalu set env NASA_FIRMS_MAP_KEY."
        )
        return

    records = fetch_firms_hotspots(map_key=map_key, source=args.source, day_range=args.days)
    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "source": f"NASA FIRMS {args.source}",
        "bbox": JAMBI_BBOX,
        "count": len(records),
        "hotspots": records,
    }
    out_path = Path(args.output)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(f"[OK] Tersimpan {len(records)} titik panas ke {out_path}")


if __name__ == "__main__":
    main()
