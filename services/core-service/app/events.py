"""Event domain internal dalam satu proses.

Sesuai dokumen acuan: Deteksi Area menerbitkan PenggunaMasukArea, Pembelajaran menerbitkan
KuisSelesai, Paspor & Koleksi menerbitkan KotaDituntaskan. Handler dijalankan sinkron di
dalam transaksi yang sama, jadi hasil kuis, XP, dan stempel tersimpan atau batal bersama.
"""
import sqlite3
from collections import defaultdict
from dataclasses import dataclass, field
from typing import Any, Callable

PENGGUNA_MASUK_AREA = "PenggunaMasukArea"
KUIS_SELESAI = "KuisSelesai"
KOTA_DITUNTASKAN = "KotaDituntaskan"

Handler = Callable[[sqlite3.Connection, "Event"], dict | None]
_handlers: dict[str, list[Handler]] = defaultdict(list)


@dataclass
class Event:
    name: str
    payload: dict[str, Any]
    results: dict[str, Any] = field(default_factory=dict)


def subscribe(name: str):
    def deco(fn: Handler) -> Handler:
        _handlers[name].append(fn)
        return fn
    return deco


def publish(conn: sqlite3.Connection, name: str, payload: dict[str, Any]) -> Event:
    event = Event(name=name, payload=payload)
    for handler in _handlers[name]:
        out = handler(conn, event)
        if out:
            event.results.update(out)
    return event
