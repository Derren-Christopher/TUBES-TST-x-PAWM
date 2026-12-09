"""Ambil data titik dari core-service LokaCerita.

Token Bearer pengguna diteruskan apa adanya, jadi core-service yang memeriksa login.
Hasilnya: integration-service tidak perlu tahu rahasia JWT, dan hanya pengguna yang login
yang bisa memakai kuota API mitra.
"""
import httpx

from .config import get_settings
from .errors import ApiError


async def get_location(client: httpx.AsyncClient, location_id: str, authorization: str | None) -> dict:
    if not authorization:
        raise ApiError(401, "UNAUTHORIZED", "Sertakan token Bearer.")
    try:
        res = await client.get(
            f"{get_settings().core_url}/locations/{location_id}",
            headers={"Authorization": authorization},
            timeout=5,
        )
    except httpx.HTTPError as exc:
        raise ApiError(503, "CORE_UNAVAILABLE", "core-service tidak bisa dihubungi.") from exc
    if res.status_code == 401:
        raise ApiError(401, "TOKEN_INVALID", "Token tidak valid atau kedaluwarsa.")
    if res.status_code == 404:
        raise ApiError(404, "LOCATION_NOT_FOUND", "Titik tidak ditemukan.")
    if res.status_code != 200:
        raise ApiError(502, "CORE_ERROR", "core-service memberi respons tidak terduga.")
    return res.json()
