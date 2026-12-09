import {
  CormorantGaramond_700Bold,
  CormorantGaramond_600SemiBold_Italic,
} from '@expo-google-fonts/cormorant-garamond';
import { Cinzel_700Bold } from '@expo-google-fonts/cinzel';
import {
  AlegreyaSans_400Regular,
  AlegreyaSans_500Medium,
  AlegreyaSans_700Bold,
  AlegreyaSans_800ExtraBold,
} from '@expo-google-fonts/alegreya-sans';
import { COLORS, themed } from './colors';

// Dipakai oleh useFonts() di App.js
export const FONT_ASSETS = {
  CormorantGaramond_700Bold,
  CormorantGaramond_600SemiBold_Italic,
  Cinzel_700Bold,
  AlegreyaSans_400Regular,
  AlegreyaSans_500Medium,
  AlegreyaSans_700Bold,
  AlegreyaSans_800ExtraBold,
};

export const FONTS = {
  judul: 'CormorantGaramond_700Bold',
  subjudul: 'CormorantGaramond_600SemiBold_Italic',
  logo: 'Cinzel_700Bold',
  teks: 'AlegreyaSans_400Regular',
  teksSedang: 'AlegreyaSans_500Medium',
  teksTebal: 'AlegreyaSans_700Bold',
  angka: 'AlegreyaSans_800ExtraBold',
};

// Gaya teks siap pakai (nama sama dengan text style di Figma)
export const TYPE = themed(() => ({
  judulBesar: { fontFamily: FONTS.judul, fontSize: 30, lineHeight: 32, color: COLORS.judul },
  judul: { fontFamily: FONTS.judul, fontSize: 22, lineHeight: 25, color: COLORS.judul },
  judulKecil: { fontFamily: FONTS.judul, fontSize: 19, lineHeight: 22, color: COLORS.judul },
  subjudul: { fontFamily: FONTS.subjudul, fontSize: 15.5, lineHeight: 20, color: COLORS.abu },
  logo: { fontFamily: FONTS.logo, fontSize: 14, letterSpacing: 3.6, color: COLORS.aksen },
  pita: { fontFamily: FONTS.logo, fontSize: 11, letterSpacing: 1.5, color: COLORS.kartu },
  teks: { fontFamily: FONTS.teks, fontSize: 14.5, lineHeight: 21, color: COLORS.tinta },
  teksTebal: { fontFamily: FONTS.teksTebal, fontSize: 14.5, lineHeight: 20, color: COLORS.tinta },
  label: { fontFamily: FONTS.teksTebal, fontSize: 12.5, lineHeight: 16, color: COLORS.tinta },
  kecil: { fontFamily: FONTS.teks, fontSize: 11.5, lineHeight: 15, color: COLORS.abu },
  angka: { fontFamily: FONTS.angka, fontSize: 24, lineHeight: 27, color: COLORS.judul },
}));
