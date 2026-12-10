"""Skenario uji dari dokumen acuan: alur lulus sampai stempel emas, luar radius, titik belum aktif,
kirim ulang idempoten, kuis gagal lalu diulang, validasi form daftar akun, dan baca ulang cerita."""
import uuid

from conftest import ITB, KM0, MERDEKA, attempt, check_in, register_and_login

KM0_RIGHT = [("q-km-0-1", "q-km-0-1-a")]
KM0_WRONG = [("q-km-0-1", "q-km-0-1-b")]
GM_RIGHT = [("q-gm-1", "q-gm-1-true")]


def test_health(client):
    assert client.get("/api/health").json() == {"status": "ok", "database": "ok"}


# ---------- Autentikasi ----------
def test_register_validation_messages(client):
    r = client.post("/api/v1/auth/register", json={
        "name": "", "email": "bukan-email", "password": "123", "passwordConfirm": "456"})
    assert r.status_code == 422
    body = r.json()
    assert body["code"] == "VALIDATION_ERROR"
    assert set(body["fields"]) == {"name", "email", "password", "passwordConfirm"}
    assert body["fields"]["passwordConfirm"] == "Konfirmasi kata sandi belum sama."


def test_register_duplicate_email(client):
    register_and_login(client, "sama@contoh.id")
    r = client.post("/api/v1/auth/register", json={
        "name": "Lain", "email": " SAMA@contoh.id ", "password": "rahasia123", "passwordConfirm": "rahasia123"})
    assert r.status_code == 409 and r.json()["code"] == "EMAIL_ALREADY_USED"


def test_login_wrong_password_and_missing_token(client):
    r = client.post("/api/v1/auth/login", json={"email": "demo@lokacerita.id", "password": "salah-sekali"})
    assert r.status_code == 401 and r.json()["code"] == "INVALID_CREDENTIALS"
    assert client.get("/api/v1/missions").json()["code"] == "UNAUTHORIZED"
    r = client.get("/api/v1/missions", headers={"Authorization": "Bearer token-palsu"})
    assert r.status_code == 401 and r.json()["code"] == "TOKEN_INVALID"


def test_demo_account_can_login(client):
    r = client.post("/api/v1/auth/login", json={"email": "demo@lokacerita.id", "password": "lokacerita123"})
    assert r.status_code == 200


# ---------- Katalog dan akses mitra ----------
def test_catalog_with_partner_key_and_bearer(client):
    r = client.get("/api/v1/locations?city=bandung", headers={"X-API-Key": "mitra-transitku"})
    assert r.status_code == 200
    items = r.json()["items"]
    new_locations = {
        "gedung-sate": "history",
        "museum-geologi": "history",
        "museum-konferensi-asia-afrika": "history",
        "museum-sri-baduga": "history",
        "museum-pos-indonesia": "history",
        "museum-mandala-wangsit-siliwangi": "history",
        "monumen-perjuangan-rakyat-jawa-barat": "history",
        "saung-angklung-udjo": "culture",
        "museum-barli": "culture",
    }
    assert {i["id"] for i in items} == {"km-0", "gedung-merdeka", "aula-barat-itb", *new_locations}
    assert {"nameId", "nameEn", "address", "radiusM"} <= set(items[0])
    assert all(i["descriptionId"] and i["descriptionEn"] for i in items)
    for item in items:
        assert item["funFactId"] and item["funFactEn"] and item["funFactSourceUrl"].startswith("https://")
        if item["id"] in new_locations:
            assert item["category"] == new_locations[item["id"]]
    for location_id in ("km-0", "gedung-merdeka", "aula-barat-itb", "museum-barli"):
        item = next(i for i in items if i["id"] == location_id)
        detail = client.get(f"/api/v1/locations/{location_id}", headers={"X-API-Key": "mitra-transitku"})
        assert detail.status_code == 200 and detail.json() == item
    assert client.get("/api/v1/locations", headers={"X-API-Key": "kunci-salah"}).json()["code"] == "API_KEY_INVALID"
    h = register_and_login(client)
    assert client.get("/api/v1/locations/gedung-merdeka", headers=h).json()["nameEn"] == "Merdeka Building"
    assert client.get("/api/v1/locations/tidak-ada", headers=h).status_code == 404


def test_partner_key_cannot_access_user_endpoints(client):
    r = client.get("/api/v1/missions", headers={"X-API-Key": "mitra-transitku"})
    assert r.status_code == 401


# ---------- Deteksi Area ----------
def test_check_in_outside_geofence(client):
    h = register_and_login(client)
    r = check_in(client, h, "km-0", (-6.9300, 107.6200))
    assert r.status_code == 422
    body = r.json()
    assert body["code"] == "OUTSIDE_GEOFENCE" and body["distanceM"] > body["radiusM"] == 250


def test_check_in_location_not_next(client):
    h = register_and_login(client)
    r = check_in(client, h, "gedung-merdeka", MERDEKA)
    assert r.status_code == 409
    assert r.json()["code"] == "LOCATION_NOT_NEXT" and r.json()["nextLocationId"] == "km-0"


def test_check_in_unknown_mission(client):
    h = register_and_login(client)
    r = client.post("/api/v1/check-ins", headers=h, json={"missionId": "x", "locationId": "km-0", "lat": 0, "lng": 0})
    assert r.status_code == 404 and r.json()["code"] == "MISSION_NOT_FOUND"


# ---------- Alur lengkap ----------
def test_full_flow_until_gold_stamp(client):
    h = register_and_login(client)

    mission = client.get("/api/v1/missions/jejak-kolonial", headers=h).json()
    assert [s["status"] for s in mission["steps"]] == ["active", "locked"]

    # Titik 1
    ci = check_in(client, h, "km-0", KM0)
    assert ci.status_code == 201
    ci_id = ci.json()["checkInId"]
    mat = client.get(f"/api/v1/check-ins/{ci_id}/learning-material?lang=id", headers=h).json()
    assert mat["story"]["label"] == "historical_fact"
    assert mat["story"]["sources"][0]["citation"].startswith("Dinas Bina Marga")
    assert "isCorrect" not in str(mat) and "is_correct" not in str(mat)  # kunci tidak bocor
    quiz_id = mat["quiz"]["quizId"]
    r = attempt(client, h, quiz_id, ci_id, KM0_RIGHT)
    assert r.status_code == 201
    res = r.json()
    assert res["passed"] and res["xpAwarded"] == 50 and res["correctCount"] == 1 and res["questionCount"] == 1
    assert res["newStamp"]["locationId"] == "km-0"
    assert res["nextLocation"]["id"] == "gedung-merdeka" and res["passportTier"] == "none"

    # Titik 1 tidak bisa di-check-in lagi
    assert check_in(client, h, "km-0", KM0).json()["code"] == "STEP_ALREADY_COMPLETED"

    # Titik 2 (dalam bahasa Inggris)
    ci2 = check_in(client, h, "gedung-merdeka", MERDEKA).json()["checkInId"]
    mat2 = client.get(f"/api/v1/check-ins/{ci2}/learning-material?lang=en", headers=h).json()
    assert mat2["location"]["name"] == "Merdeka Building"
    assert mat2["quiz"]["questions"][0]["options"][0]["label"] == "True"
    res2 = attempt(client, h, mat2["quiz"]["quizId"], ci2, GM_RIGHT).json()
    assert res2["passed"] and res2["missionCompleted"] and res2["nextLocation"] is None
    # Misi inti kedua (Jejak Ganesha) belum selesai, jadi paspor belum emas
    assert res2["passportTier"] == "none" and res2["cityCompleted"] is False

    # Titik 3: Aula Barat ITB (misi Jejak Ganesha)
    ci3 = check_in(client, h, "aula-barat-itb", ITB, "jejak-ganesha")
    assert ci3.status_code == 201, ci3.text
    res3 = attempt(client, h, "quiz-aula-barat-itb", ci3.json()["checkInId"], [("q-itb-1", "q-itb-1-a")]).json()
    assert res3["passed"] and res3["missionCompleted"]
    assert res3["passportTier"] == "gold" and res3["cityCompleted"] is True

    passport = client.get("/api/v1/me/passport?city=bandung", headers=h).json()
    assert passport["tier"] == "gold"
    assert {s["locationId"] for s in passport["stamps"]} == {"km-0", "gedung-merdeka", "aula-barat-itb"}
    assert passport["progress"] == {"coreLocations": {"completed": 3, "total": 3},
                                    "coreMissions": {"completed": 2, "total": 2}}
    progress = client.get("/api/v1/me/progress", headers=h).json()
    assert progress["totalXp"] == 150
    assert progress["quizzes"] == {"total": 3, "passed": 3, "remaining": 0, "attempts": 3}
    missions = client.get("/api/v1/missions", headers=h).json()["items"]
    assert missions[0]["status"] == "completed"


def test_idempotent_resend_records_reward_once(client):
    h = register_and_login(client)
    ci = check_in(client, h, "km-0", KM0).json()["checkInId"]
    aid = str(uuid.uuid4())
    first = attempt(client, h, "quiz-km-0", ci, KM0_RIGHT, aid)
    again = attempt(client, h, "quiz-km-0", ci, KM0_RIGHT, aid)
    assert first.status_code == 201 and again.status_code == 200
    assert first.json() == again.json()
    assert client.get("/api/v1/me/progress", headers=h).json()["totalXp"] == 50
    # attemptId sama dengan jawaban berbeda -> konflik
    conflict = attempt(client, h, "quiz-km-0", ci, KM0_WRONG, aid)
    assert conflict.status_code == 409 and conflict.json()["code"] == "ATTEMPT_ID_CONFLICT"


def test_failed_quiz_then_retry(client):
    h = register_and_login(client)
    ci = check_in(client, h, "km-0", KM0).json()["checkInId"]
    fail = attempt(client, h, "quiz-km-0", ci, KM0_WRONG).json()
    assert fail["passed"] is False and fail["xpAwarded"] == 0 and fail["newStamp"] is None
    assert fail["nextLocation"]["id"] == "km-0"
    ok = attempt(client, h, "quiz-km-0", ci, KM0_RIGHT).json()  # attemptId baru, check-in sama
    assert ok["passed"] and ok["xpAwarded"] == 50
    prog = client.get("/api/v1/me/progress", headers=h).json()
    assert prog["quizzes"]["attempts"] == 2 and prog["quizzes"]["passed"] == 1


def test_invalid_answers_and_quiz_mismatch(client):
    h = register_and_login(client)
    ci = check_in(client, h, "km-0", KM0).json()["checkInId"]
    r = attempt(client, h, "quiz-km-0", ci, [("q-km-0-1", "q-gm-1-true")])
    assert r.status_code == 422 and r.json()["code"] == "INVALID_ANSWERS"
    r = attempt(client, h, "quiz-gedung-merdeka", ci, GM_RIGHT)
    assert r.status_code == 409 and r.json()["code"] == "QUIZ_MISMATCH"


def test_check_in_expired(client, monkeypatch):
    h = register_and_login(client)
    ci = check_in(client, h, "km-0", KM0).json()["checkInId"]
    import sqlite3, os
    conn = sqlite3.connect(os.environ["DATABASE_PATH"])
    conn.execute("UPDATE check_ins SET expires_at = '2000-01-01T00:00:00Z' WHERE id = ?", (ci,))
    conn.commit(); conn.close()
    r = client.get(f"/api/v1/check-ins/{ci}/learning-material", headers=h)
    assert r.status_code == 410 and r.json()["code"] == "CHECK_IN_EXPIRED"
    assert attempt(client, h, "quiz-km-0", ci, KM0_RIGHT).status_code == 410


def test_other_users_check_in_is_hidden(client):
    h1 = register_and_login(client)
    h2 = register_and_login(client)
    ci = check_in(client, h1, "km-0", KM0).json()["checkInId"]
    r = client.get(f"/api/v1/check-ins/{ci}/learning-material", headers=h2)
    assert r.status_code == 404 and r.json()["code"] == "CHECK_IN_NOT_FOUND"


# ---------- Baca ulang dari Paspor ----------
def test_reread_story(client):
    h = register_and_login(client)
    r = client.get("/api/v1/locations/km-0/story", headers=h)
    assert r.status_code == 403 and r.json()["code"] == "LOCATION_NOT_COMPLETED"
    ci = check_in(client, h, "km-0", KM0).json()["checkInId"]
    attempt(client, h, "quiz-km-0", ci, KM0_RIGHT)
    r = client.get("/api/v1/locations/km-0/story?lang=en", headers=h)
    assert r.status_code == 200
    body = r.json()
    assert body["location"]["name"] == "Kilometer Zero" and "quiz" not in body


def test_empty_passport(client):
    h = register_and_login(client)
    p = client.get("/api/v1/me/passport", headers=h).json()
    assert p["tier"] == "none" and p["stamps"] == []
    assert p["progress"]["coreLocations"] == {"completed": 0, "total": 3}


def test_bad_lang_is_validation_error(client):
    h = register_and_login(client)
    r = client.get("/api/v1/missions?lang=fr", headers=h)
    assert r.status_code == 422 and r.json()["code"] == "VALIDATION_ERROR" and "lang" in r.json()["fields"]
