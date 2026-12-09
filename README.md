# LokaCerita

Aplikasi mobile untuk menjelajahi sejarah dan budaya Kota Bandung lewat cerita yang terbuka di lokasi, misi berurutan,
kuis, dan paspor digital. Tugas Besar TST × PAWM.

```text
lokacerita/
├── services/core-service/         # Microservice inti (FastAPI + SQLite) → lihat README di dalamnya
├── services/integration-service/  # Jembatan ke TransitKu & JejakBandung (FastAPI + httpx)
├── deploy/stb/                    # Docker Compose untuk STB: core, integration, gateway Nginx
├── docs/openapi.json        # Kontrak API untuk API Registry dan aplikasi mobile
└── apps/mobile/                   # Aplikasi Expo (React Native)
```

## Alamat publik

| | URL |
| --- | --- |
| API | https://derren.stei.site/api/v1 |
| Health check | https://derren.stei.site/api/health |
| Dokumentasi interaktif | https://derren.stei.site/api/docs |
| Kontrak OpenAPI | https://derren.stei.site/api/openapi.json |
| Integrasi (docs) | https://derren.stei.site/api/integrasi/docs |
| Status integrasi | https://derren.stei.site/api/integrasi/health |

Akun demo: `demo@lokacerita.id` / `GantiPasswordIni123`. Penjelasan lengkap (arsitektur, endpoint, akses, contoh
request) ada di **README.pdf**.

## Aplikasi mobile (Expo)

Kode aplikasi ada di [`apps/mobile`](apps/mobile). Ringkasnya:

```bash
cd apps/mobile
npm install
cp .env.example .env
npx expo start        # scan QR dengan Expo Go
```

Akun demo sama dengan di atas. Detail fitur, struktur folder, dan cara uji lokasi ada di [`apps/mobile/README.md`](apps/mobile/README.md).

## Integrasi dengan kelompok lain

```text
Aplikasi ──Bearer──▶ gateway ──▶ integration-service ──X-API-Key──▶ TransitKu (aglio.stei.site)
                                        │                 └─────────▶ JejakBandung (jejakbandung.stei.site)
                                        └──Bearer──▶ core-service (koordinat titik + cek login)
```

| Endpoint LokaCerita | Mitra | Pola TST | Isi |
| --- | --- | --- | --- |
| `GET /api/integrasi/v1/lokasi/{id}/transportasi` | TransitKu | Conformist | Halte MJT terdekat, koridor, tarif, bus berikutnya + kepadatan |
| `GET /api/integrasi/v1/lokasi/{id}/jejak` | JejakBandung | Anti-Corruption Layer | Tempat wisata/oleh-oleh ≤ 1,5 km, skor, biaya, ulasan terbaru |

- **Conformist (TransitKu):** LokaCerita tidak punya model transportasi, jadi ikut model mereka (halte, koridor, ETA).
- **ACL (JejakBandung):** `Place`/`Review` mereka diterjemahkan ke model `JejakTerkait` kita di
  `app/mitra/jejakbandung.py`. Kalau API mereka berubah, cukup file itu yang disesuaikan.
- API key mitra hanya ada di `.env` STB, tidak pernah dikirim ke aplikasi. Hanya pengguna yang login yang bisa
  memakai endpoint integrasi (token diteruskan ke core-service untuk dicek).
- Cache (halte 1 jam, bus 20 detik, tempat & ulasan 10 menit) menghemat kuota mitra. Kalau mitra mati, data terakhir
  tetap dikirim dengan `"basi": true`; kalau belum pernah ada data, respons `503 PARTNER_UNAVAILABLE` dan aplikasi
  menyembunyikan kartunya.
- Sebaliknya, kelompok lain memanggil katalog kita di `GET /api/v1/locations` dengan `X-API-Key` dari `PARTNER_API_KEYS`.

Tes: `cd services/integration-service && pip install -r requirements-dev.txt && pytest` (API mitra disimulasikan).

## Deploy ke STB

Arsitektur di STB: Cloudflare Tunnel (`cloudflared`, layanan sistem, protokol HTTP/2) → Nginx aaPanel port 80
(situs `derren.stei.site`, reverse proxy) → gateway LokaCerita `127.0.0.1:8081` (Docker) → `core-service`.

1. Salin repositori ke STB, lalu masuk ke `deploy/stb/`.
2. Buat `.env` berisi `JWT_SECRET`, `PARTNER_API_KEYS`, `DEMO_EMAIL`, `DEMO_PASSWORD`, `TRANSITKU_API_KEY`, dan
   `JEJAKBANDUNG_API_KEY` (lihat `.env.example`).
3. `docker compose up -d --build`, lalu cek `curl http://127.0.0.1:8081/api/health` dan
   `curl http://127.0.0.1:8081/api/integrasi/health`.
4. Di aaPanel: **Website → Add site** `derren.stei.site` (Static), lalu **Reverse proxy** ke `http://127.0.0.1:8081`
   (cache mati). Alternatif tanpa dashboard: salin `aapanel-lokacerita.conf` ke `/www/server/panel/vhost/nginx/`.
5. Cloudflare Tunnel dipasang sebagai layanan sistem (`cloudflared service install <token>`) dengan tambahan
   `--protocol http2` dan `TimeoutStartSec=120` di override systemd, karena jaringan seluler sering memblokir QUIC.

### Perintah yang sering dipakai

```bash
docker compose logs -f core-service            # lihat log
docker compose logs -f integration-service     # log integrasi (error dari mitra terlihat di sini)
docker compose up -d --build core-service      # deploy ulang setelah mengubah kode/seed
systemctl status cloudflared --no-pager        # cek tunnel
```
