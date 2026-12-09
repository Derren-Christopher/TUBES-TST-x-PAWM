"""Memasukkan seed data (idempoten). Jalankan manual: python -m app.seed"""
import sqlite3
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from seeds import bandung  # noqa: E402

from .common import new_id  # noqa: E402
from .config import get_settings  # noqa: E402
from .db import connect, migrate, now_iso, tx  # noqa: E402
from .security import hash_password  # noqa: E402


def _upsert(conn: sqlite3.Connection, table: str, row: dict, key: tuple[str, ...]) -> None:
    cols = list(row)
    updates = [c for c in cols if c not in key]
    sql = f"INSERT INTO {table} ({', '.join(cols)}) VALUES ({', '.join('?' for _ in cols)})"
    sql += f" ON CONFLICT ({', '.join(key)}) DO " + (
        "UPDATE SET " + ", ".join(f"{c} = excluded.{c}" for c in updates) if updates else "NOTHING"
    )
    conn.execute(sql, [row[c] for c in cols])


def seed(conn: sqlite3.Connection) -> None:
    settings = get_settings()
    with tx(conn):
        for c in bandung.CITIES:
            _upsert(conn, "cities", c, ("id",))
        for loc in bandung.LOCATIONS:
            row = {k: v for k, v in loc.items() if k != "radius_m"}
            _upsert(conn, "locations", row, ("id",))
            _upsert(conn, "geofences", {"location_id": loc["id"], "radius_m": loc["radius_m"]}, ("location_id",))
        for entry in bandung.CATALOG_DESCRIPTIONS:
            description = dict(entry)
            fun_fact = description.pop("fun_fact", None)
            _upsert(conn, "location_catalog_descriptions", description, ("location_id",))
            if fun_fact is not None:
                _upsert(conn, "location_catalog_fun_facts",
                        {"location_id": entry["location_id"], **fun_fact}, ("location_id",))
        for s in bandung.STORIES:
            _upsert(conn, "stories", {"id": s["id"], "location_id": s["location_id"], "label": s["label"]}, ("id",))
            for lang, (title, body) in s["translations"].items():
                _upsert(conn, "story_translations", {"story_id": s["id"], "lang": lang, "title": title, "body": body},
                        ("story_id", "lang"))
            for src in s["sources"]:
                _upsert(conn, "story_sources", {**src, "story_id": s["id"]}, ("id",))
            for m in s["media"]:
                _upsert(conn, "story_media", {**m, "story_id": s["id"]}, ("id",))
        for m in bandung.MISSIONS:
            row = {k: v for k, v in m.items() if k != "steps"}
            _upsert(conn, "missions", row, ("id",))
            for st in m["steps"]:
                _upsert(conn, "mission_steps", {"id": st["id"], "mission_id": m["id"], "location_id": st["location_id"],
                                                "position": st["position"]}, ("id",))
                q = st["quiz"]
                _upsert(conn, "quizzes", {"id": q["id"], "mission_step_id": st["id"], "pass_percent": q["pass_percent"],
                                          "xp_reward": q["xp_reward"]}, ("id",))
                for qq in q["questions"]:
                    _upsert(conn, "quiz_questions", {"id": qq["id"], "quiz_id": q["id"], "position": qq["position"],
                                                     "kind": qq["kind"], "prompt_id": qq["prompt_id"],
                                                     "prompt_en": qq["prompt_en"]}, ("id",))
                    for pos, o in enumerate(qq["options"], start=1):
                        _upsert(conn, "quiz_options", {**o, "question_id": qq["id"], "position": pos}, ("id",))
        # Akun demo untuk asisten dan kelompok mitra (tidak menimpa password bila sudah ada).
        email = settings.demo_email.strip().lower()
        if conn.execute("SELECT 1 FROM user_accounts WHERE email = ?", (email,)).fetchone() is None:
            conn.execute(
                "INSERT INTO user_accounts (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
                (new_id("usr"), "Akun Demo", email, hash_password(settings.demo_password), now_iso()),
            )


if __name__ == "__main__":
    connection = connect()
    print("Migrasi:", migrate(connection) or "tidak ada yang baru")
    seed(connection)
    print("Seed selesai.")
