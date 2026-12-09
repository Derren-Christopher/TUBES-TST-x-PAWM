"""Konten Lokasi: katalog titik (untuk aplikasi dan mitra) dan baca ulang cerita."""
import sqlite3

from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel, Field

from ..common import Lang
from ..db import get_db
from ..errors import ApiError
from ..security import CatalogCaller, CurrentUser, catalog_caller, current_user
from . import repo

router = APIRouter(prefix="/locations", tags=["Konten Lokasi"])


class CatalogLocation(BaseModel):
    id: str
    cityId: str
    nameId: str
    nameEn: str
    descriptionId: str | None = Field(description="Deskripsi singkat untuk katalog dalam bahasa Indonesia.")
    descriptionEn: str | None = Field(description="Deskripsi singkat untuk katalog dalam bahasa Inggris.")
    funFactId: str | None = Field(description="Fakta unik terkurasi dalam bahasa Indonesia.")
    funFactEn: str | None = Field(description="Fakta unik terkurasi dalam bahasa Inggris.")
    funFactSourceUrl: str | None = Field(description="URL sumber fakta unik.")
    address: str
    category: str
    latitude: float
    longitude: float
    radiusM: int


class LocationCatalog(BaseModel):
    items: list[CatalogLocation]


@router.get("", response_model=LocationCatalog, summary="Katalog titik terkurasi di satu kota")
def list_locations(
    city: str = Query("bandung", description="Slug kota"),
    _: CatalogCaller = Depends(catalog_caller),
    conn: sqlite3.Connection = Depends(get_db),
):
    return {"items": [repo.catalog_item(r) for r in repo.list_published(conn, city)]}


@router.get("/{location_id}", response_model=CatalogLocation, summary="Detail satu titik")
def get_location(
    location_id: str,
    _: CatalogCaller = Depends(catalog_caller),
    conn: sqlite3.Connection = Depends(get_db),
):
    row = repo.get_published(conn, location_id)
    if row is None:
        raise ApiError(404, "LOCATION_NOT_FOUND", "Titik tidak ditemukan.")
    return repo.catalog_item(row)


@router.get("/{location_id}/story", summary="Baca ulang cerita titik yang sudah dituntaskan")
def reread_story(
    location_id: str,
    lang: Lang = Query("id"),
    user: CurrentUser = Depends(current_user),
    conn: sqlite3.Connection = Depends(get_db),
):
    row = repo.get_published(conn, location_id)
    if row is None:
        raise ApiError(404, "LOCATION_NOT_FOUND", "Titik tidak ditemukan.")
    # Akses diperiksa terhadap penyelesaian langkah milik Pembelajaran.
    done = conn.execute(
        """SELECT 1 FROM step_completions c
           JOIN mission_steps s ON s.id = c.mission_step_id
           WHERE c.user_id = ? AND s.location_id = ? LIMIT 1""",
        (user.id, location_id),
    ).fetchone()
    if done is None:
        raise ApiError(403, "LOCATION_NOT_COMPLETED", "Tuntaskan titik ini dulu untuk membaca ulang ceritanya.")
    return {"location": repo.location_header(row, lang), "story": repo.story_card(conn, location_id, lang)}
