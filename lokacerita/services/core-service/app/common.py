"""Utilitas kecil lintas modul: jarak, bahasa, ID."""
import math
import uuid
from typing import Literal

Lang = Literal["id", "en"]


def new_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:20]}"


def haversine_m(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Jarak dua koordinat dalam meter (model bumi bulat, cukup akurat untuk radius ratusan meter)."""
    r = 6_371_000.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lng2 - lng1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def pick(row, base: str, lang: str) -> str:
    """Ambil kolom bilingual, mis. pick(row, 'name', 'en') -> row['name_en']."""
    return row[f"{base}_{lang}"]


def location_summary(row, lang: str) -> dict:
    """Bentuk ringkas lokasi untuk aplikasi (nama sesuai bahasa aktif)."""
    return {
        "id": row["id"],
        "name": pick(row, "name", lang),
        "address": row["address"],
        "latitude": row["latitude"],
        "longitude": row["longitude"],
        "radiusM": row["radius_m"],
    }
