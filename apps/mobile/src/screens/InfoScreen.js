// Halaman informasi: Bantuan & FAQ, Tentang, Privasi
import { useState } from 'react';
import { LayoutAnimation, Linking, Platform, Pressable, ScrollView, Text, UIManager, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { Card, CircleButton, Logo, PaperBackground } from '../components/ui';
import { MascotTip } from '../components/Mascot';
import { haptic } from '../components/motion';
import appJson from '../../app.json';
import { COLORS, themed } from '../theme/colors';
import { TYPE } from '../theme/typography';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const FAQ = [
  { q: 'Bagaimana cara check-in?', a: 'Buka misi, lalu datang ke titik yang aktif di peta. Saat kamu sudah berada di dalam lingkaran radius, HP akan bergetar dan tombol Check-in menyala. Tekan tombolnya untuk membuka cerita.' },
  { q: 'Kenapa katanya aku masih di luar area?', a: 'Sinyal GPS kadang meleset beberapa puluh meter, apalagi di dalam gedung. Coba keluar ke area terbuka, tunggu beberapa detik sampai titik biru stabil, lalu coba lagi.' },
  { q: 'Titiknya harus berurutan?', a: 'Ya. Tiap misi punya urutan titik supaya ceritanya nyambung. Titik berikutnya terbuka setelah kuis titik sebelumnya lulus.' },
  { q: 'Kuisku belum lulus, gimana?', a: 'Baca ulang ceritanya, lalu coba lagi. Kamu punya waktu 30 menit setelah check-in untuk mengerjakan kuis. Kalau lewat, check-in ulang di lokasi.' },
  { q: 'Stempel dan XP dapat dari mana?', a: 'Setiap kuis yang lulus memberi XP dan satu stempel di paspor digital. Kumpulkan semua titik dalam misi untuk naik tingkat paspor sampai Emas.' },
  { q: 'Ada info transportasi ke lokasinya?', a: 'Ada. Di halaman cerita ada kartu "Cara ke sini" dari aplikasi TransitKu dan "Jejak terkait" dari JejakBandung, kalau datanya tersedia.' },
];

function Faq({ item }) {
  const [open, setOpen] = useState(false);
  return (
    <Pressable
      onPress={() => { haptic.select(); LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut); setOpen(!open); }}
      style={styles.faq}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Text style={[TYPE.teksTebal, { flex: 1 }]}>{item.q}</Text>
        <Feather name={open ? 'chevron-up' : 'chevron-down'} size={18} color={COLORS.aksen} />
      </View>
      {open ? <Text style={[TYPE.teks, { marginTop: 6, color: COLORS.abu }]}>{item.a}</Text> : null}
    </Pressable>
  );
}

function Bantuan() {
  return (
    <>
      <MascotTip mood="mikir" text="Bingung? Tenang, Si Loka kumpulkan pertanyaan yang paling sering ditanya." style={{ marginTop: 10 }} />
      <Card style={{ paddingHorizontal: 14, paddingVertical: 4, marginTop: 8 }}>
        {FAQ.map((f, i) => <View key={f.q} style={i > 0 && { borderTopWidth: 1, borderTopColor: COLORS.pasir }}><Faq item={f} /></View>)}
      </Card>
    </>
  );
}

function Tentang() {
  return (
    <>
      <View style={{ alignItems: 'center', marginTop: 14 }}>
        <Logo size={72} />
        <Text style={[TYPE.judul, { marginTop: 8 }]}>LokaCerita</Text>
        <Text style={TYPE.subjudul}>Versi {appJson.expo.version}</Text>
      </View>
      <MascotTip mood="lambai" title="Halo, aku Si Loka!" text="Buku kota berblangkon yang menemanimu mengumpulkan cerita sejarah Bandung, satu titik demi satu titik." style={{ marginTop: 16 }} />
      <Card style={{ padding: 14, marginTop: 8, gap: 8 }}>
        <Text style={TYPE.teks}>LokaCerita adalah aplikasi wisata sejarah berbasis lokasi. Cerita dan kuis baru terbuka saat kamu benar-benar berada di tempatnya.</Text>
        <Text style={TYPE.teks}>Dibuat untuk Tugas Besar II3160 Teknologi Sistem Terintegrasi dan II3140 Pengembangan Aplikasi Web dan Mobile, STEI ITB.</Text>
        <Text style={TYPE.kecil}>Terintegrasi dengan TransitKu (rute transportasi) dan JejakBandung (jejak wisata). Peta © kontributor OpenStreetMap.</Text>
      </Card>
      <Pressable onPress={() => Linking.openURL('https://derren.stei.site/api/docs')} style={styles.ext}>
        <Feather name="external-link" size={15} color={COLORS.aksen} />
        <Text style={[TYPE.label, { color: COLORS.aksen }]}>Dokumentasi API</Text>
      </Pressable>
    </>
  );
}

function Privasi() {
  const items = [
    ['map-pin', 'Lokasi', 'Lokasi HP dipakai untuk menampilkan posisimu di peta dan mengecek apakah kamu sudah di titik. Koordinat hanya dikirim ke server saat kamu menekan Check-in.'],
    ['lock', 'Akun', 'Token login disimpan terenkripsi di penyimpanan aman HP. Kata sandi tidak pernah disimpan di HP.'],
    ['database', 'Data yang disimpan', 'Server menyimpan nama, email, riwayat check-in, hasil kuis, XP, dan stempel. Tidak ada data yang dijual atau dibagikan untuk iklan.'],
    ['settings', 'Mencabut izin', 'Kamu bisa mematikan izin lokasi kapan saja dari pengaturan HP. Fitur check-in tidak akan bisa dipakai tanpa izin itu.'],
  ];
  return (
    <Card style={{ paddingHorizontal: 14, paddingVertical: 6, marginTop: 14 }}>
      {items.map(([icon, t, d], i) => (
        <View key={t} style={[{ flexDirection: 'row', gap: 12, paddingVertical: 10 }, i > 0 && { borderTopWidth: 1, borderTopColor: COLORS.pasir }]}>
          <Feather name={icon} size={18} color={COLORS.aksen} style={{ marginTop: 2 }} />
          <View style={{ flex: 1 }}>
            <Text style={TYPE.teksTebal}>{t}</Text>
            <Text style={[TYPE.teks, { color: COLORS.abu }]}>{d}</Text>
          </View>
        </View>
      ))}
      {Platform.OS !== 'web' ? (
        <Pressable onPress={() => Linking.openSettings()} style={[styles.ext, { marginTop: 4, marginBottom: 6 }]}>
          <Feather name="sliders" size={15} color={COLORS.aksen} />
          <Text style={[TYPE.label, { color: COLORS.aksen }]}>Buka pengaturan izin HP</Text>
        </Pressable>
      ) : null}
    </Card>
  );
}

const TITLES = { bantuan: 'Bantuan & FAQ', tentang: 'Tentang', privasi: 'Privasi' };

export default function InfoScreen({ route, navigation }) {
  const kind = route.params?.kind || 'bantuan';
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1 }}>
      <PaperBackground />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 18, paddingBottom: insets.bottom + 110 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <CircleButton icon="arrow-left" onPress={() => navigation.goBack()} label="Kembali" />
          <Text style={[TYPE.judul, { fontSize: 24 }]}>{TITLES[kind]}</Text>
          <View style={{ width: 40 }} />
        </View>
        {kind === 'tentang' ? <Tentang /> : kind === 'privasi' ? <Privasi /> : <Bantuan />}
      </ScrollView>
    </View>
  );
}

const styles = themed(() => ({
  faq: { paddingVertical: 12 },
  ext: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 14 },
}));
