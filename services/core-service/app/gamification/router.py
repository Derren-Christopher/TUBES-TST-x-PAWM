"""Progres & Gamifikasi: XP per penyelesaian langkah dan rangkuman progres pengguna.
Level, badge, streak, dan leaderboard menyusul setelah MVP (lihat dokumen acuan)."""
import sqlite3

from fastapi import APIRouter, Depends, Query

from .. import events
from ..db import get_db
from ..security import CurrentUser, current_user

router = APIRouter(prefix="/me", tags=["Progres & Gamifikasi"])


@events.subscribe(events.KUIS_SELESAI)
def award_xp(conn: sqlite3.Connection, event: events.Event):
    completion_id = event.payload.get("completionId")
    if not event.payload["passed"] or not completion_id:
        return {"xpAwarded": 0}
    amount = int(event.payload["xpReward"])
    # completion_id sebagai PK menjamin satu reward per penyelesaian langkah.
    conn.execute("INSERT OR IGNORE INTO xp_rewards (completion_id, amount) VALUES (?, ?)", (completion_id, amount))
    return {"xpAwarded": amount}


def total_xp(conn: sqlite3.Connection, user_id: str, city_id: str) -> int:
    row = conn.execute(
        """SELECT COALESCE(SUM(x.amount), 0) AS xp
           FROM xp_rewards x
           JOIN step_completions c ON c.id = x.completion_id
           JOIN mission_steps s ON s.id = c.mission_step_id
           JOIN missions m ON m.id = s.mission_id
           WHERE c.user_id = ? AND m.city_id = ?""",
        (user_id, city_id),
    ).fetchone()
    return int(row["xp"])


@router.get("/progress", summary="Total XP kota dan rangkuman kuis")
def my_progress(
    city: str = Query("bandung"),
    user: CurrentUser = Depends(current_user),
    conn: sqlite3.Connection = Depends(get_db),
):
    quizzes_total = conn.execute(
        """SELECT COUNT(*) AS n FROM quizzes q
           JOIN mission_steps s ON s.id = q.mission_step_id
           JOIN missions m ON m.id = s.mission_id
           WHERE m.city_id = ? AND m.is_published = 1""",
        (city,),
    ).fetchone()["n"]
    stats = conn.execute(
        """SELECT COUNT(*) AS attempts,
                  COUNT(DISTINCT CASE WHEN a.passed = 1 THEN a.quiz_id END) AS passed
           FROM quiz_attempts a
           JOIN quizzes q ON q.id = a.quiz_id
           JOIN mission_steps s ON s.id = q.mission_step_id
           JOIN missions m ON m.id = s.mission_id
           WHERE a.user_id = ? AND m.city_id = ?""",
        (user.id, city),
    ).fetchone()
    passed = stats["passed"] or 0
    return {
        "user": {"id": user.id, "name": user.name, "email": user.email},
        "cityId": city,
        "totalXp": total_xp(conn, user.id, city),
        "quizzes": {
            "total": quizzes_total,
            "passed": passed,
            "remaining": max(quizzes_total - passed, 0),
            "attempts": stats["attempts"] or 0,
        },
    }
