"""Konten Lokasi: query katalog dan kartu cerita."""
import sqlite3

from ..common import pick

LOCATION_SELECT = """
SELECT l.id, l.city_id, l.name_id, l.name_en, l.address, l.category, l.latitude, l.longitude,
       g.radius_m, d.description_id, d.description_en, f.fact_id, f.fact_en, f.source_url
FROM locations l
JOIN geofences g ON g.location_id = l.id
LEFT JOIN location_catalog_descriptions d ON d.location_id = l.id
LEFT JOIN location_catalog_fun_facts f ON f.location_id = l.id
"""


def catalog_item(row) -> dict:
    """Bentuk katalog: kedua varian nama, untuk aplikasi dan kelompok mitra."""
    return {
        "id": row["id"],
        "cityId": row["city_id"],
        "nameId": row["name_id"],
        "nameEn": row["name_en"],
        "descriptionId": row["description_id"],
        "descriptionEn": row["description_en"],
        "funFactId": row["fact_id"],
        "funFactEn": row["fact_en"],
        "funFactSourceUrl": row["source_url"],
        "address": row["address"],
        "category": row["category"],
        "latitude": row["latitude"],
        "longitude": row["longitude"],
        "radiusM": row["radius_m"],
    }


def list_published(conn: sqlite3.Connection, city_id: str):
    return conn.execute(
        LOCATION_SELECT + " WHERE l.city_id = ? AND l.is_published = 1 ORDER BY l.name_id", (city_id,)
    ).fetchall()


def get_published(conn: sqlite3.Connection, location_id: str):
    return conn.execute(LOCATION_SELECT + " WHERE l.id = ? AND l.is_published = 1", (location_id,)).fetchone()


def story_card(conn: sqlite3.Connection, location_id: str, lang: str) -> dict | None:
    story = conn.execute(
        """SELECT s.id, s.label, t.title, t.body, l.category
           FROM stories s
           JOIN story_translations t ON t.story_id = s.id AND t.lang = ?
           JOIN locations l ON l.id = s.location_id
           WHERE s.location_id = ?""",
        (lang, location_id),
    ).fetchone()
    if story is None:
        return None
    sources = conn.execute(
        "SELECT citation, url FROM story_sources WHERE story_id = ? ORDER BY id", (story["id"],)
    ).fetchall()
    media = conn.execute(
        "SELECT kind, url FROM story_media WHERE story_id = ? AND (lang IS NULL OR lang = ?) ORDER BY id",
        (story["id"], lang),
    ).fetchall()
    return {
        "label": story["label"],
        "category": story["category"],
        "title": story["title"],
        "body": story["body"],
        "sources": [{"citation": s["citation"], "url": s["url"]} for s in sources],
        "media": [{"kind": m["kind"], "url": m["url"]} for m in media],
    }


def location_header(row, lang: str) -> dict:
    return {"id": row["id"], "name": pick(row, "name", lang), "address": row["address"]}
