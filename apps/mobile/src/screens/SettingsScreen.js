// Pengaturan: tampilan (tema), bahasa konten, getaran, privasi, akun
import { Alert, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { Card, CircleButton, PaperBackground } from '../components/ui';
import { MascotTip } from '../components/Mascot';
import { haptic } from '../components/motion';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { COLORS, themed } from '../theme/colors';
import { FONTS, TYPE } from '../theme/typography';

const THEMES = [
  { key: 'system', label: 'Ikuti HP', icon: 'smartphone' },
  { key: 'light', label: 'Terang', icon: 'sun' },
  { key: 'dark', label: 'Gelap', icon: 'moon' },
];
const LANGS = [
  { key: 'id', label: 'Indonesia' },
  { key: 'en', label: 'English' },
];

function Segmented({ items, value, onChange }) {
  return (
    <View style={styles.seg}>
      {items.map((it) => {
        const on = it.key === value;
        return (
          <Pressable key={it.key} onPress={() => { haptic.select(); onChange(it.key); }} style={[styles.segItem, on && styles.segOn]} accessibilityState={{ selected: on }}>
            {it.icon ? <Feather name={it.icon} size={15} color={on ? COLORS.kartu : COLORS.abu} /> : null}
            <Text style={[styles.segText, on && { color: COLORS.kartu }]}>{it.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Section({ title, children }) {
  return (
    <View style={{ marginTop: 18 }}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Card style={{ padding: 14 }}>{children}</Card>
    </View>
  );
}

export default function SettingsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { lang, setLang, logout, user } = useAuth();
  const { themePref, setThemePref, scheme, hapticOn, setHaptic } = useSettings();

  const confirmLogout = () =>
    Alert.alert('Keluar dari akun?', 'Progres tetap tersimpan di server.', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: logout },
    ]);

  return (
    <View style={{ flex: 1 }}>
      <PaperBackground />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 18, paddingBottom: insets.bottom + 110 }}>
        <View style={styles.header}>
          <CircleButton icon="arrow-left" onPress={() => navigation.goBack()} label="Kembali" />
          <Text style={[TYPE.judul, { fontSize: 26 }]}>Pengaturan</Text>
          <View style={{ width: 40 }} />
        </View>

        <MascotTip
          mood={scheme === 'dark' ? 'mikir' : 'senang'}
          style={{ marginTop: 10 }}
          text={scheme === 'dark' ? 'Mode Malam Wayang aktif. Nyaman buat menjelajah sore dan malam!' : 'Atur aplikasimu sesukamu. Pilihanmu tersimpan di HP ini.'}
        />

        <Section title="TAMPILAN">
          <Text style={TYPE.teksTebal}>Tema</Text>
          <Text style={[TYPE.kecil, { marginBottom: 10 }]}>"Ikuti HP" menyesuaikan mode terang/gelap dari pengaturan HP-mu.</Text>
          <Segmented items={THEMES} value={themePref} onChange={setThemePref} />
        </Section>

        <Section title="KONTEN">
          <Text style={TYPE.teksTebal}>Bahasa cerita dan kuis</Text>
          <Text style={[TYPE.kecil, { marginBottom: 10 }]}>Cerita, pertanyaan kuis, dan paspor ikut bahasa ini.</Text>
          <Segmented items={LANGS} value={lang} onChange={setLang} />
        </Section>

        <Section title="UMUM">
          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={TYPE.teksTebal}>Getaran</Text>
              <Text style={TYPE.kecil}>Getar halus saat menekan tombol, sampai di lokasi, dan dapat stempel.</Text>
            </View>
            <Switch
              value={hapticOn}
              onValueChange={(v) => { setHaptic(v); if (v) haptic.success(); }}
              trackColor={{ false: COLORS.pasir, true: COLORS.marun }}
              thumbColor={hapticOn ? COLORS.emas : '#f4f3f4'}
            />
          </View>
          <Pressable onPress={() => navigation.navigate('Info', { kind: 'privasi' })} style={[styles.linkRow, { borderTopWidth: 1, borderTopColor: COLORS.pasir }]}>
            <Feather name="shield" size={17} color={COLORS.aksen} />
            <Text style={[TYPE.teksTebal, { flex: 1 }]}>Privasi & izin lokasi</Text>
            <Feather name="chevron-right" size={18} color={COLORS.abu} />
          </Pressable>
        </Section>

        <Section title="AKUN">
          <Text style={TYPE.teksTebal}>{user?.name || 'Penjelajah'}</Text>
          <Text style={TYPE.kecil}>{user?.email || ''}</Text>
          <Pressable onPress={confirmLogout} style={[styles.linkRow, { marginTop: 8, borderTopWidth: 1, borderTopColor: COLORS.pasir }]}>
            <Feather name="log-out" size={17} color={COLORS.eror} />
            <Text style={[TYPE.teksTebal, { color: COLORS.eror, flex: 1 }]}>Keluar dari akun</Text>
          </Pressable>
        </Section>
      </ScrollView>
    </View>
  );
}

const styles = themed(() => ({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { fontFamily: FONTS.logo, fontSize: 11, letterSpacing: 1.6, color: COLORS.aksen, marginBottom: 6, marginLeft: 4 },
  seg: { flexDirection: 'row', backgroundColor: COLORS.kertas, borderRadius: 999, padding: 4, borderWidth: 1, borderColor: COLORS.pasir },
  segItem: { flex: 1, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingVertical: 9, borderRadius: 999 },
  segOn: { backgroundColor: COLORS.marun },
  segText: { fontFamily: FONTS.teksTebal, fontSize: 13, color: COLORS.abu },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 10 },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 12 },
}));
