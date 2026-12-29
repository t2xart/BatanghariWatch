"""
Persistence repository untuk laporan lapangan offline-first warga/MPA.
Mendukung mode lokal Zero-Docker (SQLite3) dengan deduplikasi idempoten berbasis UUIDv4
dan penjagaan payload-hash (Idempotency-Key guard).
"""

from __future__ import annotations

import hashlib
import json
import sqlite3
from pathlib import Path
from typing import Any

from app.core.privacy import fuzz_coordinates_to_public_grid, strip_exif_from_base64_image
from app.models.schemas import CitizenReportCreate, CitizenReportOut
from app.services.seed_data import REGENCY_BY_CODE, infer_nearest_regency, now_iso


class IdempotencyKeyConflictError(Exception):
    """Dilempar jika UUID/Idempotency-Key yang sama dikirim ulang dengan payload berbeda."""


def compute_report_payload_hash(payload: CitizenReportCreate) -> str:
    canonical = {
        "category": payload.category,
        "severity": payload.severity,
        "latitude": round(payload.latitude, 5),
        "longitude": round(payload.longitude, 5),
        "regency_code": payload.regency_code or "",
        "water_level_cm": payload.water_level_cm,
        "description": payload.description,
        "reporter_tier": payload.reporter_tier,
    }
    raw = json.dumps(canonical, sort_keys=True, ensure_ascii=False).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()


class ReportRepository:
    def __init__(self, sqlite_path: str) -> None:
        self.sqlite_path = Path(sqlite_path)
        self.sqlite_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_db()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.sqlite_path)
        conn.row_factory = sqlite3.Row
        return conn

    def _init_db(self) -> None:
        with self._connect() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS citizen_reports (
                    id TEXT PRIMARY KEY,
                    client_created_at TEXT NOT NULL,
                    synced_at TEXT NOT NULL,
                    category TEXT NOT NULL,
                    severity INTEGER NOT NULL,
                    regency_code TEXT NOT NULL,
                    water_level_cm INTEGER,
                    description TEXT NOT NULL,
                    photo_clean_b64 TEXT,
                    exif_stripped INTEGER NOT NULL DEFAULT 1,
                    reporter_tier TEXT NOT NULL DEFAULT 'public',
                    verification_status TEXT NOT NULL DEFAULT 'pending',
                    public_grid_id TEXT NOT NULL,
                    public_lat REAL NOT NULL,
                    public_lon REAL NOT NULL,
                    exact_lat REAL NOT NULL,
                    exact_lon REAL NOT NULL,
                    request_hash TEXT
                )
                """
            )
            # Migrasi aman untuk database SQLite lama yang belum memiliki kolom request_hash
            cols = {row["name"] for row in conn.execute("PRAGMA table_info(citizen_reports)").fetchall()}
            if "request_hash" not in cols:
                conn.execute("ALTER TABLE citizen_reports ADD COLUMN request_hash TEXT")

            count = conn.execute("SELECT COUNT(*) FROM citizen_reports").fetchone()[0]
            if count == 0:
                self._seed_initial_reports(conn)

    def _seed_initial_reports(self, conn: sqlite3.Connection) -> None:
        seed_rows = [
            {
                "id": "11111111-1111-4111-8111-111111111101",
                "client_created_at": "2026-12-29T03:35:00+00:00",
                "synced_at": "2026-12-29T03:40:00+00:00",
                "category": "peat_fire",
                "severity": 4,
                "regency_code": "1505",
                "water_level_cm": None,
                "description": "MPA Sungai Gelam mengonfirmasi asap putih tipis dari lahan gambut; tim darat bergerak ke sekat kanal terdekat.",
                "reporter_tier": "verified_mpa",
                "verification_status": "verified",
                "lat": -1.7241,
                "lon": 103.8412,
            },
            {
                "id": "11111111-1111-4111-8111-111111111102",
                "client_created_at": "2026-12-29T02:15:00+00:00",
                "synced_at": "2026-12-29T02:25:00+00:00",
                "category": "river_turbidity",
                "severity": 4,
                "regency_code": "1502",
                "water_level_cm": None,
                "description": "Air Batang Merangin berubah cokelat pekat sejak subuh; warga bantaran melaporkan kekeruhan tinggi.",
                "reporter_tier": "public",
                "verification_status": "pending",
                "lat": -2.0684,
                "lon": 102.2711,
            },
            {
                "id": "11111111-1111-4111-8111-111111111103",
                "client_created_at": "2026-12-29T01:10:00+00:00",
                "synced_at": "2026-12-29T01:12:00+00:00",
                "category": "flood_level",
                "severity": 3,
                "regency_code": "1509",
                "water_level_cm": 285,
                "description": "Papan duga jembatan hulu Batang Bungo naik +35 cm setelah hujan lebat semalam.",
                "reporter_tier": "verified_mpa",
                "verification_status": "verified",
                "lat": -1.4942,
                "lon": 102.1185,
            },
        ]
        for row in seed_rows:
            p_lat, p_lon, grid_id = fuzz_coordinates_to_public_grid(row["lat"], row["lon"])
            conn.execute(
                """
                INSERT OR IGNORE INTO citizen_reports (
                    id, client_created_at, synced_at, category, severity, regency_code,
                    water_level_cm, description, photo_clean_b64, exif_stripped,
                    reporter_tier, verification_status, public_grid_id, public_lat,
                    public_lon, exact_lat, exact_lon, request_hash
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, 1, ?, ?, ?, ?, ?, ?, ?, NULL)
                """,
                (
                    row["id"],
                    row["client_created_at"],
                    row["synced_at"],
                    row["category"],
                    row["severity"],
                    row["regency_code"],
                    row["water_level_cm"],
                    row["description"],
                    row["reporter_tier"],
                    row["verification_status"],
                    grid_id,
                    p_lat,
                    p_lon,
                    row["lat"],
                    row["lon"],
                ),
            )

    def _row_to_out(self, row: sqlite3.Row, duplicate_ignored: bool = False) -> CitizenReportOut:
        reg = REGENCY_BY_CODE.get(row["regency_code"], {"regency_name": "Provinsi Jambi"})
        return CitizenReportOut(
            id=row["id"],
            client_created_at=row["client_created_at"],
            synced_at=row["synced_at"],
            category=row["category"],
            severity=row["severity"],
            regency_code=row["regency_code"],
            regency_name=reg["regency_name"],
            water_level_cm=row["water_level_cm"],
            description=row["description"],
            exif_stripped=bool(row["exif_stripped"]),
            has_photo=bool(row["photo_clean_b64"]),
            reporter_tier=row["reporter_tier"],
            verification_status=row["verification_status"],
            public_grid_id=row["public_grid_id"],
            public_lat=row["public_lat"],
            public_lon=row["public_lon"],
            duplicate_ignored=duplicate_ignored,
        )

    def create_idempotent(
        self,
        payload: CitizenReportCreate,
        idempotency_key: str | None = None,
    ) -> CitizenReportOut:
        report_id = (idempotency_key or str(payload.id)).strip()
        req_hash = compute_report_payload_hash(payload)

        reg = (
            REGENCY_BY_CODE.get(payload.regency_code)
            if payload.regency_code
            else None
        ) or infer_nearest_regency(payload.latitude, payload.longitude)

        public_lat, public_lon, grid_id = fuzz_coordinates_to_public_grid(
            payload.latitude, payload.longitude
        )

        cleaned_photo: str | None = None
        exif_stripped = True
        if payload.photo_base64:
            cleaned_photo, exif_stripped = strip_exif_from_base64_image(payload.photo_base64)

        synced_at = now_iso()
        with self._connect() as conn:
            try:
                # Klaim atomik berbasis PRIMARY KEY (mencegah race condition TOCTOU)
                conn.execute(
                    """
                    INSERT INTO citizen_reports (
                        id, client_created_at, synced_at, category, severity, regency_code,
                        water_level_cm, description, photo_clean_b64, exif_stripped,
                        reporter_tier, verification_status, public_grid_id, public_lat,
                        public_lon, exact_lat, exact_lon, request_hash
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        report_id,
                        payload.client_created_at.isoformat(),
                        synced_at,
                        payload.category,
                        payload.severity,
                        reg["regency_code"],
                        payload.water_level_cm,
                        payload.description,
                        cleaned_photo,
                        int(exif_stripped),
                        payload.reporter_tier,
                        grid_id,
                        public_lat,
                        public_lon,
                        payload.latitude,
                        payload.longitude,
                        req_hash,
                    ),
                )
                created = conn.execute(
                    "SELECT * FROM citizen_reports WHERE id = ?",
                    (report_id,),
                ).fetchone()
                return self._row_to_out(created, duplicate_ignored=False)
            except sqlite3.IntegrityError:
                existing = conn.execute(
                    "SELECT * FROM citizen_reports WHERE id = ?",
                    (report_id,),
                ).fetchone()
                if existing and existing["request_hash"] and existing["request_hash"] != req_hash:
                    raise IdempotencyKeyConflictError(
                        "Idempotency-Key / UUID laporan telah digunakan dengan isi payload yang berbeda."
                    )
                return self._row_to_out(existing, duplicate_ignored=True)

    def list_public_reports(
        self,
        regency_code: str | None = None,
        category: str | None = None,
        limit: int = 100,
        offset: int = 0,
    ) -> list[CitizenReportOut]:
        clauses: list[str] = []
        params: list[Any] = []
        if regency_code:
            clauses.append("regency_code = ?")
            params.append(regency_code)
        if category:
            clauses.append("category = ?")
            params.append(category)

        where_sql = f" WHERE {' AND '.join(clauses)}" if clauses else ""
        query = f"SELECT * FROM citizen_reports{where_sql} ORDER BY synced_at DESC LIMIT ? OFFSET ?"
        params.extend([limit, offset])

        with self._connect() as conn:
            rows = conn.execute(query, params).fetchall()
        return [self._row_to_out(r) for r in rows]

    def count_reports(self, regency_code: str | None = None, category: str | None = None) -> int:
        clauses: list[str] = []
        params: list[Any] = []
        if regency_code:
            clauses.append("regency_code = ?")
            params.append(regency_code)
        if category:
            clauses.append("category = ?")
            params.append(category)

        where_sql = f" WHERE {' AND '.join(clauses)}" if clauses else ""
        with self._connect() as conn:
            return int(conn.execute(f"SELECT COUNT(*) FROM citizen_reports{where_sql}", params).fetchone()[0])
