"""Pembelajaran: urutan langkah misi, status per pengguna, dan penyelesaian langkah."""
import sqlite3

from ..common import new_id
from ..db import now_iso

STEP_SELECT = """
SELECT s.id AS step_id, s.mission_id, s.position, s.location_id,
       l.id, l.city_id, l.name_id, l.name_en, l.address, l.category, l.latitude, l.longitude,
       l.is_published, g.radius_m
FROM mission_steps s
JOIN locations l ON l.id = s.location_id
JOIN geofences g ON g.location_id = l.id
"""


def get_mission(conn: sqlite3.Connection, mission_id: str):
    return conn.execute("SELECT * FROM missions WHERE id = ? AND is_published = 1", (mission_id,)).fetchone()


def mission_steps(conn: sqlite3.Connection, mission_id: str):
    return conn.execute(STEP_SELECT + " WHERE s.mission_id = ? ORDER BY s.position", (mission_id,)).fetchall()


def completed_step_ids(conn: sqlite3.Connection, user_id: str, mission_id: str) -> set[str]:
    rows = conn.execute(
        """SELECT c.mission_step_id FROM step_completions c
           JOIN mission_steps s ON s.id = c.mission_step_id
           WHERE c.user_id = ? AND s.mission_id = ?""",
        (user_id, mission_id),
    ).fetchall()
    return {r["mission_step_id"] for r in rows}


def next_step(steps, completed: set[str]):
    """Titik aktif = langkah pertama (menurut position) yang belum dituntaskan."""
    for step in steps:
        if step["step_id"] not in completed:
            return step
    return None


def step_status(step, completed: set[str], active) -> str:
    if step["step_id"] in completed:
        return "completed"
    if active is not None and step["step_id"] == active["step_id"]:
        return "active"
    return "locked"


def is_mission_completed(conn: sqlite3.Connection, user_id: str, mission_id: str) -> bool:
    row = conn.execute(
        """SELECT COUNT(*) AS total,
                  SUM(CASE WHEN c.id IS NOT NULL THEN 1 ELSE 0 END) AS done
           FROM mission_steps s
           LEFT JOIN step_completions c ON c.mission_step_id = s.id AND c.user_id = ?
           WHERE s.mission_id = ?""",
        (user_id, mission_id),
    ).fetchone()
    return row["total"] > 0 and row["done"] == row["total"]


def complete_step(conn: sqlite3.Connection, user_id: str, mission_step_id: str, quiz_attempt_id: str) -> str | None:
    """Catat penyelesaian langkah. Mengembalikan None bila langkah sudah pernah dituntaskan
    (UNIQUE(user_id, mission_step_id) mencegah duplikasi)."""
    existing = conn.execute(
        "SELECT id FROM step_completions WHERE user_id = ? AND mission_step_id = ?", (user_id, mission_step_id)
    ).fetchone()
    if existing:
        return None
    completion_id = new_id("cmp")
    conn.execute(
        "INSERT INTO step_completions (id, user_id, mission_step_id, quiz_attempt_id, completed_at) VALUES (?, ?, ?, ?, ?)",
        (completion_id, user_id, mission_step_id, quiz_attempt_id, now_iso()),
    )
    return completion_id
