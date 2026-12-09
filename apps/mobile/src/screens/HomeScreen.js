import { useCallback, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { MascotState, MascotTip } from '../components/Mascot';
import { Button, Card, ErrorView, LoadingView, PaperBackground, ProgressBar, Ribbon, Scene, SectionHead, Thumb } from '../components/ui';
import { LinearGradientBox } from '../components/Gradient';
import { FadeIn, Skeleton, haptic } from '../components/motion';
import * as Api from '../services/ApiService';
import { useAuth } from '../context/AuthContext';
import { distanceM, formatDistance } from '../utils/geo';
import { CATEGORY_LABEL, MISSION_TYPES, missionTypeOf, rankOf } from '../utils/rank';
import { COLORS, themed } from '../theme/colors';
import { FONTS, TYPE } from '../theme/typography';

// Sapaan sesuai jam
function greeting() {
  const h = new Date().getHours();
  if (h < 11) return 'Selamat pagi';
  if (h < 15) return 'Selamat siang';
  if (h < 18) return 'Selamat sore';
  return 'Selamat malam';
}

// Tips Si Loka sesuai progres
function tipFor(xp, closest) {
  if (xp === 0) return 'Aku Si Loka! Pilih misi di bawah, lalu datangi titik pertamanya. Ceritanya terbuka begitu kamu sampai.';
  if (closest?.dist != null && closest.dist < 1500) return `${closest.nameId} cuma ${closest.dist < 1000 ? Math.round(closest.dist) + ' m' : (closest.dist / 1000).toFixed(1) + ' km'} dari sini. Mampir yuk!`;
  return 'Tarik layar ke bawah untuk memperbarui. Lengkapi misi untuk dapat paspor emas!';
}

export default function HomeScreen({ navigation }) {
  const { user, lang } = useAuth();
  const insets = useSafeAreaInsets();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [showTip, setShowTip] = useState(true);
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

  if (!data && !error) {
    return (
      <View style={{ flex: 1 }}>
        <PaperBackground />
        <View style={{ paddingTop: insets.top + 14, paddingHorizontal: 18, gap: 12 }}>
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <Skeleton width={40} height={40} radius={20} />
            <View style={{ gap: 6 }}><Skeleton width={120} height={14} /><Skeleton width={90} height={10} /></View>
          </View>
          <Skeleton width="80%" height={28} />
          <Skeleton height={44} radius={22} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {[0, 1, 2, 3].map((i) => <Skeleton key={i} width={54} height={54} radius={27} />)}
          </View>
          <Skeleton width={140} height={18} style={{ marginTop: 8 }} />
          <Skeleton height={142} radius={22} />
          <Skeleton height={142} radius={22} />
        </View>
      </View>
    );
  }
  if (!data) return <View style={{ flex: 1 }}><PaperBackground /><ErrorView message={error} onRetry={load} /></View>;

  const xp = data.progress.totalXp;
  const rank = rankOf(xp);
  const q = query.trim().toLowerCase();
  const missions = data.missions
    .filter((m) => !category || missionTypeOf(m.id) === category)
    .filter((m) => !q || m.title.toLowerCase().includes(q));
  const nearby = data.locations
    .filter((l) => !category || (missionOf[l.id] && missionTypeOf(missionOf[l.id]) === category))
    .filter((l) => !q || (lang === 'en' ? l.nameEn : l.nameId).toLowerCase().includes(q))
    .map((l) => ({ ...l, dist: here ? distanceM(here, l) : null }))
    .sort((a, b) => (a.dist ?? 1e12) - (b.dist ?? 1e12));
  const initials = (user?.name || 'P').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  return (
    <View style={{ flex: 1 }}>
      <PaperBackground />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 18, paddingBottom: 110 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.aksen} />}
      >
        <FadeIn>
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
        {showTip ? (
          <MascotTip mood={xp === 0 ? 'lambai' : 'senang'} title={`${greeting()}, ${(user?.name || 'Penjelajah').split(' ')[0]}!`} text={tipFor(xp, nearby[0])} style={{ marginTop: 8 }}>
            <Pressable onPress={() => { haptic.tap(); setShowTip(false); }} hitSlop={10} style={{ position: 'absolute', right: 8, top: 8 }} accessibilityLabel="Tutup tips">
              <Feather name="x" size={15} color={COLORS.abu} />
            </Pressable>
          </MascotTip>
        ) : null}
        </FadeIn>

        <View style={styles.search}>
          <TextInput value={query} onChangeText={setQuery} placeholder="Cari titik atau misi" placeholderTextColor="#9C8E80" style={styles.searchInput} />
          <Feather name="search" size={18} color={COLORS.aksen} />
        </View>

        <FadeIn delay={80}>
        <View style={styles.cats}>
          {[{ key: null, label: 'Semua', icon: 'grid' }, ...MISSION_TYPES].map((c) => {
            const on = category === c.key;
            return (
              <Pressable key={c.label} onPress={() => { haptic.select(); setCategory(c.key) }} style={[styles.cat, on && styles.catOn]} accessibilityRole="button" accessibilityState={{ selected: on }}>
                <Feather name={c.icon} size={15} color={on ? COLORS.kartu : COLORS.aksen} />
                <Text style={[TYPE.label, { color: on ? COLORS.kartu : COLORS.judul }]}>{c.label}</Text>
              </Pressable>
            );
          })}
        </View>

        </FadeIn>
        <SectionHead title="Misi untukmu" />
        {missions.length === 0 ? <MascotState mood="mikir" title="Misinya tidak ketemu" text={q ? `Tidak ada misi dengan kata "${query.trim()}". Coba kata lain.` : 'Belum ada misi di jenis ini. Coba pilih "Semua".'} /> : null}
        {missions.map((m, mi) => {
          const detail = data.details.find((d) => d.id === m.id);
          const cover = detail?.steps.find((s) => s.status === 'active')?.location.id || detail?.steps[0]?.location.id;
          return (
            <FadeIn key={m.id} delay={140 + mi * 90}>
            <Pressable onPress={() => navigation.navigate('MissionMap', { missionId: m.id })} style={({ pressed }) => [styles.mission, pressed && { opacity: 0.92 }]}>
              <Scene id={cover} width="100%" height={142} />
              <LinearGradientBox from="rgba(40,10,14,0)" to="rgba(40,10,14,0.72)" style={styles.missionShade} />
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
            </FadeIn>
          );
        })}

        <SectionHead title="Titik di sekitarmu" />
        {nearby.length === 0 ? <MascotState mood="mikir" title="Belum ada titik" text="Tidak ada titik untuk filter ini. Ganti kategori atau hapus pencarian." /> : null}
        {nearby.map((l, li) => (
          <FadeIn key={l.id} delay={260 + li * 70}>
          <Pressable onPress={() => { haptic.tap(); if (missionOf[l.id]) navigation.navigate('MissionMap', { missionId: missionOf[l.id] }); }}>
            <Card style={styles.nearby}>
              <Thumb id={l.id} />
              <View style={{ flex: 1 }}>
                <Text style={TYPE.teksTebal}>{lang === 'en' ? l.nameEn : l.nameId}</Text>
                <Text style={TYPE.kecil}>{l.dist != null ? `${formatDistance(l.dist)} · ` : ''}{CATEGORY_LABEL[l.category] || l.category}</Text>
              </View>
              <Feather name="chevron-right" size={16} color={COLORS.abu} />
            </Card>
          </Pressable>
          </FadeIn>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = themed(() => ({
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.marun, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: COLORS.emas },
  avatarText: { fontFamily: FONTS.judul, fontSize: 16, color: COLORS.kartu },
  levelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 },
  level: { fontFamily: FONTS.logo, fontSize: 9.5, letterSpacing: 1.2, color: COLORS.aksen },
  search: { marginTop: 10, height: 44, borderRadius: 999, backgroundColor: COLORS.permukaan, borderWidth: 1, borderColor: COLORS.pasir, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14 },
  searchInput: { flex: 1, fontFamily: FONTS.teks, fontSize: 14.5, color: COLORS.tinta },
  cats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  cat: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 38, paddingHorizontal: 14, borderRadius: 999, backgroundColor: COLORS.permukaan, borderWidth: 1.5, borderColor: COLORS.pasir, borderBottomWidth: 3 },
  catOn: { backgroundColor: COLORS.marun, borderColor: COLORS.marun, borderBottomColor: COLORS.marunTua },
  mission: { height: 142, borderRadius: 22, overflow: 'hidden', marginBottom: 12, backgroundColor: COLORS.pasir },
  // Gelap hanya di bagian bawah supaya gambar bangunannya tetap kelihatan
  missionShade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '62%' },
  missionRibbon: { position: 'absolute', left: 10, top: 8 },
  missionInfo: { position: 'absolute', left: 14, right: 14, bottom: 12, flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  missionTitle: { fontFamily: FONTS.judul, fontSize: 23, lineHeight: 25, color: COLORS.kartu, textShadowColor: 'rgba(0,0,0,0.55)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  nearby: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, paddingRight: 12, marginBottom: 10 },
}));
