import os
import sys
import uuid
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

# Koordinat seed (sama persis dengan seeds/bandung.py) agar check-in berhasil.
KM0 = (-6.921381534111622, 107.61117211799434)
MERDEKA = (-6.92114, 107.60922)
ITB = (-6.8924251, 107.6099353)


@pytest.fixture()
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("DATABASE_PATH", str(tmp_path / "test.db"))
    monkeypatch.setenv("JWT_SECRET", "test-secret-that-is-long-enough-for-hs256")
    monkeypatch.setenv("PARTNER_API_KEYS", "mitra-jejakbandung,mitra-transitku")
    monkeypatch.setenv("PASSWORD_ITERATIONS", "1000")  # test cepat
    from fastapi.testclient import TestClient
    from app.main import create_app

    with TestClient(create_app()) as c:
        yield c


def register_and_login(client, email=None):
    email = email or f"user-{uuid.uuid4().hex[:8]}@contoh.id"
    r = client.post("/api/v1/auth/register", json={
        "name": "Nadia Putri", "email": email, "password": "rahasia123", "passwordConfirm": "rahasia123"})
    assert r.status_code == 201, r.text
    r = client.post("/api/v1/auth/login", json={"email": email, "password": "rahasia123"})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['token']}"}


def check_in(client, h, location_id, coords, mission_id="jejak-kolonial"):
    return client.post("/api/v1/check-ins", headers=h, json={
        "missionId": mission_id, "locationId": location_id, "lat": coords[0], "lng": coords[1]})


def attempt(client, h, quiz_id, check_in_id, answers, attempt_id=None):
    return client.post(f"/api/v1/quizzes/{quiz_id}/attempts", headers=h, json={
        "attemptId": attempt_id or str(uuid.uuid4()), "checkInId": check_in_id,
        "answers": [{"questionId": q, "optionId": o} for q, o in answers]})
