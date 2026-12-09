"""Format error sama dengan core-service: {"code", "message"}."""
from fastapi import Request
from fastapi.responses import JSONResponse


class ApiError(Exception):
    def __init__(self, status: int, code: str, message: str):
        self.status, self.code, self.message = status, code, message


async def api_error_handler(_: Request, exc: ApiError):
    return JSONResponse(status_code=exc.status, content={"code": exc.code, "message": exc.message})


class PartnerError(Exception):
    """API mitra gagal (mati, timeout, 401, 429, atau respons tidak terduga)."""

    def __init__(self, mitra: str, detail: str):
        super().__init__(f"{mitra}: {detail}")
        self.mitra, self.detail = mitra, detail
