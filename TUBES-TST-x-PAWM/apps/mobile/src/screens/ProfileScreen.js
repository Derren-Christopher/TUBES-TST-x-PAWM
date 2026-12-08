import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { Card, ErrorView, LoadingView, PaperBackground, ProgressBar } from '../components/ui';
import { LinearGradientBox } from '../components/Gradient';
import * as Api from '../services/ApiService';
import { useAuth } from '../context/AuthContext';
import { gununganGarisXml, petalRing } from '../illustrations/art';
import { rankOf } from '../utils/rank';
import { COLORS } from '../theme/colors';
import { FONTS, TYPE } from '../theme/typography';

const avatarRing = `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="98" fill="#7B1E2B"/>${petalRing(88, 16, '#F2E7D3', 5, 7.5)}<circle cx="100" cy="100" r="80" fill="#FAF4E8"/></svg>`;

export default function ProfileScreen() {
  const { user, logout, lang, setLang } = useAuth();
  const insets = useSafeAreaInsets();
  const [progress, setProgress] = useState(null);
  const [passport, setPassport] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const [p, pp] = await Promise.all([Api.getProgress(), Api.getPassport(lang)]);
      setProgress(p);
      setPassport(pp);
    } catch (e) {
      setError(e.message);
    }
  }, [lang]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const confirmLogout = () =>
    Alert.alert('Keluar dari akun?', 'Progres tetap tersimpan di server.', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: logout },
    ]);

  if (!progress && !error) return <View style={{ flex: 1 }}><PaperBackground /><LoadingView /></View>;
  if (!progress) return <View style={{ flex: 1 }}><PaperBackground /><ErrorView message={error} onRetry={load} /></View>;

  const name = progress.user?.name || user?.name || 'Penjelajah';
  const initials = name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const rank = rankOf(progress.totalXp);
  const headH = 150 + insets.top / 2;

  return (
    <View style={{ flex: 1 }}>
      <PaperBackground />
      <ScrollView contentContainerStyle={{ paddingBottom: 110 }}>
        <LinearGradientBox from={COLORS.marun} to={COLORS.marunTua} style={{ height: headH, overflow: 'hidden' }}>
          <SvgXml xml={gununganGarisXml()} width={96} height={134} style={{ position: 'absolute', left: -16, top: 20 + insets.top / 2, opacity: 0.28, transform: [{ rotate: '8deg' }] }} />
          <SvgXml xml={gununganGarisXml()} width={96} height={134} style={{ position: 'absolute', right: -16, top: 20 + insets.top / 2, opacity: 0.28, transform: [{ rotate: '-8deg' }] }} />
        </LinearGradientBox>
        <View style={{ alignItems: 'center', marginTop: -56 }}>
          <View style={{ width: 104, height: 104, alignItems: 'center', justifyContent: 'center' }}>
            <SvgXml xml={avatarRing} width={104} height={104} style={StyleSheet.absoluteFill} />
            <Text style={styles.initials}>{initials}</Text>
          </View>
          <Text style={[TYPE.judul, { fontSize: 26, lineHeight: 30, marginTop: 6 }]}>{name}</Text>
          <Text style={TYPE.subjudul}>{rank.title} penjelajah · Bandung</Text>
        </View>

        <View style={{ paddingHorizontal: 18 }}>
          <View style={styles.xpRow}>
            <Text style={styles.lv}>LV {rank.level}</Text>
            <View style={{ flex: 1 }}><ProgressBar value={rank.progress} total={1} height={10} /></View>
            <Text style={TYPE.kecil}>
              {rank.nextTitle ? <>{rank.toNext} XP lagi jadi <Text style={{ fontFamily: FONTS.teksTebal, color: COLORS.marun }}>{rank.nextTitle}</Text></> : 'Gelar tertinggi'}
            </Text>
          </View>

          <View style={styles.pennants}>
            <Pennant value={progress.totalXp} label="Total XP" colors={['#A3303A', '#7B1E2B']} />
            <Pennant value={`${progress.quizzes.passed} / ${progress.quizzes.total}`} label="Kuis lulus" colors={['#6E7D41', '#56632F']} />
            <Pennant value={passport?.stamps.length ?? 0} label="Stempel" colors={['#F0C774', '#D49B3C']} dark />
          </View>

          <Card style={{ paddingVertical: 4, paddingHorizontal: 14, marginTop: 12 }}>
            <Row k="Kuis tersisa" v={progress.quizzes.remaining} />
            <Row k="Total percobaan kuis" v={progress.quizzes.attempts} last />
          </Card>

          <Pressable onPress={() => setLang(lang === 'id' ? 'en' : 'id')}>
            <Card style={styles.lang}>
              <View style={styles.langIcon}><Feather name="globe" size={17} color={COLORS.marun} /></View>
              <View style={{ flex: 1 }}>
                <Text style={TYPE.teksTebal}>Bahasa cerita dan kuis</Text>
                <Text style={TYPE.kecil}>{lang === 'id' ? 'Bahasa Indonesia' : 'English'} · ketuk untuk ganti</Text>
              </View>
              <Feather name="repeat" size={16} color={COLORS.abu} />
            </Card>
          </Pressable>

          <Pressable onPress={confirmLogout} style={styles.logout} hitSlop={8}>
            <Feather name="log-out" size={17} color={COLORS.eror} />
            <Text style={[TYPE.teksTebal, { color: COLORS.eror }]}>Keluar dari akun</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

function Pennant({ value, label, colors, dark }) {
  const fg = dark ? '#3A1209' : COLORS.kartu;
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <View style={styles.rod} />
      <View style={{ width: '100%', height: 82 }}>
        <SvgXml xml={`<svg viewBox="0 0 80 82" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${colors[0]}"/><stop offset="1" stop-color="${colors[1]}"/></linearGradient></defs><polygon points="0,0 80,0 80,82 40,67 0,82" fill="url(#g)"/></svg>`} width="100%" height={82} style={StyleSheet.absoluteFill} />
        <Text style={[TYPE.angka, { fontSize: 22, color: fg, textAlign: 'center', marginTop: 8 }]}>{value}</Text>
        <Text style={[TYPE.kecil, { fontSize: 10.5, color: fg, textAlign: 'center', opacity: 0.85 }]}>{label}</Text>
      </View>
    </View>
  );
}

function Row({ k, v, last }) {
  return (
    <View style={[styles.row, !last && { borderBottomWidth: 1, borderBottomColor: '#EADCC2' }]}>
      <Text style={[TYPE.teks, { color: COLORS.abu }]}>{k}</Text>
      <Text style={TYPE.teksTebal}>{v}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  initials: { fontFamily: FONTS.judul, fontSize: 32, color: COLORS.marun },
  xpRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  lv: { fontFamily: FONTS.logo, fontSize: 11, letterSpacing: 1.2, color: COLORS.marun },
  pennants: { flexDirection: 'row', gap: 12, marginTop: 14, paddingHorizontal: 4 },
  rod: { alignSelf: 'stretch', marginHorizontal: -4, height: 6, borderRadius: 4, backgroundColor: '#A88A6A' },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9 },
  lang: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10 },
  langIcon: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: COLORS.pasir, backgroundColor: COLORS.kartu, alignItems: 'center', justifyContent: 'center' },
  logout: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 16 },
});
