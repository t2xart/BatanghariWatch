"""
Privacy-by-Design utilities for BatanghariWatch.

1. Spatial fuzzing (~1.1 km deterministic grid cell) agar koordinat persis pelapor
   di area rawan PETI/pembakaran lahan tidak pernah terekspos ke endpoint publik.
2. EXIF stripping memakai Pillow untuk menghapus GPS kamera, model HP, dan metadata
   identitas perangkat dari foto laporan yang dikirim melalui PWA.
"""

from __future__ import annotations

import base64
import io
import math
from typing import Tuple

from PIL import Image

# 0.01 derajat lintang/bujur di sekitar ekuator (Jambi ~1.6°S) ≈ 1.11 km
PUBLIC_GRID_STEP_DEG = 0.01


def fuzz_coordinates_to_public_grid(lat: float, lon: float) -> Tuple[float, float, str]:
    """
    Memetakan koordinat presisi ke pusat sel grid ~1.1 km untuk keamanan pelapor publik.
    Mengembalikan (public_lat, public_lon, public_grid_id).
    """
    lat_cell = math.floor(lat / PUBLIC_GRID_STEP_DEG)
    lon_cell = math.floor(lon / PUBLIC_GRID_STEP_DEG)
    public_lat = round((lat_cell + 0.5) * PUBLIC_GRID_STEP_DEG, 4)
    public_lon = round((lon_cell + 0.5) * PUBLIC_GRID_STEP_DEG, 4)
    grid_id = f"JMB1K_{lat_cell}_{lon_cell}"
    return public_lat, public_lon, grid_id


def strip_exif_from_base64_image(data_url_or_b64: str) -> Tuple[str, bool]:
    """
    Menerima gambar base64 (dengan atau tanpa prefix data:image/...), menghapus seluruh
    metadata EXIF dengan merender ulang piksel ke WebP/JPEG bersih, lalu mengembalikan
    (clean_base64_preview, exif_stripped=True).
    """
    raw_b64 = data_url_or_b64.split(",", 1)[1] if "," in data_url_or_b64 else data_url_or_b64
    image_bytes = base64.b64decode(raw_b64)
    with Image.open(io.BytesIO(image_bytes)) as img:
        rgb_img = img.convert("RGB")
        # Batasi dimensi maksimal agar ringan di jaringan 2G/3G
        rgb_img.thumbnail((1024, 1024))
        out_buf = io.BytesIO()
        rgb_img.save(out_buf, format="JPEG", quality=75, optimize=True)
    cleaned_b64 = base64.b64encode(out_buf.getvalue()).decode("ascii")
    return f"data:image/jpeg;base64,{cleaned_b64}", True
