"""Pembelajaran: daftar & detail misi, materi setelah check-in, dan penilaian kuis."""
import hashlib
import json
import sqlite3

from fastapi import APIRouter, Depends, Query
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from .. import events
from ..common import Lang, location_summary, new_id, pick
from ..db import get_db, now_iso, parse_iso, tx, utcnow
from ..errors import ApiError
from ..location_content import repo as content
from ..security import CurrentUser, current_user
from . import service

router = APIRouter(tags=["Pembelajaran"])


# ---------------- Misi ----------------
@router.get("/missions", summary="Daftar misi di satu kota")
def list_missions(
    city: str = Query("bandung"),
    lang: Lang = Query("id"),
    user: CurrentUser = Depends(current_user),
    conn: sqlite3.Connection = Depends(get_db),
):
    # Misi rahasia tidak ditampilkan di daftar; tetap bisa dibuka lewat ID bila diketahui.
    rows = conn.execute(
        """SELECT m.*, COUNT(s.id) AS step_count,
                  SUM(CASE WHEN c.id IS NOT NULL THEN 1 ELSE 0 END) AS done_count
           FROM missions m
           LEFT JOIN mission_steps s ON s.mission_id = m.id
           LEFT JOIN step_completions c ON c.mission_step_id = s.id AND c.user_id = ?
           WHERE m.city_id = ? AND m.is_published = 1 AND m.kind = 'core'
           GROUP BY m.id ORDER BY m.id""",
        (user.id, city),
    ).fetchall()
    items = []
    for r in rows:
        done, total = r["done_count"] or 0, r["step_count"]
        status = "completed" if total and done == total else "in_progress" if done else "not_started"
        items.append({
            "id": r["id"], "cityId": r["city_id"], "kind": r["kind"],
            "title": pick(r, "title", lang), "description": pick(r, "description", lang),
            "coverUrl": r["cover_url"], "stepCount": total, "completedSteps": done, "status": status,
        })
    return {"items": items}


@router.get("/missions/{mission_id}", summary="Detail misi, urutan titik, dan status langkah")
def get_mission(
    mission_id: str,
    lang: Lang = Query("id"),
    user: CurrentUser = Depends(current_user),
    conn: sqlite3.Connection = Depends(get_db),
):
    m = service.get_mission(conn, mission_id)
    if m is None:
        raise ApiError(404, "MISSION_NOT_FOUND", "Misi tidak ditemukan.")
    steps = service.mission_steps(conn, mission_id)
    completed = service.completed_step_ids(conn, user.id, mission_id)
    active = service.next_step(steps, completed)
    return {
        "id": m["id"], "cityId": m["city_id"], "kind": m["kind"],
        "title": pick(m, "title", lang), "description": pick(m, "description", lang), "coverUrl": m["cover_url"],
        "totalSteps": len(steps), "completedSteps": len(completed), "isCompleted": active is None and bool(steps),
        "nextLocationId": active["location_id"] if active else None,
        "steps": [
            {"stepId": s["step_id"], "position": s["position"], "status": service.step_status(s, completed, active),
             "location": location_summary(s, lang)}
            for s in steps
        ],
    }


# ---------------- Materi setelah check-in ----------------
def _load_check_in(conn: sqlite3.Connection, check_in_id: str, user_id: str, *, allow_expired: bool = False):
    row = conn.execute(
        """SELECT c.*, s.location_id, s.mission_id, m.city_id
           FROM check_ins c
           JOIN mission_steps s ON s.id = c.mission_step_id
           JOIN missions m ON m.id = s.mission_id
           WHERE c.id = ? AND c.user_id = ?""",
        (check_in_id, user_id),
    ).fetchone()
    if row is None:
        raise ApiError(404, "CHECK_IN_NOT_FOUND", "Check-in tidak ditemukan.")
    if not allow_expired and parse_iso(row["expires_at"]) <= utcnow():
        raise ApiError(410, "CHECK_IN_EXPIRED", "Check-in sudah kedaluwarsa. Lakukan check-in ulang di lokasi.")
    return row


def _quiz_for_step(conn: sqlite3.Connection, mission_step_id: str):
    return conn.execute("SELECT * FROM quizzes WHERE mission_step_id = ?", (mission_step_id,)).fetchone()


def _questions(conn: sqlite3.Connection, quiz_id: str):
    qs = conn.execute("SELECT * FROM quiz_questions WHERE quiz_id = ? ORDER BY position", (quiz_id,)).fetchall()
    opts = conn.execute(
        """SELECT o.* FROM quiz_options o JOIN quiz_questions q ON q.id = o.question_id
           WHERE q.quiz_id = ? ORDER BY o.position""",
        (quiz_id,),
    ).fetchall()
    by_q: dict[str, list] = {}
    for o in opts:
        by_q.setdefault(o["question_id"], []).append(o)
    return qs, by_q


@router.get("/check-ins/{check_in_id}/learning-material", summary="Kartu cerita dan kuis untuk check-in aktif")
def learning_material(
    check_in_id: str,
    lang: Lang = Query("id"),
    user: CurrentUser = Depends(current_user),
    conn: sqlite3.Connection = Depends(get_db),
):
    ci = _load_check_in(conn, check_in_id, user.id)
    loc = content.get_published(conn, ci["location_id"])
    quiz = _quiz_for_step(conn, ci["mission_step_id"])
    if loc is None or quiz is None:
        raise ApiError(404, "MATERIAL_NOT_FOUND", "Materi untuk titik ini belum tersedia.")
    qs, by_q = _questions(conn, quiz["id"])
    return {
        "checkInId": ci["id"], "expiresAt": ci["expires_at"],
        "location": content.location_header(loc, lang),
        "story": content.story_card(conn, loc["id"], lang),
        "quiz": {
            "quizId": quiz["id"], "passPercent": quiz["pass_percent"], "xpReward": quiz["xp_reward"],
            # Kunci jawaban (is_correct) tidak pernah dikirim ke aplikasi.
            "questions": [
                {"questionId": q["id"], "kind": q["kind"], "prompt": pick(q, "prompt", lang),
                 "options": [{"optionId": o["id"], "label": pick(o, "label", lang)} for o in by_q.get(q["id"], [])]}
                for q in qs
            ],
        },
    }


# ---------------- Penilaian kuis ----------------
class AnswerIn(BaseModel):
    questionId: str
    optionId: str


class AttemptIn(BaseModel):
    attemptId: str = Field(min_length=8, max_length=64, description="UUID buatan aplikasi; dipakai ulang saat kirim ulang",
                           examples=["82abef8e-3943-4c5a-8ffe-52bd18b2058e"])
    checkInId: str
    answers: list[AnswerIn] = Field(min_length=1)


def _request_hash(quiz_id: str, body: AttemptIn) -> str:
    canonical = {
        "quizId": quiz_id,
        "checkInId": body.checkInId,
        "answers": sorted([a.questionId, a.optionId] for a in body.answers),
    }
    return hashlib.sha256(json.dumps(canonical, sort_keys=True, separators=(",", ":")).encode()).hexdigest()


@router.post("/quizzes/{quiz_id}/attempts", summary="Kirim jawaban kuis",
             responses={200: {"description": "Pengiriman ulang dengan attemptId yang sama; hasil sebelumnya"},
                        201: {"description": "Percobaan baru dinilai"}})
def submit_attempt(
    quiz_id: str,
    body: AttemptIn,
    lang: Lang = Query("id"),
    user: CurrentUser = Depends(current_user),
    conn: sqlite3.Connection = Depends(get_db),
):
    req_hash = _request_hash(quiz_id, body)
    with tx(conn):
        # 1) Idempotensi: attemptId yang sama mengembalikan respons asli, meski check-in sudah kedaluwarsa.
        prev = conn.execute(
            "SELECT request_hash, response_json FROM quiz_attempts WHERE user_id = ? AND client_attempt_id = ?",
            (user.id, body.attemptId),
        ).fetchone()
        if prev is not None:
            if prev["request_hash"] != req_hash:
                raise ApiError(409, "ATTEMPT_ID_CONFLICT", "attemptId ini sudah dipakai untuk jawaban yang berbeda.")
            return JSONResponse(status_code=200, content=json.loads(prev["response_json"]))

        # 2) Validasi check-in, kuis, dan jawaban.
        ci = _load_check_in(conn, body.checkInId, user.id)
        quiz = conn.execute("SELECT * FROM quizzes WHERE id = ?", (quiz_id,)).fetchone()
        if quiz is None:
            raise ApiError(404, "QUIZ_NOT_FOUND", "Kuis tidak ditemukan.")
        if quiz["mission_step_id"] != ci["mission_step_id"]:
            raise ApiError(409, "QUIZ_MISMATCH", "Kuis ini bukan untuk titik yang kamu check-in.")
        qs, by_q = _questions(conn, quiz_id)
        answers: dict[str, str] = {}
        for a in body.answers:
            if a.questionId in answers:
                raise ApiError(422, "INVALID_ANSWERS", "Setiap soal hanya boleh dijawab sekali.")
            answers[a.questionId] = a.optionId
        if set(answers) != {q["id"] for q in qs}:
            raise ApiError(422, "INVALID_ANSWERS", "Jawab semua soal sebelum mengirim.")
        correct = 0
        for q in qs:
            option = next((o for o in by_q.get(q["id"], []) if o["id"] == answers[q["id"]]), None)
            if option is None:
                raise ApiError(422, "INVALID_ANSWERS", "Ada pilihan jawaban yang tidak sesuai dengan soalnya.")
            correct += option["is_correct"]
        total = len(qs)
        score = round(correct * 100 / total, 2)
        passed = score >= quiz["pass_percent"]

        # 3) Simpan percobaan, lalu penyelesaian dan reward dalam transaksi yang sama.
        attempt_id = new_id("att")
        conn.execute(
            """INSERT INTO quiz_attempts (id, user_id, check_in_id, quiz_id, client_attempt_id, request_hash,
                   correct_count, question_count, score_percent, passed, response_json, submitted_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '{}', ?)""",
            (attempt_id, user.id, ci["id"], quiz_id, body.attemptId, req_hash, correct, total, score, int(passed), now_iso()),
        )
        completion_id = service.complete_step(conn, user.id, ci["mission_step_id"], attempt_id) if passed else None
        result = events.publish(conn, events.KUIS_SELESAI, {
            "userId": user.id, "quizAttemptId": attempt_id, "passed": passed, "completionId": completion_id,
            "missionStepId": ci["mission_step_id"], "missionId": ci["mission_id"], "locationId": ci["location_id"],
            "cityId": ci["city_id"], "xpReward": quiz["xp_reward"], "lang": lang,
        }).results

        steps = service.mission_steps(conn, ci["mission_id"])
        completed = service.completed_step_ids(conn, user.id, ci["mission_id"])
        nxt = service.next_step(steps, completed)
        response = {
            "attemptId": body.attemptId,
            "quizId": quiz_id,
            "correctCount": correct,
            "questionCount": total,
            "scorePercent": score,
            "passed": passed,
            "xpAwarded": result.get("xpAwarded", 0),
            "newStamp": result.get("newStamp"),
            "passportTier": result.get("passportTier"),
            "cityCompleted": result.get("cityCompleted", False),
            "missionCompleted": nxt is None,
            "nextLocation": ({"id": nxt["location_id"], "name": pick(nxt, "name", lang), "address": nxt["address"]}
                             if nxt else None),
        }
        conn.execute("UPDATE quiz_attempts SET response_json = ? WHERE id = ?", (json.dumps(response), attempt_id))
    return JSONResponse(status_code=201, content=response)
