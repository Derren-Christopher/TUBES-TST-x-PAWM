// Jarak dua koordinat (meter) dengan rumus haversine. Hanya untuk tampilan;
// keputusan check-in tetap dihitung backend.
export function distanceM(a, b) {
  if (!a || !b) return null;
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function formatDistance(m) {
  if (m == null) return '–';
  if (m < 1000) return `${Math.round(m)} m`;
  return `${(m / 1000).toFixed(m < 10000 ? 1 : 0)} km`;
}

// Pesan ramah untuk kode eror dari backend
export function checkInErrorMessage(err) {
  switch (err?.code) {
    case 'OUTSIDE_GEOFENCE': {
      const d = err.data?.distanceM, r = err.data?.radiusM;
      return d != null && r != null
        ? `Kamu masih ${formatDistance(d)} dari titik ini. Mendekatlah sampai dalam radius ${r} m.`
        : 'Kamu belum berada di area titik ini.';
    }
    case 'LOCATION_NOT_NEXT':
      return 'Titik ini belum terbuka. Selesaikan titik sebelumnya dulu.';
    case 'STEP_ALREADY_COMPLETED':
      return 'Titik ini sudah kamu selesaikan.';
    default:
      return err?.message || 'Check-in gagal. Coba lagi.';
  }
}
