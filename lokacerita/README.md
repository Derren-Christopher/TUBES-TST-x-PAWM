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

## Deploy ke STB

1. Salin repositori ke STB, lalu masuk ke `deploy/stb/`.
2. `cp .env.example .env`, lalu isi `TUNNEL_TOKEN`, `JWT_SECRET`, `PARTNER_API_KEYS`, dan `DEMO_PASSWORD`.
3. Di dashboard Cloudflare Zero Trust, arahkan public hostname tunnel (`<nama-kelompok>.stei.site` atau `.stei.fun`)
   ke service `http://gateway:80`.
4. Jalankan `docker compose up -d --build`, lalu cek `docker compose ps` sampai `core-service` berstatus `healthy`.
5. Uji dari HP memakai data seluler (bukan Wi-Fi yang sama):
   `https://<nama-kelompok>.stei.site/api/health` harus mengembalikan `{"status":"ok","database":"ok"}`.
   Dokumentasi interaktif tersedia di `/api/docs`.

Setiap kontainer sudah diberi `mem_limit`, `cpus`, dan `restart: unless-stopped`. Database SQLite tersimpan di volume
`core-data`, jadi data tidak hilang saat kontainer di-restart atau di-build ulang.

### Perintah yang sering dipakai

```bash
docker compose logs -f core-service      # lihat log
docker compose up -d --build core-service  # deploy ulang setelah mengubah kode/seed
docker compose exec core-service python -m app.seed   # jalankan ulang seed secara manual
```
