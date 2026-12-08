// Cerita: terbuka setelah check-in berhasil. Juga menampilkan data dari API kelompok lain.
import { useCallback, useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { Button, Card, Chip, CircleButton, ErrorView, LoadingView, PaperBackground, Scene } from '../components/ui';
import { LinearGradientBox } from '../components/Gradient';
import * as Api from '../services/ApiService';
import { useAuth } from '../context/AuthContext';
import { sealXml } from '../illustrations/art';
import { CATEGORY_LABEL } from '../utils/rank';
import { COLORS } from '../theme/colors';
import { TYPE } from '../theme/typography';

export default function StoryScreen({ route, navigation }) {
  const { checkInId, missionId, locationId } = route.params;
  const { lang } = useAuth();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [mat, setMat] = useState(null);
  const [error, setError] = useState(null);
  const [transit, setTransit] = useState(undefined);
  const [trails, setTrails] = useState(undefined);

  const load = useCallback(async () => {
    try {
      setError(null);
      setMat(await Api.getLearningMaterial(checkInId, lang));
    } catch (e) {
      setError(e.code === 'CHECK_IN_EXPIRED' ? 'Waktu check-in sudah habis (30 menit). Lakukan check-in lagi di lokasi.' : e.message);
    }
  }, [checkInId, lang]);

  useEffect(() => { load(); }, [load]);

  // Data dari kelompok lain lewat integration-service (boleh gagal, layar tetap jalan)
  useEffect(() => {
    Api.getTransitToLocation(locationId).then(setTransit);
    Api.getRelatedTrails(locationId).then(setTrails);
  }, [locationId]);

  if (error) return <View style={{ flex: 1 }}><PaperBackground /><ErrorView message={error} onRetry={() => navigation.goBack()} /></View>;
  if (!mat) return <View style={{ flex: 1 }}><PaperBackground /><LoadingView /></View>;

  const story = mat.story;
  return (
    <View style={{ flex: 1 }}>
      <PaperBackground corners={false} />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 90 }}>
        <View style={{ height: 262 }}>
          <Scene id={mat.location.id} width={width} height={262} />
          <LinearGradientBox from="rgba(242,231,211,0)" to={COLORS.kertas} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 100 }} />
          <View style={[styles.top, { top: insets.top + 8 }]}>
            <CircleButton icon="arrow-left" onPress={() => navigation.goBack()} label="Kembali" />
          </View>
        </View>
        <View style={{ paddingHorizontal: 18, marginTop: -66 }}>
          <View style={{ flexDirection: 'row', gap: 6, marginBottom: 6 }}>
            {story ? <Chip label={story.label === 'legend' ? 'Legenda' : 'Fakta Sejarah'} variant="fakta" /> : null}
            {story?.category ? <Chip label={CATEGORY_LABEL[story.category] || story.category} /> : null}
          </View>
          <Text style={TYPE.judulBesar}>{mat.location.name}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
            <Feather name="map-pin" size={13} color={COLORS.abu} />
            <Text style={TYPE.subjudul}>{mat.location.address}</Text>
          </View>

          {/* Gulungan perkamen + segel lilin */}
          <View style={styles.scrollWrap}>
            <View style={[styles.roll, { top: -7 }]} />
            <View style={styles.scroll}>
              <Text style={TYPE.judulKecil}>{story?.title ? 'Ceritanya' : 'Cerita belum tersedia'}</Text>
              {story ? <Text style={[TYPE.teks, { marginTop: 6 }]}>{story.body}</Text> : null}
              {story?.sources?.length ? (
                <View style={styles.sources}>
                  {story.sources.map((s) => (
                    <Pressable key={s.citation} disabled={!s.url} onPress={() => s.url && Linking.openURL(s.url)} style={{ flexDirection: 'row', gap: 8 }}>
                      <Feather name="external-link" size={15} color={COLORS.marun} />
                      <Text style={[TYPE.kecil, { flex: 1, color: COLORS.tinta }]}>Rujukan: <Text style={{ fontFamily: TYPE.label.fontFamily }}>{s.citation}</Text></Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}
            </View>
            <View style={[styles.roll, { bottom: -7 }]} />
            <SvgXml xml={sealXml} width={46} height={46} style={styles.seal} />
          </View>

          {/* Integrasi: TransitKu */}
          {transit ? (
            <Card style={{ marginTop: 18 }}>
              <Text style={[TYPE.label, { color: COLORS.marun }]}>Cara ke sini · dari TransitKu</Text>
              {(transit.items || transit.routes || []).slice(0, 3).map((r, i) => (
                <Text key={i} style={[TYPE.teks, { marginTop: 4 }]}>• {r.name || r.title || r.summary || JSON.stringify(r)}</Text>
              ))}
              {!(transit.items || transit.routes)?.length && transit.summary ? <Text style={TYPE.teks}>{transit.summary}</Text> : null}
            </Card>
          ) : null}

          {/* Integrasi: JejakBandung */}
          {trails ? (
            <Card style={{ marginTop: 12 }}>
              <Text style={[TYPE.label, { color: COLORS.marun }]}>Jejak terkait · dari JejakBandung</Text>
              {(trails.items || []).slice(0, 3).map((t, i) => (
                <Text key={i} style={[TYPE.teks, { marginTop: 4 }]}>• {t.name || t.title || JSON.stringify(t)}</Text>
              ))}
            </Card>
          ) : null}
        </View>
      </ScrollView>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 14 }]}>
        <Button title="Mulai kuis" icon="arrow-right" onPress={() =>
          navigation.navigate('Quiz', { quiz: mat.quiz, checkInId, missionId, locationId: mat.location.id, locationName: mat.location.name })} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { position: 'absolute', left: 18, right: 18, flexDirection: 'row', justifyContent: 'space-between' },
  scrollWrap: { marginTop: 26, marginHorizontal: 4 },
  scroll: { backgroundColor: '#F8EDD6', borderLeftWidth: 1, borderRightWidth: 1, borderColor: '#E3CCA0', paddingHorizontal: 14, paddingTop: 18, paddingBottom: 16 },
  roll: { position: 'absolute', left: -9, right: -9, height: 13, borderRadius: 7, backgroundColor: '#D4B583', borderBottomWidth: 2, borderBottomColor: '#B48A55', zIndex: 2 },
  seal: { position: 'absolute', right: -4, top: -24, zIndex: 3 },
  sources: { borderTopWidth: 1, borderStyle: 'dashed', borderTopColor: '#D2B888', marginTop: 12, paddingTop: 8, gap: 6 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 18, paddingTop: 10, backgroundColor: 'rgba(242,231,211,0.96)' },
});
