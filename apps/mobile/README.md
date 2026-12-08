# LokaCerita — Aplikasi Mobile (Expo)

Aplikasi wisata sejarah Bandung: datangi titik misi, check-in dengan GPS asli, buka cerita, jawab kuis, dan kumpulkan stempel di paspor digital.

- **Expo SDK 57** (React Native 0.86), berjalan di **Expo Go** (tinggal scan QR).
- Navigasi **React Navigation**: stack (Sambutan → Masuk/Daftar, Beranda → Peta misi → Cerita → Kuis → Hasil) + tab (Misi, Paspor, Profil).
- **Peta asli** (`react-native-maps`) dan **deteksi lokasi** (`expo-location`). Keputusan "sudah sampai atau belum" dihitung **backend** (geofence), bukan di HP.
- Token login disimpan aman dengan `expo-secure-store`.

## Cara menjalankan

1. Pasang **Node.js 20+** dan aplikasi **Expo Go** di HP (Play Store / App Store).
2. Di folder ini:
   ```bash
   npm install
   cp .env.example .env      # Windows: copy .env.example .env
   npx expo start
   ```
3. Scan QR yang muncul dengan Expo Go (Android) atau kamera (iPhone). HP dan laptop sebaiknya di Wi-Fi yang sama; kalau tidak bisa, pakai `npx expo start --tunnel`.
4. Saat diminta, **izinkan akses lokasi**.

## Akun demo

| Email | Kata sandi |
|---|---|
| `demo@lokacerita.id` | `GantiPasswordIni123` |

Atau buat akun baru dari layar **Daftar akun** (ada validasi nama, format email, kata sandi minimal 8 karakter, dan konfirmasi kata sandi).

## Konfigurasi (`.env`)

| Variabel | Isi | Keterangan |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | `https://derren.stei.site/api/v1` | Microservice LokaCerita (di STB, lewat Cloudflare Tunnel) |
| `EXPO_PUBLIC_INTEGRATION_URL` | `https://derren.stei.site/api/integrasi/v1` | Integration-service untuk API JejakBandung dan TransitKu |

## Titik misi

| Misi | Titik | Radius |
|---|---|---|
| Jejak Kolonial | 1. Titik Nol Kilometer → 2. Gedung Merdeka | 100 m |
| Jejak Ganesha | Aula Barat ITB | 150 m |

**Menguji tanpa ke lokasi:** pakai aplikasi lokasi tiruan di Android (Developer options → *Select mock location app*), lalu arahkan ke koordinat titik. Aplikasi menandai "Lokasi tiruan terdeteksi" agar jelas itu mode uji coba.

## Struktur

```
App.js                       font + provider + navigator
src/services/ApiService.js   semua pemanggilan API (inti + integrasi)
src/context/AuthContext.js   sesi login (SecureStore), bahasa id/en
src/navigation/AppNavigator.js  stack + tab (tab bar pil mengambang)
src/screens/                 10 layar
src/components/ui.js         Tombol, Input, Chip, Pita, Kartu, dll.
src/illustrations/art.js     ilustrasi vektor (bangunan, kawung, gunungan, wayang)
src/theme/                   warna + tipografi (Cormorant Garamond, Cinzel, Alegreya Sans)
```

## Integrasi kelompok lain

`ApiService.js` sudah menyiapkan `getTransitToLocation()` (TransitKu) dan `getRelatedTrails()` (JejakBandung). Keduanya memanggil integration-service; kalau layanan itu belum aktif, fungsinya mengembalikan `null` dan kartu di layar Cerita disembunyikan, jadi aplikasi tetap berjalan.

## Build APK (opsional)

Peta Google di APK butuh API key Google Maps (`android.config.googleMaps.apiKey` lewat `app.config.js`). Untuk Expo Go tidak perlu.
```bash
npx eas-cli@latest build -p android --profile preview
```
