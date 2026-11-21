"""Ekspor kontrak OpenAPI ke docs/openapi.json (untuk API Registry dan tim mobile).

Jalankan dari folder services/core-service:  python scripts/export_openapi.py
"""
import json
import os
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
os.environ.setdefault("DATABASE_PATH", str(Path(tempfile.gettempdir()) / "lokacerita-openapi.db"))
os.environ["SEED_ON_START"] = "false"

from app.main import create_app  # noqa: E402

spec = create_app().openapi()
spec["servers"] = [
    {"url": "https://<nama-kelompok>.stei.site", "description": "STB K02 (ganti dengan hostname kelompok)"},
    {"url": "http://localhost:8000", "description": "Pengembangan lokal"},
]
out = ROOT.parent.parent / "docs" / "openapi.json"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(spec, indent=2, ensure_ascii=False), encoding="utf-8")
print(f"Tersimpan: {out}")
