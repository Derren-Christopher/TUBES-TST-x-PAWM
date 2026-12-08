# LokaCerita

Aplikasi mobile untuk menjelajahi sejarah dan budaya Kota Bandung lewat cerita yang terbuka di lokasi, misi berurutan,
kuis, dan paspor digital. Tugas Besar TST × PAWM.

```text
lokacerita/
├── services/core-service/   # Microservice inti (FastAPI + SQLite) → lihat README di dalamnya
├── deploy/stb/              # Docker Compose untuk STB: core-service, gateway Nginx, Cloudflare Tunnel
├── docs/openapi.json        # Kontrak API untuk API Registry dan aplikasi mobile
└── apps/mobile/             # (menyusul) aplikasi Expo
```

## Alamat publik

| | URL |
| --- | --- |
| API | https://derren.stei.site/api/v1 |
| Health check | https://derren.stei.site/api/health |
| Dokumentasi interaktif | https://derren.stei.site/api/docs |
| Kontrak OpenAPI | https://derren.stei.site/api/openapi.json |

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

## Deploy ke STB

Arsitektur di STB: Cloudflare Tunnel (`cloudflared`, layanan sistem, protokol HTTP/2) → Nginx aaPanel port 80
(situs `derren.stei.site`, reverse proxy) → gateway LokaCerita `127.0.0.1:8081` (Docker) → `core-service`.

1. Salin repositori ke STB, lalu masuk ke `deploy/stb/`.
2. Buat `.env` berisi `JWT_SECRET`, `PARTNER_API_KEYS`, `DEMO_EMAIL`, dan `DEMO_PASSWORD` (lihat `.env.example`).
3. `docker compose up -d --build core-service gateway`, lalu cek `curl http://127.0.0.1:8081/api/health`.
4. Di aaPanel: **Website → Add site** `derren.stei.site` (Static), lalu **Reverse proxy** ke `http://127.0.0.1:8081`
   (cache mati). Alternatif tanpa dashboard: salin `aapanel-lokacerita.conf` ke `/www/server/panel/vhost/nginx/`.
5. Cloudflare Tunnel dipasang sebagai layanan sistem (`cloudflared service install <token>`) dengan tambahan
   `--protocol http2` dan `TimeoutStartSec=120` di override systemd, karena jaringan seluler sering memblokir QUIC.

### Perintah yang sering dipakai

```bash
docker compose logs -f core-service            # lihat log
docker compose up -d --build core-service      # deploy ulang setelah mengubah kode/seed
systemctl status cloudflared --no-pager        # cek tunnel
```
