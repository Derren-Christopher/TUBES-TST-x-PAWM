import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { LinearGradientBox } from '../components/Gradient';
import { Button, Logo } from '../components/ui';
import { welcomeXml } from '../illustrations/art';
import { COLORS } from '../theme/colors';
import { FONTS, TYPE } from '../theme/typography';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function WelcomeScreen({ navigation }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const heroH = Math.round(height * 0.58);
  return (
    <View style={styles.screen}>
      <SvgXml xml={welcomeXml} width={width} height={heroH} style={StyleSheet.absoluteFill} />
      <LinearGradientBox from="rgba(78,16,25,0)" to={COLORS.marunTua} style={{ position: 'absolute', left: 0, right: 0, top: heroH - 120, height: 122 }} />
      <View style={[styles.brand, { paddingTop: insets.top + 12 }]}>
        <Logo size={58} />
        <Text style={[TYPE.logo, { fontSize: 18, color: COLORS.marunTua, marginTop: 6 }]}>LOKACERITA</Text>
      </View>
      <View style={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
        <Text style={styles.title}>Jelajahi cerita di setiap sudut Bandung</Text>
        <Text style={styles.lead}>Datangi tempat bersejarah, buka ceritanya di lokasi, dan kumpulkan stempel di paspormu.</Text>
        <Button title="Mulai menjelajah" icon="arrow-right" variant="emas" onPress={() => navigation.navigate('Register')} />
        <Pressable onPress={() => navigation.navigate('Login')} style={{ marginTop: 14 }} hitSlop={8}>
          <Text style={styles.link}>
            Sudah punya akun? <Text style={styles.linkStrong}>Masuk</Text>
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.marunTua },
  brand: { alignItems: 'center' },
  content: { marginTop: 'auto', paddingHorizontal: 22 },
  title: { fontFamily: FONTS.judul, fontSize: 32, lineHeight: 34, color: COLORS.kartu },
  lead: { ...TYPE.teks, color: 'rgba(250,244,232,0.82)', marginTop: 8, marginBottom: 20 },
  link: { ...TYPE.kecil, fontSize: 13, color: 'rgba(250,244,232,0.8)', textAlign: 'center' },
  linkStrong: { fontFamily: FONTS.teksTebal, color: COLORS.emas, textDecorationLine: 'underline' },
});
