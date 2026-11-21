"""Deteksi Area: verifikasi kehadiran lewat geofence saat check-in."""
import sqlite3

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from .. import events
from ..common import haversine_m, new_id
from ..config import get_settings
from ..db import get_db, iso_plus, now_iso, tx
from ..errors import ApiError
from ..learning import service as learning
from ..security import CurrentUser, current_user

router = APIRouter(prefix="/check-ins", tags=["Deteksi Area"])


class CheckInIn(BaseModel):
    missionId: str = Field(examples=["jejak-kolonial"])
    locationId: str = Field(examples=["km-0"])
    lat: float = Field(ge=-90, le=90, examples=[-6.92125])
    lng: float = Field(ge=-180, le=180, examples=[107.6078])


class CheckInOut(BaseModel):
    checkInId: str
    expiresAt: str
    distanceM: int
    radiusM: int


@router.post("", status_code=201, response_model=CheckInOut, summary="Check-in di titik aktif")
def check_in(body: CheckInIn, user: CurrentUser = Depends(current_user), conn: sqlite3.Connection = Depends(get_db)):
    mission = learning.get_mission(conn, body.missionId)
    if mission is None:
        raise ApiError(404, "MISSION_NOT_FOUND", "Misi tidak ditemukan.")
    steps = learning.mission_steps(conn, mission["id"])
    step = next((s for s in steps if s["location_id"] == body.locationId and s["is_published"]), None)
    if step is None:
        raise ApiError(404, "LOCATION_NOT_IN_MISSION", "Titik ini tidak termasuk dalam misi.")

    completed = learning.completed_step_ids(conn, user.id, mission["id"])
    if step["step_id"] in completed:
        raise ApiError(409, "STEP_ALREADY_COMPLETED", "Titik ini sudah kamu tuntaskan. Lanjut ke titik berikutnya.")
    active = learning.next_step(steps, completed)
    if active is None or active["step_id"] != step["step_id"]:
        raise ApiError(409, "LOCATION_NOT_NEXT", "Titik ini belum aktif. Tuntaskan titik sebelumnya dulu.",
                       nextLocationId=active["location_id"] if active else None)

    # Server menghitung jarak dari koordinat titik kurasi. Koordinat mentah tidak disimpan.
    distance = haversine_m(body.lat, body.lng, step["latitude"], step["longitude"])
    if distance > step["radius_m"]:
        raise ApiError(422, "OUTSIDE_GEOFENCE", "Kamu masih di luar area titik ini. Dekati lokasinya untuk check-in.",
                       distanceM=round(distance), radiusM=step["radius_m"])

    check_in_id = new_id("chk")
    expires_at = iso_plus(get_settings().check_in_ttl_minutes)
    with tx(conn):
        conn.execute(
            "INSERT INTO check_ins (id, user_id, mission_step_id, verified_at, expires_at) VALUES (?, ?, ?, ?, ?)",
            (check_in_id, user.id, step["step_id"], now_iso(), expires_at),
        )
        events.publish(conn, events.PENGGUNA_MASUK_AREA, {
            "userId": user.id, "checkInId": check_in_id, "missionStepId": step["step_id"],
            "locationId": step["location_id"],
        })
    return CheckInOut(checkInId=check_in_id, expiresAt=expires_at, distanceM=round(distance), radiusM=step["radius_m"])
