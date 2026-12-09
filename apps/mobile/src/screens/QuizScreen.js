import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Chip, CircleButton, Ribbon } from '../components/ui';
import { GlowBox, LinearGradientBox } from '../components/Gradient';
import * as Api from '../services/ApiService';
import { useAuth } from '../context/AuthContext';
import { fringeXml, gununganXml, wayangXml } from '../illustrations/art';
import { haptic } from '../components/motion';
import { COLORS, glass, themed } from '../theme/colors';
import { FONTS, TYPE } from '../theme/typography';

const LETTERS = 'ABCDEFGH';

export default function QuizScreen({ route, navigation }) {
  const { quiz, checkInId, missionId, locationId, locationName } = route.params;
  const { lang } = useAuth();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  // ID percobaan tetap selama layar ini terbuka: kirim ulang (misal sinyal putus) tidak dihitung dobel
  const attemptId = useMemo(() => Api.newAttemptId(), []);

  // Tanya dulu sebelum keluar kalau sudah ada jawaban (tombol kembali / gesture / tombol back Android)
  const finished = useRef(false);
  const answeredRef = useRef(0);
  answeredRef.current = Object.keys(answers).length;
  useEffect(() => navigation.addListener('beforeRemove', (e) => {
    if (finished.current || answeredRef.current === 0) return;
    e.preventDefault();
    Alert.alert('Keluar dari kuis?', 'Jawabanmu belum dikirim dan akan hilang.', [
      { text: 'Lanjut kuis', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: () => navigation.dispatch(e.data.action) },
    ]);
  }), [navigation]);

  const q = quiz.questions[index];
  const total = quiz.questions.length;
  const last = index === total - 1;
  const chosen = answers[q.questionId];

  const submit = async () => {
    setSending(true);
    setError(null);
    try {
      const res = await Api.submitQuiz({
        quizId: quiz.quizId,
        checkInId,
        attemptId,
        lang,
        answers: quiz.questions.map((qq) => ({ questionId: qq.questionId, optionId: answers[qq.questionId] })),
      });
      finished.current = true;
      if (res.passed) haptic.success(); else haptic.warning();
      navigation.replace('QuizResult', { result: res, missionId, locationId, locationName, checkInId, quiz });
    } catch (e) {
      haptic.error();
      setError(e.code === 'CHECK_IN_EXPIRED'
        ? 'Waktu check-in habis (30 menit). Kembali ke peta dan check-in lagi di lokasi.'
        : e.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <LinearGradientBox from="#5A1420" to="#3E0C14" style={StyleSheet.absoluteFill} />
      <GlowBox stops={[[0, '#F0BE78', 0.35], [0.7, '#F0BE78', 0]]} cy="30%" r="70%" style={StyleSheet.absoluteFill} />
      <SvgXml xml={gununganXml()} width={70} height={98} style={{ position: 'absolute', left: -14, bottom: 70, opacity: 0.45, transform: [{ rotate: '8deg' }] }} />
      <SvgXml xml={wayangXml()} width={70} height={145} style={{ position: 'absolute', right: -18, bottom: 60, opacity: 0.4 }} />
      <SvgXml xml={fringeXml} width={width} height={34 + insets.top / 2} style={{ position: 'absolute', top: 0 }} />

      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 22, paddingHorizontal: 18, paddingBottom: 120, minHeight: height }}>
        <View style={styles.top}>
          <CircleButton icon="arrow-left" variant="kaca" onPress={() => navigation.goBack()} label="Kembali" />
          <Chip label={locationName} variant="kaca" />
        </View>

        <View style={styles.paper}>
          <View style={styles.paperBorder} pointerEvents="none" />
          <View style={styles.ribbon}><Ribbon label={`SOAL ${index + 1} / ${total}`} /></View>
          <Text style={styles.question}>{q.prompt}</Text>
          <Text style={[TYPE.kecil, { textAlign: 'center', marginTop: 6 }]}>Pilih satu jawaban</Text>
        </View>

        {q.options.map((o, i) => {
          const on = chosen === o.optionId;
          return (
            <Pressable key={o.optionId} onPress={() => { haptic.select(); setAnswers({ ...answers, [q.questionId]: o.optionId }); }}
              accessibilityRole="radio" accessibilityState={{ selected: on }} style={[styles.opt, on && styles.optOn]}>
              <View style={[styles.letter, on && { backgroundColor: COLORS.marun }]}>
                <Text style={[TYPE.label, { color: COLORS.kartu }]}>{LETTERS[i]}</Text>
              </View>
              <Text style={[styles.optText, on && { color: COLORS.marunTua }]}>{o.label}</Text>
            </Pressable>
          );
        })}
        {error ? <Text style={[TYPE.kecil, { color: '#F3B3A5', marginTop: 6 }]}>{error}</Text> : null}
      </ScrollView>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        {index > 0 ? <Button title="Sebelumnya" variant="garis" onPress={() => setIndex(index - 1)} style={{ flex: 1 }} /> : null}
        <Button
          title={last ? 'Kirim jawaban' : 'Berikutnya'}
          variant="emas"
          disabled={!chosen}
          loading={sending}
          onPress={last ? submit : () => setIndex(index + 1)}
          style={{ flex: 2 }}
        />
      </View>
    </View>
  );
}

const styles = themed(() => ({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 26 },
  paper: { backgroundColor: '#F8EDD6', borderRadius: 6, paddingTop: 28, paddingBottom: 18, paddingHorizontal: 18, borderBottomWidth: 5, borderBottomColor: '#C9A574', marginBottom: 22 },
  paperBorder: { position: 'absolute', top: 5, left: 5, right: 5, bottom: 5, borderWidth: 1, borderStyle: 'dashed', borderColor: '#D2B888', borderRadius: 4 },
  ribbon: { position: 'absolute', top: -14, left: 0, right: 0, alignItems: 'center' },
  question: { fontFamily: FONTS.judul, fontSize: 25, lineHeight: 28, color: COLORS.marunTua, textAlign: 'center' },
  opt: { minHeight: 50, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 9, backgroundColor: glass(0.08), borderWidth: 1, borderColor: glass(0.22), borderBottomWidth: 3, borderBottomColor: 'rgba(0,0,0,0.18)' },
  optOn: { backgroundColor: COLORS.kartu, borderColor: COLORS.emas, borderWidth: 2, borderBottomWidth: 4, borderBottomColor: COLORS.emasTua },
  letter: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: glass(0.14) },
  optText: { flex: 1, fontFamily: FONTS.teksSedang, fontSize: 14.5, color: COLORS.kartu },
  bottom: { position: 'absolute', left: 18, right: 18, bottom: 0, flexDirection: 'row', gap: 10 },
}));
