from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

# Bounding box geografis Provinsi Jambi
JAMBI_MIN_LAT = -2.85
JAMBI_MAX_LAT = -0.65
JAMBI_MIN_LON = 101.05
JAMBI_MAX_LON = 104.75


@dataclass(frozen=True)
class Settings:
    app_name: str = "BatanghariWatch Open API"
    app_version: str = "1.2.0"
    database_url: str = os.getenv("DATABASE_URL", "")
    sqlite_path: str = os.getenv(
        "SQLITE_PATH",
        str(Path(__file__).resolve().parents[2] / "data" / "batanghari_local.db"),
    )
    cors_origins_raw: str = os.getenv(
        "CORS_ORIGINS",
        "http://localhost:3000,http://127.0.0.1:3000",
    )
    public_api_cache_ttl_seconds: int = int(os.getenv("PUBLIC_API_CACHE_TTL_SECONDS", "600"))
    enable_live_public_apis: bool = os.getenv("ENABLE_LIVE_PUBLIC_APIS", "true").lower() not in {
        "0",
        "false",
        "no",
    }

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip() for o in self.cors_origins_raw.split(",") if o.strip()]


settings = Settings()
