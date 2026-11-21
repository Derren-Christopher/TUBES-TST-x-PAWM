"""Titik masuk core-service LokaCerita."""
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .area_detection.router import router as area_router
from .auth.router import router as auth_router
from .config import get_settings
from .db import connect, migrate
from .errors import install_handlers
from .gamification.router import router as gamification_router
from .learning.router import router as learning_router
from .location_content.router import router as location_router
from .passport.router import router as passport_router

log = logging.getLogger("lokacerita")

API_DESCRIPTION = """
Microservice inti **LokaCerita** (Tugas Besar TST × PAWM). Enam modul DDD dalam satu proses:
Konten Lokasi, Cerita Pengguna (fase lanjutan), Deteksi Area, Pembelajaran, Progres & Gamifikasi,
serta Paspor & Koleksi, ditambah modul pendukung Autentikasi.

**Akses**
- Aplikasi: `Authorization: Bearer <token>` dari `POST /api/v1/auth/login`.
- Kelompok mitra: header `X-API-Key` untuk katalog lokasi (`GET /api/v1/locations`).

**Format error**: `{"code": "...", "message": "..."}`; `VALIDATION_ERROR` menyertakan `fields`.
"""


@asynccontextmanager
async def lifespan(_: FastAPI):
    settings = get_settings()
    if settings.jwt_secret == "dev-only-secret-change-me-before-deploying-to-stb":
        log.warning("JWT_SECRET masih nilai bawaan. Ganti di .env sebelum deploy!")
    conn = connect()
    try:
        applied = migrate(conn)
        if applied:
            log.info("Migrasi diterapkan: %s", applied)
        if settings.seed_on_start:
            from .seed import seed
            seed(conn)
    finally:
        conn.close()
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title="LokaCerita Core API",
        version="1.0.0",
        description=API_DESCRIPTION,
        lifespan=lifespan,
        docs_url="/api/docs",
        redoc_url=None,
        openapi_url="/api/openapi.json",
    )
    app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins, allow_methods=["*"], allow_headers=["*"])
    install_handlers(app)

    @app.get("/api/health", tags=["Kesehatan"], summary="Status core service dan database")
    def health():
        try:
            conn = connect()
            try:
                conn.execute("SELECT 1 FROM schema_migrations LIMIT 1").fetchone()
            finally:
                conn.close()
        except Exception:  # noqa: BLE001
            return JSONResponse(status_code=503, content={"status": "unavailable", "database": "error"})
        return {"status": "ok", "database": "ok"}

    for r in (auth_router, location_router, learning_router, area_router, gamification_router, passport_router):
        app.include_router(r, prefix="/api/v1")
    return app


app = create_app()
