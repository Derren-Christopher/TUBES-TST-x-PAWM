"""Integrasi TransitKu (kelompok Aglio): halte MJT terdekat dan bus yang akan tiba.

Pola: CONFORMIST. LokaCerita tidak punya model transportasi sendiri, jadi kita ikut istilah dan
struktur TransitKu (halte, koridor, arah, ETA, kepadatan) dan hanya mengganti nama field ke gaya
camelCase API kita.
"""
from datetime import datetime, timezone

import httpx

from .. import cache
from ..config import get_settings
from ..errors import PartnerError
from ..geo import walk_minutes
from .http import get_json

MITRA = "TransitKu"


async def _get(client, path, params=None):
    s = get_settings()
    return await get_json(client, MITRA, s.transitku_url, path, s.transitku_api_key, params, s.timeout_s)


async def corridors(client: httpx.AsyncClient) -> dict[str, dict]:
    """Detail koridor (warna, tarif, jam operasi), di-cache 6 jam karena jarang berubah."""
    hit = cache.get("tk:corridors", 6 * 3600)
    if hit is not None:
        return hit
    data = await _get(client, "/corridors", {"perPage": 50, "fields": "id,code,name,color,fare,operating_hours,origin,destination"})
    return cache.put("tk:corridors", {c["id"]: c for c in data.get("items", [])})


async def nearby_stops(client: httpx.AsyncClient, lat: float, lng: float, radius: int, limit: int) -> list[dict]:
    key = f"tk:nearby:{lat:.5f}:{lng:.5f}:{radius}:{limit}"
    hit = cache.get(key, 3600)  # posisi halte tidak berubah
    if hit is not None:
        return hit
    data = await _get(client, "/stops/nearby", {"lat": lat, "lng": lng, "radius": radius, "limit": limit})
    return cache.put(key, data.get("items", []))


async def arrivals(client: httpx.AsyncClient, stop_id: str) -> list[dict]:
    key = f"tk:arrivals:{stop_id}"
    hit = cache.get(key, 20)  # posisi bus diperbarui tiap ~15 detik
    if hit is not None:
        return hit
    data = await _get(client, f"/stops/{stop_id}/arrivals")
    return cache.put(key, data.get("items", []))


def _pick_stops(items: list[dict], max_stops: int = 3) -> list[dict]:
    """Ambil halte terdekat, satu per (koridor, arah) supaya tidak ada duplikat seberang jalan yang sama."""
    seen, out = set(), []
    for st in sorted(items, key=lambda s: s.get("distance_m") or 0):
        corridor = st.get("corridor") or {}
        k = (corridor.get("id") if isinstance(corridor, dict) else corridor, st.get("toward"))
        if k in seen:
            continue
        seen.add(k)
        out.append(st)
        if len(out) == max_stops:
            break
    return out


async def transport_to(client: httpx.AsyncClient, location: dict) -> dict:
    lat, lng = location["latitude"], location["longitude"]
    items = await nearby_stops(client, lat, lng, 800, 10)
    if not items:  # titik agak jauh dari jalur MJT: perluas pencarian
        items = await nearby_stops(client, lat, lng, 1500, 10)
    stops = _pick_stops(items)

    try:
        corr = await corridors(client)
    except PartnerError:
        corr = {}  # warna/tarif hanya pelengkap

    halte = []
    for i, st in enumerate(stops):
        ref = st.get("corridor") or {}
        detail = corr.get(ref.get("id"), {}) if isinstance(ref, dict) else {}
        kedatangan = None
        if i < 2:  # hemat kuota: ETA hanya untuk 2 halte terdekat
            try:
                kedatangan = [
                    {
                        "etaMenit": a.get("eta_min"),
                        "halteLagi": a.get("stops_away"),
                        "plat": a.get("plate_number"),
                        "kepadatan": a.get("crowd_status"),
                        "persenTerisi": a.get("load_factor"),
                    }
                    for a in (await arrivals(client, st["id"]))[:3]
                ]
            except PartnerError:
                kedatangan = None
        jarak = int(st.get("distance_m") or 0)
        halte.append({
            "id": st.get("id"),
            "nama": st.get("name"),
            "jarakM": jarak,
            "jalanKakiMenit": walk_minutes(jarak),
            "arah": st.get("toward"),
            "wisata": st.get("zone_tag") == "tourism",
            "koridor": {
                "kode": ref.get("code") if isinstance(ref, dict) else None,
                "nama": ref.get("name") if isinstance(ref, dict) else None,
                "warna": detail.get("color"),
                "tarif": detail.get("fare"),
                "jamOperasi": detail.get("operating_hours"),
            },
            "kedatangan": kedatangan,
        })

    return {
        "sumber": "TransitKu (kelompok Aglio)",
        "lokasi": {"id": location["id"], "nama": location.get("nameId")},
        "halte": halte,
        "catatan": "Posisi bus langsung dari MJT. ETA dan kepadatan adalah perkiraan TransitKu, bukan jadwal resmi.",
        "diperbarui": datetime.now(timezone.utc).isoformat(timespec="seconds"),
    }
