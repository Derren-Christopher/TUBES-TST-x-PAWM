"""Konfigurasi dibaca dari variabel lingkungan (lihat deploy/stb/.env.example)."""
import os
from dataclasses import dataclass, field


def _bool(name: str, default: bool) -> bool:
    raw = os.environ.get(name)
    if raw is None:
        return default
    return raw.strip().lower() in {"1", "true", "yes", "on"}


def _list(name: str) -> list[str]:
    raw = os.environ.get(name, "")
    return [item.strip() for item in raw.split(",") if item.strip()]


@dataclass(frozen=True)
class Settings:
    database_path: str = field(default_factory=lambda: os.environ.get("DATABASE_PATH", "./data/lokacerita.db"))
    jwt_secret: str = field(default_factory=lambda: os.environ.get("JWT_SECRET", "dev-only-secret-change-me-before-deploying-to-stb"))
    token_ttl_hours: int = field(default_factory=lambda: int(os.environ.get("TOKEN_TTL_HOURS", "168")))
    check_in_ttl_minutes: int = field(default_factory=lambda: int(os.environ.get("CHECK_IN_TTL_MINUTES", "30")))
    partner_api_keys: list[str] = field(default_factory=lambda: _list("PARTNER_API_KEYS"))
    demo_email: str = field(default_factory=lambda: os.environ.get("DEMO_EMAIL", "demo@lokacerita.id"))
    demo_password: str = field(default_factory=lambda: os.environ.get("DEMO_PASSWORD", "lokacerita123"))
    seed_on_start: bool = field(default_factory=lambda: _bool("SEED_ON_START", True))
    cors_origins: list[str] = field(default_factory=lambda: _list("CORS_ORIGINS") or ["*"])
    password_iterations: int = field(default_factory=lambda: int(os.environ.get("PASSWORD_ITERATIONS", "200000")))


def get_settings() -> Settings:
    # Dibaca ulang setiap dipanggil supaya test bisa mengganti env sebelum app dibuat.
    return Settings()
