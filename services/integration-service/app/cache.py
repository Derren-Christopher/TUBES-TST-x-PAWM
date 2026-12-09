"""Cache sederhana di memori dengan masa berlaku (TTL).

Selain mengurangi beban ke API mitra (TransitKu membatasi 10 request/detik), cache juga dipakai
sebagai cadangan: kalau mitra sedang mati, data terakhir yang berhasil tetap dikirim
(pola "stale-if-error") dengan penanda `basi: true`.
"""
import time
from typing import Any

_store: dict[str, tuple[float, Any]] = {}


def get(key: str, ttl_s: float) -> Any | None:
    hit = _store.get(key)
    if hit and time.monotonic() - hit[0] < ttl_s:
        return hit[1]
    return None


def get_stale(key: str) -> Any | None:
    hit = _store.get(key)
    return hit[1] if hit else None


def put(key: str, value: Any) -> Any:
    _store[key] = (time.monotonic(), value)
    return value


def clear() -> None:
    _store.clear()
