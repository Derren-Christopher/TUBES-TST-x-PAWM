// Gelar level ala wayang, dihitung dari total XP (aturan di sisi aplikasi)
const TITLES = [
  { min: 0, name: 'Cantrik' },
  { min: 150, name: 'Satria' },
  { min: 300, name: 'Senapati' },
  { min: 500, name: 'Resi' },
];
const XP_PER_LEVEL = 75;

export function rankOf(xp = 0) {
  let idx = 0;
  TITLES.forEach((t, i) => { if (xp >= t.min) idx = i; });
  const next = TITLES[idx + 1] || null;
  const from = TITLES[idx].min;
  return {
    level: Math.floor(xp / XP_PER_LEVEL) + 1,
    title: TITLES[idx].name,
    nextTitle: next?.name || null,
    toNext: next ? next.min - xp : 0,
    progress: next ? (xp - from) / (next.min - from) : 1,
  };
}

export const CATEGORY_LABEL = {
  history: 'Sejarah',
  culture: 'Budaya',
  local_legend: 'Legenda',
  culinary: 'Kuliner',
};

// Jenis misi untuk filter di Beranda. Misi yang tidak terdaftar dianggap "fakta".
// Kuliner tidak masuk sini: itu datang dari integrasi JejakBandung.
export const MISSION_TYPE = {
  'jejak-kolonial': 'fakta',
  'jejak-ganesha': 'legenda',
};

export const MISSION_TYPES = [
  { key: 'fakta', label: 'Fakta Sejarah', icon: 'book-open' },
  { key: 'legenda', label: 'Legenda', icon: 'feather' },
];

export const missionTypeOf = (missionId) => MISSION_TYPE[missionId] || 'fakta';
