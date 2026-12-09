"""Konfigurasi integration-service dari environment (.env di STB)."""
import os
from dataclasses import dataclass, field
from functools import lru_cache


@dataclass(frozen=True)
class Settings:
    # core-service LokaCerita (dalam jaringan Docker), dipakai untuk mengambil koordinat titik
    core_url: str = field(default_factory=lambda: os.getenv("CORE_URL", "http://core-service:8000/api/v1"))
    # TransitKu (kelompok Aglio)
    transitku_url: str = field(default_factory=lambda: os.getenv("TRANSITKU_URL", "https://aglio.stei.site/api/v1"))
    transitku_api_key: str = field(default_factory=lambda: os.getenv("TRANSITKU_API_KEY", ""))
    # JejakBandung
    jejakbandung_url: str = field(default_factory=lambda: os.getenv("JEJAKBANDUNG_URL", "https://jejakbandung.stei.site/api"))
    jejakbandung_api_key: str = field(default_factory=lambda: os.getenv("JEJAKBANDUNG_API_KEY", ""))
    # Batas waktu tiap panggilan ke mitra (detik)
    timeout_s: float = field(default_factory=lambda: float(os.getenv("PARTNER_TIMEOUT_S", "5")))


@lru_cache
def get_settings() -> Settings:
    return Settings()
