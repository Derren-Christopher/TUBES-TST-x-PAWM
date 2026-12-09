import { useCallback, useState } from 'react';
import { Modal, Pressable, RefreshControl, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { MascotState } from '../components/Mascot';
import { Button, Card, CircleButton, Chip, ErrorView, LoadingView, PaperBackground, ProgressBar, Ribbon, Thumb } from '../components/ui';
import * as Api from '../services/ApiService';
import { useAuth } from '../context/AuthContext';
import { petalRing } from '../illustrations/art';
import { FadeIn, Skeleton } from '../components/motion';
import { COLORS, themed } from '../theme/colors';
import { FONTS, TYPE } from '../theme/typography';

const TIER = { none: 'Belum ada tier', gold: 'Stempel emas', special: 'Stempel istimewa' };

const goldSeal = `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="#4E1019"/>${petalRing(84, 18, '#E0B25C', 4, 7)}<circle cx="100" cy="100" r="74" fill="#E0B25C"/><g fill="none" stroke="#4E1019" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M60 124H140M68 124V92M88 124V92M112 124V92M132 124V92M56 92H144L100 64Z"/></g><text x="100" y="152" text-anchor="middle" font-family="Cinzel_700Bold" font-size="15" letter-spacing="2" fill="#4E1019">BANDUNG</text></svg>`;
const ringXml = `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="98" fill="#7B1E2B"/>${petalRing(88, 16, '#F2E7D3', 4.5, 7)}</svg>`;

const fmtDate = (iso) => {
  try {
    return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  } catch {
    return '';
  }
};

export default function PassportScreen() {
  const { lang } = useAuth();
  const insets = useSafeAreaInsets();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [open, setOpen] = useState(null); // cerita yang dibaca ulang

  const load = useCallback(async () => {
    try {
      setError(null);
      setData(await Api.getPassport(lang));
    } catch (e) {
      setError(e.message);
    }
  }, [lang]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const reread = async (stamp) => {
    try {
      const res = await Api.getLocationStory(stamp.locationId, lang);
      setOpen({ name: res.location.name, story: res.story });
    } catch (e) {
      setOpen({ name: stamp.name, error: e.message });
    }
  };

  if (!data && !error) return (
    <View style={{ flex: 1 }}><PaperBackground />
      <View style={{ paddingTop: insets.top + 30, paddingHorizontal: 18, gap: 14, alignItems: 'center' }}>
        <Skeleton width={96} height={96} radius={48} /><Skeleton width="55%" height={26} /><Skeleton height={12} radius={999} />
        <View style={{ flexDirection: 'row', gap: 12, alignSelf: 'stretch' }}>{[0, 1, 2].map((k) => <Skeleton key={k} height={84} radius={16} style={{ flex: 1 }} />)}</View>
        <Skeleton height={120} radius={18} />
      </View>
    </View>
  );
  if (!data) return <View style={{ flex: 1 }}><PaperBackground /><ErrorView message={error} onRetry={load} /></View>;

  const { progress } = data;
  return (
    <View style={{ flex: 1 }}>
      <PaperBackground />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 18, paddingBottom: 110 }}
        refreshControl={<RefreshControl refreshing={refreshing} tintColor={COLORS.aksen} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
          <Text style={TYPE.judulBesar}>Paspor</Text>
          <CircleButton icon="share-2" label="Bagikan paspor" onPress={() => Share.share({
            message: `Paspor LokaCerita-ku: ${data.stamps.length} stempel di ${data.cityName} (tier ${TIER[data.tier] || data.tier}). ${data.stamps.map((st) => st.locationName || st.name).filter(Boolean).join(', ')}`,
          }).catch(() => {})} />
        </View>
        <Text style={[TYPE.subjudul, { marginBottom: 12 }]}>Koleksi perjalananmu di {data.cityName}.</Text>

        <View style={styles.passport}>
          <View style={styles.passportBorder} />
          <View style={{ flex: 1 }}>
            <Text style={styles.passportLabel}>PASPOR DIGITAL</Text>
            <Text style={styles.passportCity}>{data.cityName}</Text>
            <Chip label={TIER[data.tier] || data.tier} variant={data.tier === 'none' ? 'kaca' : 'emas'} style={{ marginTop: 4 }} />
          </View>
          <SvgXml xml={goldSeal} width={84} height={84} style={{ opacity: data.tier === 'none' ? 0.35 : 1 }} />
        </View>

        <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
          <Card style={{ flex: 1, padding: 10 }}>
            <Text style={TYPE.kecil}>Titik inti</Text>
            <Text style={[TYPE.angka, { fontSize: 21 }]}>{progress.coreLocations.completed} / {progress.coreLocations.total}</Text>
            <View style={{ marginTop: 4 }}><ProgressBar value={progress.coreLocations.completed} total={progress.coreLocations.total} /></View>
          </Card>
          <Card style={{ flex: 1, padding: 10 }}>
            <Text style={TYPE.kecil}>Misi inti</Text>
            <Text style={[TYPE.angka, { fontSize: 21 }]}>{progress.coreMissions.completed} / {progress.coreMissions.total}</Text>
            <View style={{ marginTop: 4 }}><ProgressBar value={progress.coreMissions.completed} total={progress.coreMissions.total} /></View>
          </Card>
        </View>

        <View style={styles.head}>
          <View style={{ marginLeft: 12 }}><Ribbon label="STEMPEL LOKASI" /></View>
          <Text style={[TYPE.label, { color: COLORS.aksen }]}>Ketuk untuk baca lagi</Text>
        </View>

        {data.stamps.length === 0 ? (
          <Card style={{ paddingVertical: 4 }}>
            <MascotState mood="lambai" title="Paspormu masih kosong" text="Datangi titik misi dan selesaikan kuisnya. Stempel pertamamu akan muncul di sini!" />
          </Card>
        ) : (
          <View style={styles.grid}>
            {data.stamps.map((s) => (
              <Pressable key={s.locationId} style={styles.stamp} onPress={() => reread(s)}>
                <View style={{ width: 76, height: 76 }}>
                  <SvgXml xml={ringXml} width={76} height={76} style={StyleSheet.absoluteFill} />
                  <View style={{ position: 'absolute', left: 8, top: 8 }}><Thumb id={s.locationId} size={60} round /></View>
                </View>
                <Text style={[TYPE.label, { textAlign: 'center', marginTop: 4 }]} numberOfLines={2}>{s.name}</Text>
                <Text style={TYPE.kecil}>{fmtDate(s.stampedAt)}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      <Modal visible={!!open} transparent animationType="slide" onRequestClose={() => setOpen(null)}>
        <View style={styles.modalBg}>
          <View style={[styles.modal, { paddingBottom: insets.bottom + 18 }]}>
            <Text style={TYPE.judul}>{open?.name}</Text>
            <ScrollView style={{ maxHeight: 360, marginVertical: 10 }}>
              <Text style={TYPE.teks}>{open?.story?.body || open?.error || 'Cerita belum tersedia.'}</Text>
            </ScrollView>
            <Button title="Tutup" onPress={() => setOpen(null)} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = themed(() => ({
  passport: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.marun, borderRadius: 20, padding: 18, gap: 8 },
  passportBorder: { position: 'absolute', top: 7, left: 7, right: 7, bottom: 7, borderRadius: 14, borderWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(224,178,92,0.8)' },
  passportLabel: { fontFamily: FONTS.logo, fontSize: 10.5, letterSpacing: 2.3, color: COLORS.kartu },
  passportCity: { fontFamily: FONTS.judul, fontSize: 33, lineHeight: 36, color: COLORS.kartu },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 18, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  stamp: { width: '31%', alignItems: 'center', marginBottom: 8 },
  modalBg: { flex: 1, backgroundColor: 'rgba(30,12,8,0.5)', justifyContent: 'flex-end' },
  modal: { backgroundColor: COLORS.kertas, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 18 },
}));
