// Semua pemanggilan API LokaCerita ada di sini.
// - API inti (microservice kelompok sendiri): EXPO_PUBLIC_API_URL
// - API kelompok lain (JejakBandung, TransitKu) lewat integration-service: EXPO_PUBLIC_INTEGRATION_URL

const API_URL = (process.env.EXPO_PUBLIC_API_URL || 'https://derren.stei.site/api/v1').replace(/\/$/, '');
const INTEGRATION_URL = (process.env.EXPO_PUBLIC_INTEGRATION_URL || 'https://derren.stei.site/api/integrasi/v1').replace(/\/$/, '');
const TIMEOUT_MS = 15000;

let authToken = null;
let onUnauthorized = null;

// Dipanggil AuthContext supaya setiap request membawa token
export function setAuthToken(token) {
  authToken = token;
}
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

// Error dari backend punya bentuk { code, message, ...data tambahan }
export class ApiError extends Error {
  constructor(status, body) {
    super(body?.message || 'Terjadi kesalahan. Coba lagi.');
    this.status = status;
    this.code = body?.code || 'UNKNOWN';
    this.fields = body?.fields || {};
    this.data = body || {};
  }
}

async function request(base, path, { method = 'GET', body, auth = true } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth && authToken) headers.Authorization = `Bearer ${authToken}`;
  let res;
  try {
    res = await fetch(`${base}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (e) {
    throw new ApiError(0, {
      code: 'NETWORK_ERROR',
      message: e?.name === 'AbortError'
        ? 'Server terlalu lama merespons. Periksa koneksi internetmu.'
        : 'Tidak bisa terhubung ke server. Periksa koneksi internetmu.',
    });
  } finally {
    clearTimeout(timer);
  }
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text };
  }
  if (!res.ok) {
    const err = new ApiError(res.status, data);
    if (res.status === 401 && auth && onUnauthorized) onUnauthorized(err);
    throw err;
  }
  return data;
}

const core = (path, opts) => request(API_URL, path, opts);

// ID unik untuk percobaan kuis (supaya kirim ulang tidak dihitung dua kali)
export function newAttemptId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

// ---------- Akun ----------
export const login = (email, password) =>
  core('/auth/login', { method: 'POST', body: { email, password }, auth: false });

export const register = ({ name, email, password, passwordConfirm }) =>
  core('/auth/register', { method: 'POST', body: { name, email, password, passwordConfirm }, auth: false });

// ---------- Misi & lokasi ----------
export const getMissions = (lang = 'id', city = 'bandung') =>
  core(`/missions?city=${city}&lang=${lang}`);

export const getMission = (missionId, lang = 'id') =>
  core(`/missions/${encodeURIComponent(missionId)}?lang=${lang}`);

export const getLocations = (city = 'bandung') => core(`/locations?city=${city}`);

export const getLocationStory = (locationId, lang = 'id') =>
  core(`/locations/${encodeURIComponent(locationId)}/story?lang=${lang}`);

// ---------- Check-in & kuis ----------
// Backend yang menghitung jarak (geofence). Aplikasi hanya mengirim koordinat GPS asli.
export const checkIn = ({ missionId, locationId, lat, lng }) =>
  core('/check-ins', { method: 'POST', body: { missionId, locationId, lat, lng } });

export const getLearningMaterial = (checkInId, lang = 'id') =>
  core(`/check-ins/${encodeURIComponent(checkInId)}/learning-material?lang=${lang}`);

export const submitQuiz = ({ quizId, checkInId, attemptId, answers, lang = 'id' }) =>
  core(`/quizzes/${encodeURIComponent(quizId)}/attempts?lang=${lang}`, {
    method: 'POST',
    body: { attemptId, checkInId, answers },
  });

// ---------- Paspor & progres ----------
export const getPassport = (lang = 'id', city = 'bandung') =>
  core(`/me/passport?city=${city}&lang=${lang}`);

export const getProgress = (city = 'bandung') => core(`/me/progress?city=${city}`);

// ---------- API kelompok lain (lewat integration-service) ----------
// Kalau integration-service atau API mitra belum siap, fungsi ini mengembalikan null
// supaya layar tetap jalan (kartunya saja yang disembunyikan).
async function integration(path) {
  try {
    return await request(INTEGRATION_URL, path);
  } catch (e) {
    return null;
  }
}

// TransitKu: cara menuju lokasi dengan transportasi umum
export const getTransitToLocation = (locationId) =>
  integration(`/lokasi/${encodeURIComponent(locationId)}/transportasi`);

// JejakBandung: jejak/cerita lain di sekitar lokasi
export const getRelatedTrails = (locationId) =>
  integration(`/lokasi/${encodeURIComponent(locationId)}/jejak`);

export const CONFIG = { API_URL, INTEGRATION_URL };
