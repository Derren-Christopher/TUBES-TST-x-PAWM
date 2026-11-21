"""Format error konsisten: {"code": "...", "message": "..."} (+ "fields" untuk VALIDATION_ERROR)."""
from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException


class ApiError(Exception):
    def __init__(self, status: int, code: str, message: str, **extra: Any):
        self.status = status
        self.code = code
        self.message = message
        self.extra = extra


def validation_error(fields: dict[str, str]) -> ApiError:
    return ApiError(422, "VALIDATION_ERROR", "Periksa kembali isian yang ditandai.", fields=fields)


_PYDANTIC_MESSAGES = {
    "missing": "Wajib diisi.",
    "string_type": "Harus berupa teks.",
    "float_parsing": "Harus berupa angka.",
    "float_type": "Harus berupa angka.",
    "list_type": "Harus berupa daftar.",
    "string_pattern_mismatch": "Nilai tidak didukung.",
    "literal_error": "Nilai tidak didukung.",
    "greater_than_equal": "Nilai terlalu kecil.",
    "less_than_equal": "Nilai terlalu besar.",
    "string_too_short": "Terlalu pendek.",
    "string_too_long": "Terlalu panjang.",
    "too_short": "Tidak boleh kosong.",
    "json_invalid": "JSON tidak valid.",
}


def install_handlers(app: FastAPI) -> None:
    @app.exception_handler(ApiError)
    async def _api_error(_: Request, exc: ApiError):
        body = {"code": exc.code, "message": exc.message, **exc.extra}
        return JSONResponse(status_code=exc.status, content=body)

    @app.exception_handler(RequestValidationError)
    async def _validation(_: Request, exc: RequestValidationError):
        fields: dict[str, str] = {}
        for err in exc.errors():
            loc = [str(p) for p in err.get("loc", []) if p not in ("body", "query", "path")]
            key = ".".join(loc) or "body"
            fields.setdefault(key, _PYDANTIC_MESSAGES.get(err.get("type", ""), err.get("msg", "Tidak valid.")))
        return JSONResponse(
            status_code=422,
            content={"code": "VALIDATION_ERROR", "message": "Periksa kembali isian yang ditandai.", "fields": fields},
        )

    @app.exception_handler(StarletteHTTPException)
    async def _http(_: Request, exc: StarletteHTTPException):
        code = {404: "NOT_FOUND", 405: "METHOD_NOT_ALLOWED"}.get(exc.status_code, "HTTP_ERROR")
        return JSONResponse(status_code=exc.status_code, content={"code": code, "message": str(exc.detail)})
