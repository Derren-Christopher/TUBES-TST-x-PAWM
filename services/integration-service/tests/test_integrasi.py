AUTH = {"Authorization": "Bearer ok"}


def test_butuh_login(client):
    assert client.get("/api/integrasi/v1/lokasi/gedung-merdeka/transportasi").status_code == 401
    r = client.get("/api/integrasi/v1/lokasi/gedung-merdeka/jejak", headers={"Authorization": "Bearer salah"})
    assert r.status_code == 401 and r.json()["code"] == "TOKEN_INVALID"


def test_titik_tidak_ada(client):
    r = client.get("/api/integrasi/v1/lokasi/tidak-ada/jejak", headers=AUTH)
    assert r.status_code == 404


def test_transportasi_transitku(client, state):
    r = client.get("/api/integrasi/v1/lokasi/gedung-merdeka/transportasi", headers=AUTH)
    assert r.status_code == 200, r.text
    d = r.json()
    assert d["basi"] is False
    # Terdekat dulu, dan halte kedua K2 arah sama (s1b) tidak dobel
    assert [h["id"] for h in d["halte"]] == ["s2", "s1"]
    assert d["halte"][0]["jalanKakiMenit"] == 2
    k2 = d["halte"][1]
    assert k2["koridor"] == {"kode": "K2", "nama": "MJT K2", "warna": "#22b473", "tarif": 4900, "jamOperasi": "04:30 - 20:00 WIB"}
    assert k2["kedatangan"][0] == {"etaMenit": 6, "halteLagi": 5, "plat": "D 1982 AE", "kepadatan": "RED", "persenTerisi": 84}
    # Koordinat titik yang dikirim ke TransitKu berasal dari core-service, dengan X-API-Key
    nearby = next(c for c in state["calls"] if c[1].endswith("/stops/nearby"))
    assert nearby[2]["lat"] == "-6.9211" and nearby[3]["x-api-key"] == "tk-key"


def test_jejak_acl(client, state):
    r = client.get("/api/integrasi/v1/lokasi/gedung-merdeka/jejak", headers=AUTH)
    assert r.status_code == 200, r.text
    d = r.json()
    # Gedung Merdeka di JejakBandung dikenali sebagai tempat yang sama, bukan "jejak terkait"
    assert d["tempatIni"]["nama"] == "Gedung Merdeka" and d["tempatIni"]["biaya"] == "Gratis"
    assert [i["nama"] for i in d["items"]] == ["Jalan Braga", "Kartika Sari"]  # yang 7 km tidak ikut
    braga = d["items"][0]
    assert braga["kategori"] == "Seni & budaya" and braga["kategoriLokaCerita"] == "culture"
    assert braga["biaya"] == "Rp50.000" and braga["skor"] == 4.5 and braga["fotoKredit"]
    assert braga["ulasanTerbaru"] == {"nama": "Sinta", "rating": 5, "komentar": "Asik buat jalan sore", "tips": None, "terverifikasi": True}
    assert d["items"][1]["jenis"] == "Oleh-oleh" and d["items"][1]["biaya"] == "Rp20.000–Rp150.000"
    places = next(c for c in state["calls"] if c[1] == "/api/places")
    assert places[2]["filter"].startswith("(lat>=") and places[3]["x-api-key"] == "jb-key"


def test_mitra_mati_tanpa_cache(client, state):
    state["down"].add("jb.test")
    r = client.get("/api/integrasi/v1/lokasi/gedung-merdeka/jejak", headers=AUTH)
    assert r.status_code == 503 and r.json()["code"] == "PARTNER_UNAVAILABLE"


def test_mitra_mati_pakai_data_terakhir(client, state):
    from app import cache
    assert client.get("/api/integrasi/v1/lokasi/gedung-merdeka/jejak", headers=AUTH).status_code == 200
    # cache data mentah dihapus, hanya respons terakhir yang tersisa; lalu JejakBandung mati
    for k in [k for k in list(cache._store) if k.startswith("jb:")]:
        del cache._store[k]
    state["down"].add("jb.test")
    r = client.get("/api/integrasi/v1/lokasi/gedung-merdeka/jejak", headers=AUTH)
    assert r.status_code == 200 and r.json()["basi"] is True and r.json()["items"]


def test_cache_hemat_kuota(client, state):
    for _ in range(3):
        client.get("/api/integrasi/v1/lokasi/gedung-merdeka/transportasi", headers=AUTH)
    assert sum(1 for c in state["calls"] if c[1].endswith("/stops/nearby")) == 1


def test_health(client):
    d = client.get("/api/integrasi/health").json()
    assert d["mitra"]["transitku"] == "ok" and d["mitra"]["jejakbandung"] == "ok"
    assert d["mitra"]["kunci"] == {"transitku": True, "jejakbandung": True}
