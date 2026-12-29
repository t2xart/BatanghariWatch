from __future__ import annotations

import base64
import io
from pathlib import Path
from uuid import uuid4

from fastapi.testclient import TestClient
from PIL import Image

from app.core.privacy import fuzz_coordinates_to_public_grid, strip_exif_from_base64_image
from app.main import create_app
from app.services.public_apis import classify_ispu_pm25


def make_client(tmp_path: Path, enable_live: bool = False) -> TestClient:
    db_file = tmp_path / "test_batanghari.db"
    app = create_app(sqlite_path=str(db_file), enable_live_public_apis=enable_live)
    return TestClient(app)


def test_health_and_eleven_jambi_regencies(tmp_path: Path) -> None:
    client = make_client(tmp_path)
    health = client.get("/api/v1/health")
    assert health.status_code == 200
    body = health.json()
    assert body["status"] == "ok"
    assert body["version"] == "1.2.0"

    regencies = client.get("/api/v1/regencies")
    assert regencies.status_code == 200
    data = regencies.json()
    assert len(data) == 11
    names = {r["regency_name"] for r in data}
    assert "Kabupaten Kerinci" in names
    assert "Kabupaten Tanjung Jabung Timur" in names
    assert "Kota Jambi" in names
    assert "Kota Sungai Penuh" in names


def test_hotspots_and_turbidity_geojson_and_cloud_honesty(tmp_path: Path) -> None:
    client = make_client(tmp_path)
    hs_resp = client.get("/api/v1/hotspots.geojson?peat_only=true")
    assert hs_resp.status_code == 200
    hs_body = hs_resp.json()
    assert hs_body["type"] == "FeatureCollection"
    assert len(hs_body["features"]) >= 1
    assert all(f["properties"]["in_peatland"] is True for f in hs_body["features"])

    turb_resp = client.get("/api/v1/watershed/turbidity.geojson")
    assert turb_resp.status_code == 200
    turb_features = turb_resp.json()["features"]
    cloud_segs = [f for f in turb_features if f["properties"]["status"] == "cloud_obscured"]
    assert len(cloud_segs) == 1
    assert cloud_segs[0]["properties"]["ndti_mean"] is None


def test_offline_idempotent_report_payload_hash_guard_and_spatial_fuzzing(tmp_path: Path) -> None:
    client = make_client(tmp_path)
    report_uuid = str(uuid4())
    exact_lat = -1.72487
    exact_lon = 103.84391

    payload = {
        "id": report_uuid,
        "client_created_at": "2026-12-29T05:00:00Z",
        "category": "peat_fire",
        "severity": 5,
        "latitude": exact_lat,
        "longitude": exact_lon,
        "description": "Titik asap tebal di kanal gambut Sungai Gelam, butuh bantuan pompa.",
        "reporter_tier": "verified_mpa",
    }

    r1 = client.post("/api/v1/reports", json=payload, headers={"Idempotency-Key": report_uuid})
    assert r1.status_code == 201
    body1 = r1.json()
    assert body1["duplicate_ignored"] is False
    assert body1["exif_stripped"] is True
    assert body1["public_lat"] != exact_lat
    assert body1["public_lon"] != exact_lon

    # Retry identik -> idempoten (replay)
    r2 = client.post("/api/v1/reports", json=payload, headers={"Idempotency-Key": report_uuid})
    assert r2.status_code == 201
    assert r2.json()["duplicate_ignored"] is True

    # Reuse Idempotency-Key dengan isi berbeda -> wajib ditolak 422 IDEMPOTENCY_KEY_REUSED
    mutated = {**payload, "description": "Payload diubah tapi pakai idempotency key lama."}
    r3 = client.post("/api/v1/reports", json=mutated, headers={"Idempotency-Key": report_uuid})
    assert r3.status_code == 422
    err = r3.json()
    assert err["error"]["code"] == "IDEMPOTENCY_KEY_REUSED"


def test_reject_coordinates_outside_jambi_with_consistent_error_envelope(tmp_path: Path) -> None:
    client = make_client(tmp_path)
    bad_payload = {
        "id": str(uuid4()),
        "client_created_at": "2026-12-29T05:00:00Z",
        "category": "smoke",
        "severity": 2,
        "latitude": -6.2000,  # Jakarta — di luar Provinsi Jambi
        "longitude": 106.8167,
        "description": "Pengujian koordinat di luar batas Provinsi Jambi.",
    }
    resp = client.post("/api/v1/reports", json=bad_payload)
    assert resp.status_code == 422
    err = resp.json()
    assert "error" in err
    assert err["error"]["code"] == "VALIDATION_ERROR"


def test_paginated_reports_endpoint(tmp_path: Path) -> None:
    client = make_client(tmp_path)
    resp = client.get("/api/v1/reports?page=1&pageSize=2")
    assert resp.status_code == 200
    body = resp.json()
    assert len(body["data"]) == 2
    assert body["pagination"]["page"] == 1
    assert body["pagination"]["pageSize"] == 2
    assert body["pagination"]["totalItems"] >= 3
    assert body["pagination"]["totalPages"] >= 2


def test_live_public_feeds_contract(tmp_path: Path) -> None:
    client = make_client(tmp_path, enable_live=False)
    resp = client.get("/api/v1/live/public-feeds")
    assert resp.status_code == 200
    body = resp.json()
    assert body["province"] == "Provinsi Jambi"
    assert len(body["regencies_env"]) == 11
    assert len(body["river_discharge"]) == 6
    assert len(body["sentinel_scenes"]) >= 1

    env_kjb = client.get("/api/v1/live/environment?regency_code=1571")
    assert env_kjb.status_code == 200
    assert len(env_kjb.json()) == 1
    assert env_kjb.json()[0]["regency_name"] == "Kota Jambi"


def test_ispu_pm25_classification() -> None:
    assert classify_ispu_pm25(8.0)[0] == "Baik"
    assert classify_ispu_pm25(35.0)[0] == "Sedang"
    assert classify_ispu_pm25(95.0)[0] == "Tidak Sehat"
    assert classify_ispu_pm25(190.0)[0] == "Sangat Tidak Sehat"
    assert classify_ispu_pm25(300.0)[0] == "Berbahaya"


def test_exif_stripping_removes_metadata() -> None:
    img = Image.new("RGB", (64, 64), color=(180, 90, 40))
    exif = img.getexif()
    exif[0x010F] = "SecretPhoneBrand"
    exif[0x0110] = "SecretModelX"
    raw_buf = io.BytesIO()
    img.save(raw_buf, format="JPEG", exif=exif)
    b64_in = base64.b64encode(raw_buf.getvalue()).decode("ascii")

    cleaned_data_url, stripped = strip_exif_from_base64_image(b64_in)
    assert stripped is True
    cleaned_bytes = base64.b64decode(cleaned_data_url.split(",", 1)[1])
    with Image.open(io.BytesIO(cleaned_bytes)) as clean_img:
        assert len(clean_img.getexif()) == 0


def test_satu_data_metadata_catalog(tmp_path: Path) -> None:
    client = make_client(tmp_path)
    resp = client.get("/api/v1/metadata/satudata")
    assert resp.status_code == 200
    body = resp.json()
    assert body["@type"] == "DataCatalog"
    assert len(body["dataset"]) >= 8


def test_public_grid_fuzzing_is_deterministic() -> None:
    lat1, lon1, gid1 = fuzz_coordinates_to_public_grid(-1.6123, 103.6145)
    lat2, lon2, gid2 = fuzz_coordinates_to_public_grid(-1.6189, 103.6192)
    assert gid1 == gid2
    assert (lat1, lon1) == (lat2, lon2)
