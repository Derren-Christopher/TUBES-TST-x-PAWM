"""Integrasi JejakBandung: tempat wisata/oleh-oleh di sekitar titik LokaCerita beserta ulasannya.

Pola: ANTI-CORRUPTION LAYER (ACL). Model JejakBandung (Place, Review, filter PocketBase, nama field
seperti `skor_rating`, `biaya_max`, `foto_kredit`) diterjemahkan ke model "JejakTerkait" milik
LokaCerita. Kalau JejakBandung mengubah API-nya, cukup file ini yang disesuaikan; aplikasi dan
core-service tidak ikut berubah.
"""
from datetime import datetime, timezone

import httpx

from .. import cache
from ..config import get_settings
from ..errors import PartnerError
from ..geo import bounding_box, distance_m, walk_minutes
from .http import get_json

MITRA = "JejakBandung"
RADIUS_M = 1500
SAME_PLACE_M = 80  # tempat JejakBandung sedekat ini dianggap tempat yang sama dengan titik kita

KATEGORI_LABEL = {
    "alam": "Alam", "sejarah": "Sejarah", "kuliner": "Kuliner", "seni-budaya": "Seni & budaya",
    "hiburan": "Hiburan", "makanan": "Oleh-oleh makanan", "kerajinan": "Kerajinan", "fesyen": "Fesyen",
}
# Padanan ke kategori LokaCerita (history | culture | legend | culinary)
KATEGORI_LOKACERITA = {"sejarah": "history", "seni-budaya": "culture", "kuliner": "culinary", "makanan": "culinary"}


async def _get(client, path, params=None):
    s = get_settings()
    return await get_json(client, MITRA, s.jejakbandung_url, path, s.jejakbandung_api_key, params, s.timeout_s)


async def places_near(client: httpx.AsyncClient, lat: float, lng: float) -> list[dict]:
    key = f"jb:places:{lat:.5f}:{lng:.5f}"
    hit = cache.get(key, 600)
    if hit is not None:
        return hit
    la1, la2, ln1, ln2 = bounding_box(lat, lng, RADIUS_M)
    # Filter PocketBase: ambil tempat dalam kotak di sekitar titik, lalu jarak tepatnya dihitung di sini
    flt = f"(lat>={la1:.6f} && lat<={la2:.6f} && lng>={ln1:.6f} && lng<={ln2:.6f})"
    data = await _get(client, "/places", {"filter": flt, "perPage": 60, "sort": "-skor_rating"})
    return cache.put(key, data.get("items", []))


async def latest_review(client: httpx.AsyncClient, place_id: str) -> dict | None:
    key = f"jb:review:{place_id}"
    hit = cache.get(key, 600)
    if hit is not None:
        return hit or None
    data = await _get(client, "/reviews", {"filter": f'(place="{place_id}")', "sort": "-created", "perPage": 1})
    items = data.get("items", [])
    cache.put(key, items[0] if items else {})
    return items[0] if items else None


def _biaya(p: dict) -> str | None:
    lo, hi = p.get("biaya_min"), p.get("biaya_max")
    if lo is None and hi is None:
        return None
    if not hi:
        return "Gratis"
    fmt = lambda v: f"Rp{int(v):,}".replace(",", ".")
    return fmt(hi) if not lo or lo == hi else f"{fmt(lo)}–{fmt(hi)}"


def _ulasan(r: dict | None) -> dict | None:
    if not r:
        return None
    return {
        "nama": r.get("nama_pengulas") or "Pengguna JejakBandung",
        "rating": r.get("rating"),
        "komentar": r.get("komentar"),
        "tips": r.get("tips") or None,
        "terverifikasi": bool(r.get("terverifikasi")),
    }


def translate_place(p: dict, jarak: float, review: dict | None = None) -> dict:
    """ACL: Place (JejakBandung) -> JejakTerkait (LokaCerita)."""
    kategori = p.get("kategori")
    return {
        "id": p.get("id"),
        "nama": p.get("nama"),
        "jenis": "Oleh-oleh" if p.get("tipe") == "oleh-oleh" else "Aktivitas",
        "kategori": KATEGORI_LABEL.get(kategori, kategori),
        "kategoriLokaCerita": KATEGORI_LOKACERITA.get(kategori),
        "area": p.get("area"),
        "jarakM": int(jarak),
        "jalanKakiMenit": walk_minutes(jarak),
        "skor": round(float(p["skor_rating"]), 1) if p.get("skor_rating") is not None else None,
        "jumlahUlasan": p.get("jumlah_ulasan") or 0,
        "biaya": _biaya(p),
        "jamBuka": p.get("jam_buka") or None,
        "ramahAnak": p.get("ramah_anak"),
        "hiddenGem": bool(p.get("hidden_gem")),
        "foto": p.get("foto") or None,
        "fotoKredit": p.get("foto_kredit") or None,
        "ulasanTerbaru": _ulasan(review),
    }


async def related_places(client: httpx.AsyncClient, location: dict, limit: int = 3) -> dict:
    lat, lng = location["latitude"], location["longitude"]
    raw = await places_near(client, lat, lng)
    with_dist = []
    for p in raw:
        if p.get("lat") is None or p.get("lng") is None:
            continue
        d = distance_m(lat, lng, float(p["lat"]), float(p["lng"]))
        if d <= RADIUS_M:
            with_dist.append((d, p))
    with_dist.sort(key=lambda x: x[0])

    same = next(((d, p) for d, p in with_dist if d <= SAME_PLACE_M), None)
    others = [(d, p) for d, p in with_dist if not (same and p is same[1])]
    # Utamakan yang dekat, lalu yang skornya tinggi: 3 terdekat dari 8 kandidat terdekat diurutkan ulang
    picked = sorted(others[:8], key=lambda x: (-(x[1].get("skor_rating") or 0), x[0]))[:limit]
    picked.sort(key=lambda x: x[0])

    items = []
    for d, p in picked:
        try:
            rv = await latest_review(client, p["id"])
        except PartnerError:
            rv = None
        items.append(translate_place(p, d, rv))

    tempat_ini = None
    if same:
        try:
            rv = await latest_review(client, same[1]["id"])
        except PartnerError:
            rv = None
        tempat_ini = translate_place(same[1], same[0], rv)

    return {
        "sumber": "JejakBandung",
        "lokasi": {"id": location["id"], "nama": location.get("nameId")},
        "tempatIni": tempat_ini,  # titik ini juga terdaftar di JejakBandung (rating & ulasan dari sana)
        "items": items,
        "diperbarui": datetime.now(timezone.utc).isoformat(timespec="seconds"),
    }
