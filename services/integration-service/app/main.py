"""LokaCerita integration-service: jembatan ke API kelompok lain.

  Aplikasi LokaCerita ──Bearer──▶ integration-service ──X-API-Key──▶ TransitKu / JejakBandung
                                         │
                                         └──Bearer──▶ core-service (koordinat titik)

API key mitra hanya ada di .env STB, tidak pernah dikirim ke aplikasi.
"""
from contextlib import asynccontextmanager

import httpx
from fastapi import Depends, FastAPI, Header, Request

from . import cache
from .config import get_settings
from .core_client import get_location
from .errors import ApiError, PartnerError, api_error_handler
from .mitra import jejakbandung, transitku

PREFIX = "/api/integrasi"


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.client = httpx.AsyncClient()
    yield
    await app.state.client.aclose()


app = FastAPI(
    title="LokaCerita Integration Service",
    version="1.0.0",
    description="Menghubungkan LokaCerita dengan TransitKu (pola Conformist) dan JejakBandung (pola Anti-Corruption Layer).",
    docs_url=f"{PREFIX}/docs",
    openapi_url=f"{PREFIX}/openapi.json",
    redoc_url=None,
    lifespan=lifespan,
)
app.add_exception_handler(ApiError, api_error_handler)


def http_client(request: Request) -> httpx.AsyncClient:
    return request.app.state.client


async def _with_fallback(key: str, build):
    """Kirim data segar; kalau mitra gagal, kirim data terakhir yang berhasil (ditandai basi)."""
    try:
        data = await build()
        cache.put(key, data)
        return {**data, "basi": False}
    except PartnerError as exc:
        stale = cache.get_stale(key)
        if stale is not None:
            return {**stale, "basi": True}
        raise ApiError(503, "PARTNER_UNAVAILABLE", f"Data {exc.mitra} belum bisa diambil ({exc.detail}).") from exc


@app.get(f"{PREFIX}/v1/lokasi/{{location_id}}/transportasi", tags=["TransitKu"],
         summary="Halte MJT terdekat dari titik dan bus yang akan tiba")
async def transportasi(location_id: str, authorization: str | None = Header(default=None),
                       client: httpx.AsyncClient = Depends(http_client)):
    loc = await get_location(client, location_id, authorization)
    return await _with_fallback(f"resp:transit:{location_id}", lambda: transitku.transport_to(client, loc))


@app.get(f"{PREFIX}/v1/lokasi/{{location_id}}/jejak", tags=["JejakBandung"],
         summary="Tempat wisata/oleh-oleh di sekitar titik, dengan skor dan ulasan terbaru")
async def jejak(location_id: str, authorization: str | None = Header(default=None),
                client: httpx.AsyncClient = Depends(http_client)):
    loc = await get_location(client, location_id, authorization)
    return await _with_fallback(f"resp:jejak:{location_id}", lambda: jejakbandung.related_places(client, loc))


@app.get(f"{PREFIX}/health", tags=["Status"], summary="Status integration-service dan API mitra")
async def health(client: httpx.AsyncClient = Depends(http_client)):
    hit = cache.get("health", 30)
    if hit is not None:
        return hit
    s = get_settings()
    status = {}
    for name, url in (("transitku", s.transitku_url), ("jejakbandung", s.jejakbandung_url)):
        try:
            r = await client.get(f"{url.rstrip('/')}/health", timeout=4)
            status[name] = "ok" if r.status_code == 200 else f"http {r.status_code}"
        except httpx.HTTPError:
            status[name] = "down"
    status["kunci"] = {"transitku": bool(s.transitku_api_key), "jejakbandung": bool(s.jejakbandung_api_key)}
    return cache.put("health", {"status": "ok", "service": "integration", "mitra": status})


@app.get(f"{PREFIX}/live", include_in_schema=False)
async def live():
    """Untuk healthcheck Docker: hanya memastikan proses hidup, tidak memanggil mitra."""
    return {"status": "ok"}
