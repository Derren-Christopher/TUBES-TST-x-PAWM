// Sambutan + pengenalan singkat (3 slide yang bisa digeser)
import { useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { GlowBox, LinearGradientBox } from '../components/Gradient';
import { Button, Logo, Scene } from '../components/ui';
import { FadeIn, haptic } from '../components/motion';
import { Mascot } from '../components/Mascot';
import { fringeXml, gununganXml, stampXml, welcomeXml } from '../illustrations/art';
import { COLORS, themed } from '../theme/colors';
import { FONTS, TYPE } from '../theme/typography';

const SLIDES = [
  { key: 'jelajah', title: 'Jelajahi cerita di setiap sudut Bandung', body: 'Dari Titik Nol Kilometer sampai Aula Barat ITB, setiap tempat menyimpan kisahnya sendiri.' },
  { key: 'datang', title: 'Datangi lokasinya, cerita pun terbuka', body: 'Ceritanya baru bisa dibaca saat kamu benar-benar berada di titik misi. GPS-mu yang jadi kuncinya.' },
  { key: 'stempel', title: 'Jawab kuis, kumpulkan stempel', body: 'Setiap titik yang tuntas memberi XP dan stempel. Lengkapi misi untuk meraih paspor emas.' },
];

function Art({ slide, width, height }) {
  if (slide === 'jelajah') {
    return (
      <View style={{ width, height }}>
        <SvgXml xml={welcomeXml} width={width} height={height} />
        <Mascot mood="lambai" size={96} style={{ position: 'absolute', right: 18, bottom: 70 }} />
      </View>
    );
  }
  if (slide === 'datang') {
    return (
      <View style={{ width, height }}>
        <Scene id="aula-barat-itb" width={width} height={height} align="xMidYMax" />
        <View style={[styles.radius, { left: width / 2 - 90, top: height * 0.32 - 56 }]} />
        <View style={[styles.pinBadge, { left: width / 2 - 34, top: height * 0.32 }]}>
          <Feather name="map-pin" size={30} color={COLORS.kartu} />
        </View>
        <Mascot mood="senang" size={84} style={{ position: 'absolute', left: 16, bottom: 74 }} />
      </View>
    );
  }
  return (
    <View style={{ width, height, overflow: 'hidden' }}>
      <GlowBox stops={[[0, '#F6DFAE'], [0.35, '#D9A26A'], [0.7, '#7A3B26'], [1, '#3A160E']]} cy="48%" r="65%" style={StyleSheet.absoluteFill} />
      <SvgXml xml={gununganXml()} width={110} height={154} style={{ position: 'absolute', left: -10, bottom: 40, transform: [{ rotate: '6deg' }] }} />
      <SvgXml xml={gununganXml()} width={110} height={154} style={{ position: 'absolute', right: -10, bottom: 40, transform: [{ rotate: '-6deg' }] }} />
      <SvgXml xml={fringeXml} width={width} height={44} style={{ position: 'absolute', top: 0 }} />
      <SvgXml xml={stampXml('Titik Nol KM', 'km-0')} width={170} height={170} style={{ position: 'absolute', left: width / 2 - 85, top: height * 0.3, transform: [{ rotate: '-6deg' }] }} />
      <Mascot mood="sorak" size={90} style={{ position: 'absolute', right: 22, bottom: 64 }} />
    </View>
  );
}

export default function WelcomeScreen({ navigation }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const list = useRef(null);
  const artH = Math.round(height * 0.56);
  const last = index === SLIDES.length - 1;

  const next = () => {
    if (last) return navigation.navigate('Register');
    list.current?.scrollToIndex({ index: index + 1, animated: true });
  };

  return (
    <View style={styles.screen}>
      <FlatList
        ref={list}
        data={SLIDES}
        keyExtractor={(s) => s.key}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          const i = Math.round(e.nativeEvent.contentOffset.x / width);
          if (i !== index) { haptic.select(); setIndex(i); }
        }}
        renderItem={({ item }) => (
          <View style={{ width, height }}>
            <Art slide={item.key} width={width} height={artH} />
            <LinearGradientBox from="rgba(78,16,25,0)" to={COLORS.marunTua} style={{ position: 'absolute', left: 0, right: 0, top: artH - 120, height: 122 }} />
            <View style={[styles.text, { top: artH - 10 }]}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.lead}>{item.body}</Text>
            </View>
          </View>
        )}
      />

      <View style={[styles.brand, { paddingTop: insets.top + 12 }]} pointerEvents="none">
        {index === 0 ? (
          <FadeIn>
            <View style={{ alignItems: 'center' }}>
              <Logo size={58} />
              <Text style={[TYPE.logo, { fontSize: 18, color: COLORS.marunTua, marginTop: 6 }]}>LOKACERITA</Text>
            </View>
          </FadeIn>
        ) : null}
      </View>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 22 }]}>
        <View style={styles.dots}>
          {SLIDES.map((s, i) => <View key={s.key} style={[styles.dot, i === index && styles.dotOn]} />)}
        </View>
        <Button title={last ? 'Mulai menjelajah' : 'Lanjut'} icon="arrow-right" variant="emas" onPress={next} />
        <Pressable onPress={() => navigation.navigate('Login')} style={{ marginTop: 14 }} hitSlop={8}>
          <Text style={styles.link}>Sudah punya akun? <Text style={styles.linkStrong}>Masuk</Text></Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = themed(() => ({
  screen: { flex: 1, backgroundColor: COLORS.marunTua },
  brand: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  skip: { position: 'absolute', right: 18, backgroundColor: 'rgba(78,16,25,0.55)', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  skipText: { fontFamily: FONTS.teksTebal, fontSize: 12.5, color: COLORS.kartu },
  text: { position: 'absolute', left: 22, right: 22 },
  title: { fontFamily: FONTS.judul, fontSize: 31, lineHeight: 33, color: COLORS.kartu },
  lead: { ...TYPE.teks, color: 'rgba(250,244,232,0.82)', marginTop: 8 },
  bottom: { position: 'absolute', left: 22, right: 22, bottom: 0 },
  dots: { flexDirection: 'row', gap: 6, marginBottom: 16 },
  dot: { width: 6, height: 5, borderRadius: 9, backgroundColor: 'rgba(250,244,232,0.4)' },
  dotOn: { width: 20, backgroundColor: COLORS.emas },
  link: { ...TYPE.kecil, fontSize: 13, color: 'rgba(250,244,232,0.8)', textAlign: 'center' },
  linkStrong: { fontFamily: FONTS.teksTebal, color: COLORS.emas, textDecorationLine: 'underline' },
  pinBadge: { position: 'absolute', width: 68, height: 68, borderRadius: 34, backgroundColor: COLORS.marun, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: COLORS.kartu },
  radius: { position: 'absolute', width: 180, height: 180, borderRadius: 90, borderWidth: 2, borderColor: 'rgba(123,30,43,0.7)', backgroundColor: 'rgba(123,30,43,0.12)' },
}));
