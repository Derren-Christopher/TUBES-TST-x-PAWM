import { useCallback, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { Button, Card, ErrorView, LoadingView, PaperBackground, ProgressBar, Ribbon, Scene, SectionHead, Thumb } from '../components/ui';
import { LinearGradientBox } from '../components/Gradient';
import * as Api from '../services/ApiService';
import { useAuth } from '../context/AuthContext';
import { distanceM, formatDistance } from '../utils/geo';
import { CATEGORY_LABEL, rankOf } from '../utils/rank';
import { COLORS } from '../theme/colors';
import { FONTS, TYPE } from '../theme/typography';

const CATEGORIES = [
  { key: 'history', icon: 'home' },
  { key: 'culture', icon: 'music' },
  { key: 'local_legend', icon: 'feather' },
  { key: 'culinary', icon: 'coffee' },
];

export default function HomeScreen({ navigation }) {
  const { user, lang } = useAuth();
  const insets = useSafeAreaInsets();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(null);
  const [here, setHere] = useState(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const [missions, progress, locations] = await Promise.all([Api.getMissions(lang), Api.getProgress(), Api.getLocations()]);
      // Detail tiap misi dipakai untuk tahu titik mana milik misi mana
      const details = await Promise.all(missions.items.map((m) => Api.getMission(m.id, lang)));
      setData({ missions: missions.items, details, progress, locations: locations.items });
    } catch (e) {
      setError(e.message);
    }
    // Lokasi untuk jarak "di sekitarmu" (hanya jika izin sudah diberikan)
    try {
      const perm = await Location.getForegroundPermissionsAsync();
      if (perm.granted) {
        const pos = (await Location.getLastKnownPositionAsync()) || (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
        if (pos) setHere(pos.coords);
      }
    } catch {
      // abaikan: jarak tidak ditampilkan
    }
  }, [lang]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const missionOf = useMemo(() => {
    const map = {};
    data?.details.forEach((d) => d.steps.forEach((s) => { map[s.location.id] = d.id; }));
    return map;
  }, [data]);

  if (!data && !error) return <View style={{ flex: 1 }}><PaperBackground /><LoadingView /></View>;
  if (!data) return <View style={{ flex: 1 }}><PaperBackground /><ErrorView message={error} onRetry={load} /></View>;

  const xp = data.progress.totalXp;
  const rank = rankOf(xp);
  const q = query.trim().toLowerCase();
  const missions = data.missions.filter((m) => !q || m.title.toLowerCase().includes(q));
  const nearby = data.locations
    .filter((l) => !category || l.category === category)
    .filter((l) => !q || (lang === 'en' ? l.nameEn : l.nameId).toLowerCase().includes(q))
    .map((l) => ({ ...l, dist: here ? distanceM(here, l) : null }))
    .sort((a, b) => (a.dist ?? 1e12) - (b.dist ?? 1e12));
  const initials = (user?.name || 'P').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  return (
    <View style={{ flex: 1 }}>
      <PaperBackground />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 18, paddingBottom: 110 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.marun} />}
      >
        <View style={styles.header}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{initials}</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={TYPE.teksTebal}>{user?.name || 'Penjelajah'}</Text>
            <View style={styles.levelRow}>
              <Text style={styles.level}>LV {rank.level} {rank.title.toUpperCase()}</Text>
              <View style={{ width: 74 }}><ProgressBar value={rank.progress} total={1} height={7} /></View>
            </View>
          </View>
        </View>
        <Text style={[TYPE.judulBesar, { fontSize: 27, marginTop: 10 }]}>Jelajahi cerita Bandung</Text>

        <View style={styles.search}>
          <TextInput value={query} onChangeText={setQuery} placeholder="Cari titik atau misi" placeholderTextColor="#9C8E80" style={styles.searchInput} />
          <Feather name="search" size={18} color={COLORS.marun} />
        </View>

        <View style={styles.cats}>
          {CATEGORIES.map((c) => {
            const on = category === c.key;
            return (
              <Pressable key={c.key} onPress={() => setCategory(on ? null : c.key)} style={styles.cat} accessibilityState={{ selected: on }}>
                <View style={[styles.catIcon, on && styles.catIconOn]}>
                  <Feather name={c.icon} size={22} color={on ? COLORS.kartu : COLORS.marun} />
                </View>
                <Text style={[TYPE.label, { color: COLORS.marunTua }]}>{CATEGORY_LABEL[c.key]}</Text>
              </Pressable>
            );
          })}
        </View>

        <SectionHead title="Misi untukmu" />
        {missions.length === 0 ? <Text style={TYPE.kecil}>Tidak ada misi yang cocok.</Text> : null}
        {missions.map((m) => {
          const detail = data.details.find((d) => d.id === m.id);
          const cover = detail?.steps.find((s) => s.status === 'active')?.location.id || detail?.steps[0]?.location.id;
          return (
            <Pressable key={m.id} onPress={() => navigation.navigate('MissionMap', { missionId: m.id })} style={styles.mission}>
              <Scene id={cover} width="100%" height={142} />
              <LinearGradientBox from="rgba(78,16,25,0)" to="rgba(78,16,25,0.92)" style={StyleSheet.absoluteFill} />
              <View style={styles.missionRibbon}>
                <Ribbon label={m.status === 'completed' ? 'SELESAI' : m.kind === 'core' ? 'MISI INTI' : 'MISI RAHASIA'} variant="emas" />
              </View>
              <View style={styles.missionInfo}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.missionTitle}>{m.title}</Text>
                  <Text style={[TYPE.kecil, { color: 'rgba(250,244,232,0.85)' }]}>{m.stepCount} titik · {m.completedSteps} selesai</Text>
                  <View style={{ width: 110, marginTop: 7 }}><ProgressBar value={m.completedSteps} total={m.stepCount} dark /></View>
                </View>
                <Button title={m.status === 'completed' ? 'Lihat' : m.completedSteps ? 'Lanjutkan' : 'Mulai'} variant="emas" compact
                  onPress={() => navigation.navigate('MissionMap', { missionId: m.id })} />
              </View>
            </Pressable>
          );
        })}

        <SectionHead title="Titik di sekitarmu" />
        {nearby.map((l) => (
          <Pressable key={l.id} onPress={() => missionOf[l.id] && navigation.navigate('MissionMap', { missionId: missionOf[l.id] })}>
            <Card style={styles.nearby}>
              <Thumb id={l.id} />
              <View style={{ flex: 1 }}>
                <Text style={TYPE.teksTebal}>{lang === 'en' ? l.nameEn : l.nameId}</Text>
                <Text style={TYPE.kecil}>{l.dist != null ? `${formatDistance(l.dist)} · ` : ''}{CATEGORY_LABEL[l.category] || l.category}</Text>
              </View>
              <Feather name="chevron-right" size={16} color={COLORS.abu} />
            </Card>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.marun, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: COLORS.emas },
  avatarText: { fontFamily: FONTS.judul, fontSize: 16, color: COLORS.kartu },
  levelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 },
  level: { fontFamily: FONTS.logo, fontSize: 9.5, letterSpacing: 1.2, color: COLORS.marun },
  search: { marginTop: 10, height: 44, borderRadius: 999, backgroundColor: COLORS.kartu, borderWidth: 1, borderColor: COLORS.pasir, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14 },
  searchInput: { flex: 1, fontFamily: FONTS.teks, fontSize: 14.5, color: COLORS.tinta },
  cats: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  cat: { alignItems: 'center', gap: 5, width: 70 },
  catIcon: { width: 54, height: 54, borderRadius: 27, backgroundColor: COLORS.kartu, borderWidth: 1.5, borderColor: COLORS.pasir, borderBottomWidth: 4, borderBottomColor: '#D8BE8C', alignItems: 'center', justifyContent: 'center' },
  catIconOn: { backgroundColor: COLORS.marun, borderColor: COLORS.marun, borderBottomColor: COLORS.marunTua },
  mission: { height: 142, borderRadius: 22, overflow: 'hidden', marginBottom: 12, backgroundColor: COLORS.pasir },
  missionRibbon: { position: 'absolute', left: 10, top: 8 },
  missionInfo: { position: 'absolute', left: 14, right: 14, bottom: 12, flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  missionTitle: { fontFamily: FONTS.judul, fontSize: 23, lineHeight: 25, color: COLORS.kartu },
  nearby: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, paddingRight: 12, marginBottom: 10 },
});
