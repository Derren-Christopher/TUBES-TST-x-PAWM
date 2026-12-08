"""Hash password, JWT, dan dependency autentikasi (Bearer pengguna atau X-API-Key mitra)."""
import base64
import hashlib
import hmac
import os
import sqlite3
from dataclasses import dataclass
from datetime import timedelta

import jwt
from fastapi import Depends, Header
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from .config import get_settings
from .db import get_db, to_iso, utcnow
from .errors import ApiError

_bearer = HTTPBearer(auto_error=False, description="Token dari POST /auth/login")


# ---------- Password (PBKDF2-SHA256, stdlib — aman dipakai di STB ARM tanpa library native) ----------
def hash_password(password: str) -> str:
    iterations = get_settings().password_iterations
    salt = os.urandom(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, iterations)
    return "pbkdf2_sha256${}${}${}".format(
        iterations, base64.b64encode(salt).decode(), base64.b64encode(digest).decode()
    )


def verify_password(password: str, stored: str) -> bool:
    try:
        algo, iterations, salt_b64, digest_b64 = stored.split("$")
        if algo != "pbkdf2_sha256":
            return False
        digest = hashlib.pbkdf2_hmac(
            "sha256", password.encode("utf-8"), base64.b64decode(salt_b64), int(iterations)
        )
        return hmac.compare_digest(digest, base64.b64decode(digest_b64))
    except (ValueError, TypeError):
        return False


# Hash dummy agar waktu respons login sama untuk email yang tidak terdaftar.
_DUMMY_HASH: str | None = None


def dummy_verify(password: str) -> None:
    global _DUMMY_HASH
    if _DUMMY_HASH is None:
        _DUMMY_HASH = hash_password("dummy-password")
    verify_password(password, _DUMMY_HASH)


# ---------- JWT ----------
def create_token(user_id: str) -> tuple[str, str]:
    settings = get_settings()
    expires = utcnow() + timedelta(hours=settings.token_ttl_hours)
    token = jwt.encode({"sub": user_id, "exp": expires}, settings.jwt_secret, algorithm="HS256")
    return token, to_iso(expires)


@dataclass
class CurrentUser:
    id: str
    name: str
    email: str


def _user_from_token(token: str, conn: sqlite3.Connection) -> CurrentUser:
    try:
        payload = jwt.decode(token, get_settings().jwt_secret, algorithms=["HS256"])
    except jwt.ExpiredSignatureError:
        raise ApiError(401, "TOKEN_EXPIRED", "Sesi login sudah habis. Silakan masuk lagi.")
    except jwt.InvalidTokenError:
        raise ApiError(401, "TOKEN_INVALID", "Token tidak valid. Silakan masuk lagi.")
    row = conn.execute(
        "SELECT id, name, email FROM user_accounts WHERE id = ?", (payload.get("sub"),)
    ).fetchone()
    if row is None:
        raise ApiError(401, "TOKEN_INVALID", "Akun tidak ditemukan. Silakan masuk lagi.")
    return CurrentUser(id=row["id"], name=row["name"], email=row["email"])


def current_user(
    creds: HTTPAuthorizationCredentials | None = Depends(_bearer),
    conn: sqlite3.Connection = Depends(get_db),
) -> CurrentUser:
    if creds is None or creds.scheme.lower() != "bearer":
        raise ApiError(401, "UNAUTHORIZED", "Masuk terlebih dahulu untuk mengakses fitur ini.")
    return _user_from_token(creds.credentials, conn)


@dataclass
class CatalogCaller:
    """Pemanggil katalog lokasi: pengguna aplikasi (Bearer) atau kelompok mitra (X-API-Key)."""
    user: CurrentUser | None
    partner: bool


def catalog_caller(
    creds: HTTPAuthorizationCredentials | None = Depends(_bearer),
    x_api_key: str | None = Header(default=None, alias="X-API-Key", description="API key kelompok mitra"),
    conn: sqlite3.Connection = Depends(get_db),
) -> CatalogCaller:
    if x_api_key:
        keys = get_settings().partner_api_keys
        if any(hmac.compare_digest(x_api_key, k) for k in keys):
            return CatalogCaller(user=None, partner=True)
        raise ApiError(401, "API_KEY_INVALID", "API key tidak valid.")
    if creds is not None and creds.scheme.lower() == "bearer":
        return CatalogCaller(user=_user_from_token(creds.credentials, conn), partner=False)
    raise ApiError(401, "UNAUTHORIZED", "Sertakan token Bearer atau header X-API-Key.")
