"""Paspor & Koleksi: stempel lokasi, paspor per kota, dan tier koleksi (none, gold, special)."""
import sqlite3

from fastapi import APIRouter, Depends, Query

from .. import events
from ..common import Lang, new_id, pick
from ..db import get_db
from ..learning import service as learning
from ..security import CurrentUser, current_user

router = APIRouter(prefix="/me", tags=["Paspor & Koleksi"])


def _published_missions(conn: sqlite3.Connection, city_id: str):
    return conn.execute("SELECT id, kind FROM missions WHERE city_id = ? AND is_published = 1", (city_id,)).fetchall()


def compute_tier(conn: sqlite3.Connection, user_id: str, city_id: str, passport_id: str | None) -> str:
    missions = _published_missions(conn, city_id)
    core = [m for m in missions if m["kind"] == "core"]
    if not core or not all(learning.is_mission_completed(conn, user_id, m["id"]) for m in core):
        return "none"
    city = conn.execute("SELECT special_tier_enabled FROM cities WHERE id = ?", (city_id,)).fetchone()
    secret = [m for m in missions if m["kind"] == "secret"]
    if city and city["special_tier_enabled"] and secret and passport_id:
        all_missions_done = all(learning.is_mission_completed(conn, user_id, m["id"]) for m in missions)
        missing_stamp = conn.execute(
            """SELECT 1 FROM mission_steps s
               JOIN missions m ON m.id = s.mission_id
               JOIN locations l ON l.id = s.location_id
               WHERE m.city_id = ? AND m.is_published = 1 AND l.is_published = 1
                 AND NOT EXISTS (SELECT 1 FROM passport_stamps p WHERE p.passport_id = ? AND p.location_id = s.location_id)
               LIMIT 1""",
            (city_id, passport_id),
        ).fetchone()
        if all_missions_done and missing_stamp is None:
            return "special"
    return "gold"


def _passport(conn: sqlite3.Connection, user_id: str, city_id: str):
    return conn.execute("SELECT * FROM passports WHERE user_id = ? AND city_id = ?", (user_id, city_id)).fetchone()


@events.subscribe(events.KUIS_SELESAI)
def issue_stamp(conn: sqlite3.Connection, event: events.Event):
    p = event.payload
    user_id, city_id, completion_id = p["userId"], p["cityId"], p.get("completionId")
    passport = _passport(conn, user_id, city_id)
    if not p["passed"] or not completion_id:
        return {"passportTier": passport["tier"] if passport else "none"}

    # Paspor dibuat saat stempel pertama terbit.
    if passport is None:
        conn.execute("INSERT INTO passports (id, user_id, city_id, tier) VALUES (?, ?, ?, 'none')",
                     (new_id("psp"), user_id, city_id))
        passport = _passport(conn, user_id, city_id)

    # Cocokkan pengguna, kota, dan lokasi dengan penyelesaian sumbernya sebelum menerbitkan stempel.
    src = conn.execute(
        """SELECT c.completed_at, s.location_id, m.city_id, l.name_id, l.name_en, l.address
           FROM step_completions c
           JOIN mission_steps s ON s.id = c.mission_step_id
           JOIN missions m ON m.id = s.mission_id
           JOIN locations l ON l.id = s.location_id
           WHERE c.id = ? AND c.user_id = ?""",
        (completion_id, user_id),
    ).fetchone()
    new_stamp = None
    if src and src["city_id"] == city_id and src["location_id"] == p["locationId"]:
        cur = conn.execute(
            """INSERT OR IGNORE INTO passport_stamps (passport_id, location_id, source_completion_id, stamped_at)
               VALUES (?, ?, ?, ?)""",
            (passport["id"], src["location_id"], completion_id, src["completed_at"]),
        )
        if cur.rowcount:
            new_stamp = {"locationId": src["location_id"], "name": pick(src, "name", p.get("lang", "id")),
                         "address": src["address"], "stampedAt": src["completed_at"]}

    old_tier = passport["tier"]
    new_tier = compute_tier(conn, user_id, city_id, passport["id"])
    if new_tier != old_tier:
        conn.execute("UPDATE passports SET tier = ? WHERE id = ?", (new_tier, passport["id"]))
    city_completed = old_tier == "none" and new_tier in ("gold", "special")
    if city_completed:
        events.publish(conn, events.KOTA_DITUNTASKAN, {"userId": user_id, "cityId": city_id, "tier": new_tier})
    return {"newStamp": new_stamp, "passportTier": new_tier, "cityCompleted": city_completed}


@router.get("/passport", summary="Paspor kota: stempel, progres koleksi, dan tier")
def my_passport(
    city: str = Query("bandung"),
    lang: Lang = Query("id"),
    user: CurrentUser = Depends(current_user),
    conn: sqlite3.Connection = Depends(get_db),
):
    city_row = conn.execute("SELECT id, name FROM cities WHERE id = ?", (city,)).fetchone()
    passport = _passport(conn, user.id, city)
    stamps = []
    if passport:
        stamps = conn.execute(
            """SELECT p.location_id, p.stamped_at, l.name_id, l.name_en, l.address
               FROM passport_stamps p JOIN locations l ON l.id = p.location_id
               WHERE p.passport_id = ? ORDER BY p.stamped_at DESC, l.name_id""",
            (passport["id"],),
        ).fetchall()
    core = [m for m in _published_missions(conn, city) if m["kind"] == "core"]
    core_locations = {
        r["location_id"] for r in conn.execute(
            """SELECT DISTINCT s.location_id FROM mission_steps s JOIN missions m ON m.id = s.mission_id
               WHERE m.city_id = ? AND m.is_published = 1 AND m.kind = 'core'""",
            (city,),
        )
    }
    stamped = {s["location_id"] for s in stamps}
    return {
        "cityId": city,
        "cityName": city_row["name"] if city_row else city,
        "tier": passport["tier"] if passport else "none",
        "stamps": [
            {"locationId": s["location_id"], "name": pick(s, "name", lang), "address": s["address"],
             "stampedAt": s["stamped_at"]}
            for s in stamps
        ],
        "progress": {
            "coreLocations": {"completed": len(core_locations & stamped), "total": len(core_locations)},
            "coreMissions": {
                "completed": sum(1 for m in core if learning.is_mission_completed(conn, user.id, m["id"])),
                "total": len(core),
            },
        },
    }
