// Palet LokaCerita: mode terang ("Kertas") dan mode gelap ("Malam Wayang")
import { Appearance, StyleSheet } from 'react-native';

// Warna merek yang sama di kedua mode
const BRAND = {
  marun: '#7B1E2B',
  marunTua: '#4E1019',
  terakota: '#B0603F',
  kartu: '#FAF4E8', // krem terang: teks/ikon di atas latar gelap (tombol marun, pita, dll.)
  emas: '#E0B25C',
  emasTua: '#A9792E',
  zaitun: '#56632F',
  bayangan: '#1E0C08',
  gelap: '#2B1D18', // teks gelap di atas latar emas/terang
};

const LIGHT = {
  ...BRAND,
  kertas: '#F2E7D3', // latar layar
  kertasTua: '#EFE0C4', // latar peta / kertas lebih tua
  permukaan: '#FAF4E8', // latar kartu
  pasir: '#E3D3B5', // garis tepi, jalur progres
  tinta: '#2B1D18', // teks utama
  abu: '#6B5E52', // teks sekunder
  judul: '#4E1019', // warna judul
  aksen: '#7B1E2B', // teks/ikon aksen
  eror: '#A3301C',
  fakta: '#E4E6CF',
  faktaTeks: '#3F4A1F',
  kawung: '#7B1E2B',
  kartuKaca: 'rgba(250,244,232,0.92)',
  kertasKaca: 'rgba(242,231,211,0.96)',
  kertasNol: 'rgba(242,231,211,0)',
  gulungan: '#F8EDD6',
  gulunganTepi: '#E3CCA0',
  garisPutus: '#D2B888',
};

const DARK = {
  ...BRAND,
  kertas: '#1A1210',
  kertasTua: '#140D0B',
  permukaan: '#2A1D19',
  pasir: '#46332B',
  tinta: '#F2E7D3',
  abu: '#B9A893',
  judul: '#F0D9B5',
  aksen: '#E9A08F',
  eror: '#F08A74',
  fakta: '#2C3319',
  faktaTeks: '#D9DFB0',
  kawung: '#E0B25C',
  kartuKaca: 'rgba(42,29,25,0.94)',
  kertasKaca: 'rgba(26,18,16,0.96)',
  kertasNol: 'rgba(26,18,16,0)',
  gulungan: '#2E211B',
  gulunganTepi: '#4A3628',
  garisPutus: '#5A4434',
};

let scheme = Appearance.getColorScheme() === 'dark' ? 'dark' : 'light';
let palette = scheme === 'dark' ? DARK : LIGHT;

export const getScheme = () => scheme;
export function setScheme(next) {
  scheme = next === 'dark' ? 'dark' : 'light';
  palette = scheme === 'dark' ? DARK : LIGHT;
}

// COLORS selalu membaca palet yang sedang aktif
export const COLORS = new Proxy({}, { get: (_, key) => palette[key] });

// Gaya yang mengikuti tema: dibuat ulang (dan disimpan) untuk tiap mode
export function themed(make) {
  const cache = {};
  return new Proxy({}, {
    get(_, key) {
      if (!cache[scheme]) cache[scheme] = StyleSheet.create(make());
      return cache[scheme][key];
    },
  });
}

// Nilai biasa (bukan style) yang ikut tema, misalnya daftar varian tombol
export function themedValue(make) {
  const cache = {};
  return new Proxy({}, { get: (_, key) => (cache[scheme] || (cache[scheme] = make()))[key] });
}

// Warna kartu transparan di atas latar gelap
export const glass = (opacity) => `rgba(250, 244, 232, ${opacity})`;
