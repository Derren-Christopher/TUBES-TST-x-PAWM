import os

import httpx
import pytest
from fastapi.testclient import TestClient

os.environ.update({
    "CORE_URL": "http://core/api/v1",
    "TRANSITKU_URL": "https://aglio.test/api/v1", "TRANSITKU_API_KEY": "tk-key",
    "JEJAKBANDUNG_URL": "https://jb.test/api", "JEJAKBANDUNG_API_KEY": "jb-key",
})

from app import cache  # noqa: E402
from app.main import app  # noqa: E402

GEDUNG_MERDEKA = {"id": "gedung-merdeka", "nameId": "Gedung Merdeka", "latitude": -6.9211, "longitude": 107.6097, "radiusM": 120}

# Contoh data mengikuti openapi.yaml kedua mitra
STOPS = [
    {"id": "s1", "name": "Alun-Alun 1", "corridor": {"id": "c1", "code": "K2", "name": "MJT K2"}, "toward": "Leuwipanjang", "sequence": 3, "latitude": -6.9218, "longitude": 107.6075, "zone_tag": "tourism", "distance_m": 250},
    {"id": "s1b", "name": "Alun-Alun 2", "corridor": {"id": "c1", "code": "K2", "name": "MJT K2"}, "toward": "Leuwipanjang", "sequence": 4, "latitude": -6.922, "longitude": 107.607, "zone_tag": "general", "distance_m": 300},
    {"id": "s2", "name": "Asia Afrika", "corridor": {"id": "c2", "code": "FD-1", "name": "MJT FD-1"}, "toward": "Pasar Baru ABC", "sequence": 12, "latitude": -6.9212, "longitude": 107.611, "zone_tag": "tourism", "distance_m": 150},
]
ARRIVALS = {"items": [{"vehicle_id": "v1", "plate_number": "D 1982 AE", "eta_min": 6, "stops_away": 5, "estimate": True, "crowd_status": "RED", "load_factor": 84}]}
CORRIDORS = {"items": [{"id": "c1", "code": "K2", "color": "#22b473", "fare": 4900, "operating_hours": "04:30 - 20:00 WIB"}]}
PLACES = {"items": [
    {"id": "p0", "nama": "Gedung Merdeka", "tipe": "aktivitas", "kategori": "sejarah", "lat": -6.92112, "lng": 107.60975, "skor_rating": 4.71, "jumlah_ulasan": 12, "biaya_min": 0, "biaya_max": 0},
    {"id": "p1", "nama": "Jalan Braga", "tipe": "aktivitas", "kategori": "seni-budaya", "lat": -6.9175, "lng": 107.6094, "skor_rating": 4.5, "jumlah_ulasan": 30, "biaya_min": 0, "biaya_max": 50000, "foto": "https://x/braga.jpg", "foto_kredit": "A, CC BY-SA 4.0"},
    {"id": "p2", "nama": "Kartika Sari", "tipe": "oleh-oleh", "kategori": "makanan", "lat": -6.915, "lng": 107.612, "skor_rating": 4.2, "jumlah_ulasan": 8, "biaya_min": 20000, "biaya_max": 150000},
    {"id": "p3", "nama": "Jauh Sekali", "tipe": "aktivitas", "kategori": "alam", "lat": -6.85, "lng": 107.6, "skor_rating": 5, "jumlah_ulasan": 1},
]}
REVIEWS = {"items": [{"id": "r1", "place": "p1", "nama_pengulas": "Sinta", "rating": 5, "komentar": "Asik buat jalan sore", "terverifikasi": True}]}


@pytest.fixture
def state():
    return {"calls": [], "down": set()}


@pytest.fixture
def client(state):
    def handler(req: httpx.Request) -> httpx.Response:
        host, path = req.url.host, req.url.path
        state["calls"].append((host, path, dict(req.url.params), dict(req.headers)))
        if host == "core":
            if req.headers.get("authorization") != "Bearer ok":
                return httpx.Response(401, json={"code": "TOKEN_INVALID"})
            if path.endswith("/gedung-merdeka"):
                return httpx.Response(200, json=GEDUNG_MERDEKA)
            return httpx.Response(404, json={"code": "LOCATION_NOT_FOUND"})
        if host in state["down"]:
            raise httpx.ConnectError("down")
        if host == "aglio.test":
            if path == "/api/v1/health":
                return httpx.Response(200, json={"status": "ok"})
            if req.headers.get("x-api-key") != "tk-key":
                return httpx.Response(401, json={})
            if path == "/api/v1/stops/nearby":
                return httpx.Response(200, json={"items": STOPS})
            if path.endswith("/arrivals"):
                return httpx.Response(200, json=ARRIVALS)
            if path == "/api/v1/corridors":
                return httpx.Response(200, json=CORRIDORS)
            if path == "/api/v1/health":
                return httpx.Response(200, json={"status": "ok"})
        if host == "jb.test":
            if path == "/api/health":
                return httpx.Response(200, json={"gateway": "ok"})
            if req.headers.get("x-api-key") != "jb-key":
                return httpx.Response(401, json={})
            if path == "/api/places":
                return httpx.Response(200, json=PLACES)
            if path == "/api/reviews":
                return httpx.Response(200, json=REVIEWS if 'p1' in req.url.params.get("filter", "") else {"items": []})
        return httpx.Response(404, json={})

    cache.clear()
    with TestClient(app) as c:
        app.state.client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
        yield c
