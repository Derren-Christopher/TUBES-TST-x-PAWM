# LokaCerita · core-service

Microservice inti LokaCerita: **FastAPI + SQLite**, satu proses, enam modul DDD.

| Modul (folder `app/`) | Bounded context | Isi |
| --- | --- | --- |
| `location_content/` | Konten Lokasi | Katalog titik, kartu cerita, baca ulang cerita |
| `area_detection/` | Deteksi Area | Check-in dan validasi geofence |
| `learning/` | Pembelajaran | Misi, urutan titik, materi, penilaian kuis |
| `gamification/` | Progres & Gamifikasi | XP dan rangkuman progres |
| `passport/` | Paspor & Koleksi | Stempel, paspor kota, tier emas/khusus |
| `user_stories/` | Cerita Pengguna | Fase lanjutan (belum ada endpoint) |
| `auth/` | Autentikasi (generic) | Daftar akun, login, JWT |

Antarmodul berkomunikasi lewat event domain internal (`app/events.py`): `PenggunaMasukArea`, `KuisSelesai`,
dan `KotaDituntaskan`. Hasil kuis, penyelesaian langkah, XP, dan stempel disimpan dalam **satu transaksi**.

## Menjalankan di laptop

```bash
cd services/core-service
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload --port 8000
```

Buka dokumentasi interaktif di http://localhost:8000/api/docs. Database dibuat otomatis di `./data/lokacerita.db`,
lengkap dengan migrasi, seed Bandung, dan akun demo.

Agar bisa dipanggil dari HP (Expo Go) di Wi-Fi yang sama, jalankan dengan `--host 0.0.0.0` lalu pakai
`http://IP-LAPTOP:8000/api/v1` sebagai `EXPO_PUBLIC_API_URL`.

## Test

```bash
pytest -q
```

Mencakup skenario uji di dokumen acuan: alur lulus sampai stempel emas, posisi di luar radius, titik belum aktif,
pengiriman ulang kuis (reward tercatat sekali), kuis gagal lalu diulang, validasi form daftar akun, check-in
kedaluwarsa, akses mitra dengan API key, dan baca ulang cerita.

## Akun dan akses

| Pemakai | Cara akses |
| --- | --- |
| Aplikasi / akun demo | `POST /api/v1/auth/login` → `Authorization: Bearer <token>`. Akun demo bawaan: `demo@lokacerita.id` / nilai `DEMO_PASSWORD` (default lokal `lokacerita123`). |
| Kelompok mitra | Header `X-API-Key: <kunci>` (diatur di `PARTNER_API_KEYS`). Hanya untuk `GET /locations` dan `GET /locations/{id}`. |

## Daftar endpoint

Base URL: `https://<nama-kelompok>.stei.site/api/v1` (K01: `.stei.fun`). Health check: `GET /api/health`.

| Metode dan path | Akses | Keterangan |
| --- | --- | --- |
| `POST /auth/register` | Publik | Nama, email, password, konfirmasi → akun |
| `POST /auth/login` | Publik | Email, password → token dan `expiresAt` |
| `GET /locations?city=bandung` | Bearer / API key | Katalog titik, termasuk deskripsi, fakta unik, dan URL sumber jika tersedia |
| `GET /locations/{id}` | Bearer / API key | Detail satu titik |
| `GET /locations/{id}/story?lang=id` | Bearer | Cerita titik yang sudah dituntaskan (tanpa kuis) |
| `GET /missions?city=bandung&lang=id` | Bearer | Daftar misi inti + progres pengguna |
| `GET /missions/{id}?lang=id` | Bearer | Urutan titik dengan status `completed`/`active`/`locked` |
| `POST /check-ins` | Bearer | `missionId`, `locationId`, `lat`, `lng` → `checkInId` (berlaku 30 menit) |
| `GET /check-ins/{id}/learning-material?lang=id` | Bearer pemilik | Kartu cerita + kuis (tanpa kunci jawaban) |
| `POST /quizzes/{id}/attempts?lang=id` | Bearer pemilik | Nilai jawaban → skor, XP, stempel, titik berikutnya |
| `GET /me/progress?city=bandung` | Bearer | Total XP dan rangkuman kuis |
| `GET /me/passport?city=bandung&lang=id` | Bearer | Stempel, progres koleksi, tier `none`/`gold`/`special` |

### Kode error

Semua error berbentuk `{"code": "...", "message": "..."}`. Pesan sudah dalam bahasa Indonesia dan bisa langsung
ditampilkan di aplikasi.

| HTTP | `code` | Kapan |
| --- | --- | --- |
| 401 | `UNAUTHORIZED`, `TOKEN_INVALID`, `TOKEN_EXPIRED`, `INVALID_CREDENTIALS`, `API_KEY_INVALID` | Masalah login/token |
| 403 | `LOCATION_NOT_COMPLETED` | Baca ulang cerita sebelum titik dituntaskan |
| 404 | `MISSION_NOT_FOUND`, `LOCATION_NOT_FOUND`, `LOCATION_NOT_IN_MISSION`, `CHECK_IN_NOT_FOUND`, `QUIZ_NOT_FOUND` | Data tidak ada |
| 409 | `EMAIL_ALREADY_USED`, `LOCATION_NOT_NEXT`, `STEP_ALREADY_COMPLETED`, `QUIZ_MISMATCH`, `ATTEMPT_ID_CONFLICT` | Konflik aturan |
| 410 | `CHECK_IN_EXPIRED` | Check-in lewat 30 menit; minta check-in ulang |
| 422 | `VALIDATION_ERROR` (dengan `fields`), `OUTSIDE_GEOFENCE` (dengan `distanceM`, `radiusM`), `INVALID_ANSWERS` | Input tidak valid / di luar radius |
| 429 | (dari Nginx) | Terlalu banyak request |

## Contoh request

```bash
BASE=http://localhost:8000/api/v1

# Login akun demo
TOKEN=$(curl -s -X POST $BASE/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"demo@lokacerita.id","password":"lokacerita123"}' | python -c "import sys,json;print(json.load(sys.stdin)['token'])")

# Check-in di Titik Nol (koordinat seed)
curl -s -X POST $BASE/check-ins -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"missionId":"jejak-kolonial","locationId":"km-0","lat":-6.92125,"lng":107.6078}'

# Ambil materi, lalu kirim jawaban (ganti CHECKIN_ID)
curl -s "$BASE/check-ins/CHECKIN_ID/learning-material?lang=id" -H "Authorization: Bearer $TOKEN"
curl -s -X POST $BASE/quizzes/quiz-km-0/attempts -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"attemptId":"82abef8e-3943-4c5a-8ffe-52bd18b2058e","checkInId":"CHECKIN_ID","answers":[{"questionId":"q-km-0-1","optionId":"q-km-0-1-a"}]}'

# Katalog untuk mitra
curl -s "$BASE/locations?city=bandung" -H "X-API-Key: jejakbandung-ganti-ini"
```

## Mengubah konten

Konten (titik, cerita, misi, kuis) ada di `seeds/bandung.py` dan di-upsert setiap kali service start
(`SEED_ON_START=true`). **Sebelum demo, verifikasi koordinat `km-0` di Google Maps**: nilainya masih perkiraan,
radius check-in sekarang 250 m.

## Kontrak OpenAPI

```bash
python scripts/export_openapi.py     # menulis ../../docs/openapi.json untuk API Registry
```
