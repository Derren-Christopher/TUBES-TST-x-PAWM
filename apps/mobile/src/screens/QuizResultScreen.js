// Hasil kuis di atas panggung bayangan wayang
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Ribbon, Thumb } from '../components/ui';
import { GlowBox, LinearGradientBox } from '../components/Gradient';
import { fringeXml, gununganXml, megaL, stampXml, wayangXml } from '../illustrations/art';
import { FadeIn, Pop, haptic } from '../components/motion';
import { Mascot } from '../components/Mascot';
import { COLORS, glass, themed } from '../theme/colors';
import { FONTS, TYPE } from '../theme/typography';

export default function QuizResultScreen({ route, navigation }) {
  const { result, missionId, locationId, locationName, checkInId, quiz } = route.params;
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const passed = result.passed;
  const stageH = 330 + insets.top / 2;

  const backToMap = () => navigation.popTo('MissionMap', { missionId });

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.marunTua }}>
      {/* Panggung: cahaya blencong, gunungan, tokoh wayang, rumbai tirai */}
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: stageH, overflow: 'hidden' }}>
        <GlowBox stops={[[0, '#F6DFAE'], [0.32, '#D9A26A'], [0.62, '#7A3B26'], [1, '#3A160E']]} cy="42%" r="62%" style={StyleSheet.absoluteFill} />
        <SvgXml xml={`<svg viewBox="0 0 150 66">${megaL(0, 0, 150)}</svg>`} width={180} height={79} style={{ position: 'absolute', left: -60, top: 140, opacity: 0.25 }} />
        <SvgXml xml={gununganXml()} width={92} height={129} style={{ position: 'absolute', left: -8, top: 120, transform: [{ rotate: '6deg' }] }} />
        <SvgXml xml={gununganXml()} width={66} height={92} style={{ position: 'absolute', left: 44, top: 156, opacity: 0.9, transform: [{ rotate: '-4deg' }] }} />
        <SvgXml xml={wayangXml()} width={110} height={228} style={{ position: 'absolute', right: -30, top: 84 }} />
        <SvgXml xml={fringeXml} width={width} height={44} style={{ position: 'absolute', top: 0 }} />
        <LinearGradientBox from="rgba(78,16,25,0)" to={COLORS.marunTua} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 120 }} />
      </View>

      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 50, paddingHorizontal: 18, paddingBottom: insets.bottom + 150, alignItems: 'center' }}>
        <View>
        {passed ? (
          <Pop delay={250} onShown={() => haptic.success()}><SvgXml xml={stampXml(locationName, locationId)} width={150} height={150} /></Pop>
        ) : (
          <Pop delay={150}><View style={styles.failBadge}><Text style={styles.failText}>{result.scorePercent}%</Text></View></Pop>
        )}
          <FadeIn delay={700} style={{ position: 'absolute', left: -84, bottom: -14 }}>
            <Mascot mood={passed ? 'sorak' : 'sedih'} size={72} />
          </FadeIn>
        </View>
        <FadeIn delay={450} style={{ marginTop: 10 }}>
          <Ribbon label={passed ? 'KUIS LULUS' : 'BELUM LULUS'} variant={passed ? 'emas' : 'marun'} large />
        </FadeIn>
        <Text style={styles.lead}>
          {passed
            ? `Stempel ${locationName} tersimpan di paspormu.`
            : `Jawabanmu benar ${result.correctCount} dari ${result.questionCount}. Baca ulang ceritanya lalu coba lagi.`}
        </Text>

        <View style={styles.stats}>
          <Stat value={`${result.correctCount} / ${result.questionCount}`} label="Skor" />
          <View style={styles.divider} />
          <Stat value={`+${result.xpAwarded}`} label="XP" gold />
          <View style={styles.divider} />
          <Stat value={passed && result.newStamp ? '+1' : '0'} label="Stempel" />
        </View>

        {passed && result.passportTier === 'gold' && result.cityCompleted ? (
          <View style={[styles.glassCard, { marginTop: 10 }]}>
            <Text style={[TYPE.teksTebal, { color: COLORS.emas, textAlign: 'center' }]}>Selamat! Paspor Bandung-mu naik ke tier emas.</Text>
          </View>
        ) : null}

        {passed && result.nextLocation ? (
          <View style={[styles.glassCard, styles.next]}>
            <Thumb id={result.nextLocation.id} size={50} radius={14} />
            <View style={{ flex: 1 }}>
              <Text style={[TYPE.label, { color: COLORS.emas }]}>Titik berikutnya terbuka</Text>
              <Text style={[TYPE.teksTebal, { color: COLORS.kartu }]}>{result.nextLocation.name}</Text>
              <Text style={[TYPE.kecil, { color: glass(0.75) }]}>{result.nextLocation.address}</Text>
            </View>
          </View>
        ) : null}
      </ScrollView>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        {passed ? (
          <>
            <Button title={result.missionCompleted ? 'Kembali ke beranda' : 'Ke titik berikutnya'} variant="krem"
              onPress={result.missionCompleted ? () => navigation.popToTop() : backToMap} />
            <Button title="Buka paspor" variant="garis" style={{ marginTop: 10 }}
              onPress={() => { navigation.popToTop(); navigation.getParent()?.navigate('Paspor'); }} />
          </>
        ) : (
          <>
            <Button title="Coba lagi" variant="emas"
              onPress={() => navigation.replace('Quiz', { quiz, checkInId, missionId, locationId, locationName })} />
            <Button title="Kembali ke peta" variant="garis" style={{ marginTop: 10 }} onPress={backToMap} />
          </>
        )}
      </View>
    </View>
  );
}

function Stat({ value, label, gold }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={[TYPE.angka, { color: gold ? COLORS.emas : COLORS.kartu }]}>{value}</Text>
      <Text style={[TYPE.kecil, { color: glass(0.75) }]}>{label}</Text>
    </View>
  );
}

const styles = themed(() => ({
  lead: { ...TYPE.teks, color: glass(0.8), textAlign: 'center', marginTop: 12, marginBottom: 14 },
  stats: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 6, borderRadius: 18, backgroundColor: glass(0.1), borderWidth: 1, borderColor: glass(0.2) },
  divider: { width: 1, height: 40, backgroundColor: glass(0.2) },
  glassCard: { alignSelf: 'stretch', borderRadius: 18, backgroundColor: glass(0.1), borderWidth: 1, borderColor: glass(0.2), padding: 10 },
  next: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10 },
  failBadge: { width: 130, height: 130, borderRadius: 65, borderWidth: 6, borderColor: COLORS.marun, backgroundColor: COLORS.kartu, alignItems: 'center', justifyContent: 'center' },
  failText: { fontFamily: FONTS.judul, fontSize: 40, color: COLORS.marun },
  bottom: { position: 'absolute', left: 18, right: 18, bottom: 0 },
}));
