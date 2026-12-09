import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { Card, CircleButton, ErrorView, LoadingView, PaperBackground, ProgressBar } from '../components/ui';
import { LinearGradientBox } from '../components/Gradient';
import * as Api from '../services/ApiService';
import { useAuth } from '../context/AuthContext';
import { gununganGarisXml, petalRing } from '../illustrations/art';
import { rankOf } from '../utils/rank';
import { FadeIn, Skeleton, haptic } from '../components/motion';
import { COLORS, themed } from '../theme/colors';
import { FONTS, TYPE } from '../theme/typography';

const avatarRing = `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="98" fill="#7B1E2B"/>${petalRing(88, 16, '#F2E7D3', 5, 7.5)}<circle cx="100" cy="100" r="80" fill="#FAF4E8"/></svg>`;

export default function ProfileScreen({ navigation }) {
  const { user, logout, lang } = useAuth();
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

  const shareProgress = () => {
    const xp = progress?.totalXp ?? 0;
    const stamps = passport?.stamps.length ?? 0;
    Share.share({ message: `Aku sudah mengumpulkan ${stamps} stempel dan ${xp} XP di LokaCerita, menjelajah cerita sejarah Bandung langsung di lokasinya. Yuk ikut jelajah!` }).catch(() => {});
  };

  const confirmLogout = () =>
    Alert.alert('Keluar dari akun?', 'Progres tetap tersimpan di server.', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: logout },
    ]);

  if (!progress && !error) return (
    <View style={{ flex: 1 }}><PaperBackground />
      <View style={{ paddingTop: insets.top + 30, paddingHorizontal: 18, gap: 14, alignItems: 'center' }}>
        <Skeleton width={96} height={96} radius={48} /><Skeleton width="55%" height={26} /><Skeleton height={12} radius={999} />
        <View style={{ flexDirection: 'row', gap: 12, alignSelf: 'stretch' }}>{[0, 1, 2].map((k) => <Skeleton key={k} height={84} radius={16} style={{ flex: 1 }} />)}</View>
        <Skeleton height={120} radius={18} />
      </View>
    </View>
  );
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
          <View style={{ position: 'absolute', right: 16, top: insets.top + 8 }}>
            <CircleButton icon="settings" variant="kaca" onPress={() => navigation.navigate('Settings')} label="Pengaturan" />
          </View>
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
              {rank.nextTitle ? <>{rank.toNext} XP lagi jadi <Text style={{ fontFamily: FONTS.teksTebal, color: COLORS.aksen }}>{rank.nextTitle}</Text></> : 'Gelar tertinggi'}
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

          <Card style={{ paddingVertical: 2, paddingHorizontal: 12, marginTop: 12 }}>
            <MenuRow icon="settings" title="Pengaturan" sub="Tema, bahasa, getaran" onPress={() => navigation.navigate('Settings')} />
            <MenuRow icon="share-2" title="Bagikan progres" sub="Ajak teman ikut menjelajah" onPress={shareProgress} />
            <MenuRow icon="help-circle" title="Bantuan & FAQ" sub="Cara check-in, GPS, kuis" onPress={() => navigation.navigate('Info', { kind: 'bantuan' })} />
            <MenuRow icon="info" title="Tentang LokaCerita" sub="Versi, tim, sumber data" onPress={() => navigation.navigate('Info', { kind: 'tentang' })} last />
          </Card>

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
        <SvgXml xml={`<svg viewBox="0 0 80 82" preserveAspectRatio="none"><defs><linearGradient id="g${label.length}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${colors[0]}"/><stop offset="1" stop-color="${colors[1]}"/></linearGradient></defs><polygon points="0,0 80,0 80,82 40,67 0,82" fill="url(#g${label.length})"/></svg>`} width="100%" height={82} style={StyleSheet.absoluteFill} />
        <Text style={[TYPE.angka, { fontSize: 22, color: fg, textAlign: 'center', marginTop: 8 }]}>{value}</Text>
        <Text style={[TYPE.kecil, { fontSize: 10.5, color: fg, textAlign: 'center', opacity: 0.85 }]}>{label}</Text>
      </View>
    </View>
  );
}

function MenuRow({ icon, title, sub, onPress, last }) {
  return (
    <Pressable onPress={() => { haptic.tap(); onPress(); }} style={({ pressed }) => [styles.menuRow, !last && { borderBottomWidth: 1, borderBottomColor: COLORS.pasir }, pressed && { opacity: 0.6 }]}>
      <View style={styles.langIcon}><Feather name={icon} size={17} color={COLORS.aksen} /></View>
      <View style={{ flex: 1 }}>
        <Text style={TYPE.teksTebal}>{title}</Text>
        <Text style={TYPE.kecil}>{sub}</Text>
      </View>
      <Feather name="chevron-right" size={18} color={COLORS.abu} />
    </Pressable>
  );
}

function Row({ k, v, last }) {
  return (
    <View style={[styles.row, !last && { borderBottomWidth: 1, borderBottomColor: COLORS.pasir }]}>
      <Text style={[TYPE.teks, { color: COLORS.abu }]}>{k}</Text>
      <Text style={TYPE.teksTebal}>{v}</Text>
    </View>
  );
}

const styles = themed(() => ({
  initials: { fontFamily: FONTS.judul, fontSize: 32, color: COLORS.marun },
  xpRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  lv: { fontFamily: FONTS.logo, fontSize: 11, letterSpacing: 1.2, color: COLORS.aksen },
  pennants: { flexDirection: 'row', gap: 12, marginTop: 14, paddingHorizontal: 4 },
  rod: { alignSelf: 'stretch', marginHorizontal: -4, height: 6, borderRadius: 4, backgroundColor: '#A88A6A' },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9 },
  lang: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10 },
  langIcon: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: COLORS.pasir, backgroundColor: COLORS.permukaan, alignItems: 'center', justifyContent: 'center' },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  logout: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 16 },
}));
