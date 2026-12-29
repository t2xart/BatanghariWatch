"""
Pluggable External Data Adapters (Phase 2 MoU Ready).

Menunjukkan secara jujur pemisahan antara sumber data Tier-1 (terbuka Hari-1)
dengan sumber Tier-2/3 (PADAMARAN BWS Sumatera VI & SIPALAGA BRGM) yang
memerlukan permohonan PPID atau MoU resmi instansi.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Any


class ExternalDataAdapter(ABC):
    name: str
    access_tier: str

    @abstractmethod
    def status(self) -> dict[str, Any]:
        raise NotImplementedError


class BwsAwlrStubAdapter(ExternalDataAdapter):
    name = "PADAMARAN BWS Sumatera VI (AWLR TMA Sungai Batanghari)"
    access_tier = "tier_2_requires_ppid_or_mou"

    def status(self) -> dict[str, Any]:
        return {
            "adapter": self.name,
            "connected": False,
            "access_tier": self.access_tier,
            "fallback_active": "Open-Meteo upstream rainfall proxy + citizen staff-gauge reports",
        }


class SipalagaStubAdapter(ExternalDataAdapter):
    name = "SIPALAGA BRGM (Telemetri Tinggi Muka Air Gambut)"
    access_tier = "tier_2_requires_ppid_or_mou"

    def status(self) -> dict[str, Any]:
        return {
            "adapter": self.name,
            "connected": False,
            "access_tier": self.access_tier,
            "fallback_active": "Sentinel-2 NDMI peat moisture proxy + MPA canal-block reports",
        }
