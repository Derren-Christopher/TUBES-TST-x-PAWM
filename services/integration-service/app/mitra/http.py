"""Panggilan HTTP ke API mitra dengan X-API-Key, batas waktu, dan error yang seragam."""
import httpx

from ..errors import PartnerError


async def get_json(client: httpx.AsyncClient, mitra: str, base: str, path: str, api_key: str,
                   params: dict | None = None, timeout: float = 5) -> dict:
    if not api_key:
        raise PartnerError(mitra, "API key belum diisi di .env")
    try:
        res = await client.get(f"{base.rstrip('/')}{path}", params=params,
                               headers={"X-API-Key": api_key, "Accept": "application/json"}, timeout=timeout)
    except httpx.HTTPError as exc:
        raise PartnerError(mitra, f"tidak bisa dihubungi ({exc.__class__.__name__})") from exc
    if res.status_code == 401:
        raise PartnerError(mitra, "API key ditolak (401)")
    if res.status_code == 429:
        raise PartnerError(mitra, "terlalu banyak permintaan (429)")
    if res.status_code >= 400:
        raise PartnerError(mitra, f"HTTP {res.status_code}")
    try:
        return res.json()
    except ValueError as exc:
        raise PartnerError(mitra, "respons bukan JSON") from exc
