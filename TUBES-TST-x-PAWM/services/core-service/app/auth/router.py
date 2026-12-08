"""Autentikasi Pengguna (subdomain generic): daftar akun dan login."""
import re
import sqlite3

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from ..common import new_id
from ..db import get_db, now_iso, tx
from ..errors import ApiError, validation_error
from ..security import create_token, dummy_verify, hash_password, verify_password

router = APIRouter(prefix="/auth", tags=["Autentikasi"])

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class RegisterIn(BaseModel):
    name: str = Field(default="", examples=["Nadia Putri"])
    email: str = Field(default="", examples=["nadia@contoh.id"])
    password: str = Field(default="", examples=["rahasia123"])
    passwordConfirm: str = Field(default="", examples=["rahasia123"])


class UserOut(BaseModel):
    id: str
    name: str
    email: str


class LoginIn(BaseModel):
    email: str = Field(examples=["demo@lokacerita.id"])
    password: str = Field(examples=["lokacerita123"])


class LoginOut(BaseModel):
    token: str
    expiresAt: str
    user: UserOut


def normalize_email(email: str) -> str:
    return email.strip().lower()


@router.post("/register", status_code=201, response_model=UserOut, summary="Daftar akun baru")
def register(body: RegisterIn, conn: sqlite3.Connection = Depends(get_db)):
    name = body.name.strip()
    email = normalize_email(body.email)
    fields: dict[str, str] = {}
    if not name:
        fields["name"] = "Nama wajib diisi."
    elif len(name) > 80:
        fields["name"] = "Nama maksimal 80 karakter."
    if not email:
        fields["email"] = "Email wajib diisi."
    elif not EMAIL_RE.match(email) or len(email) > 254:
        fields["email"] = "Format email belum benar."
    if len(body.password) < 8:
        fields["password"] = "Kata sandi minimal 8 karakter."
    elif len(body.password) > 128:
        fields["password"] = "Kata sandi maksimal 128 karakter."
    if body.passwordConfirm != body.password:
        fields["passwordConfirm"] = "Konfirmasi kata sandi belum sama."
    if fields:
        raise validation_error(fields)

    user_id = new_id("usr")
    password_hash = hash_password(body.password)
    try:
        with tx(conn):
            conn.execute(
                "INSERT INTO user_accounts (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
                (user_id, name, email, password_hash, now_iso()),
            )
    except sqlite3.IntegrityError:
        raise ApiError(409, "EMAIL_ALREADY_USED", "Email ini sudah terdaftar. Coba masuk.",
                       fields={"email": "Email ini sudah terdaftar."})
    return UserOut(id=user_id, name=name, email=email)


@router.post("/login", response_model=LoginOut, summary="Masuk dan dapatkan token")
def login(body: LoginIn, conn: sqlite3.Connection = Depends(get_db)):
    row = conn.execute(
        "SELECT id, name, email, password_hash FROM user_accounts WHERE email = ?",
        (normalize_email(body.email),),
    ).fetchone()
    if row is None:
        dummy_verify(body.password)
        raise ApiError(401, "INVALID_CREDENTIALS", "Email atau kata sandi salah.")
    if not verify_password(body.password, row["password_hash"]):
        raise ApiError(401, "INVALID_CREDENTIALS", "Email atau kata sandi salah.")
    token, expires_at = create_token(row["id"])
    return LoginOut(token=token, expiresAt=expires_at,
                    user=UserOut(id=row["id"], name=row["name"], email=row["email"]))
