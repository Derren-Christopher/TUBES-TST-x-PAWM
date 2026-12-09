// Maskot Si Loka + gelembung bicara
import { useEffect, useRef } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { mascotXml } from '../illustrations/mascot';
import { COLORS, themed } from '../theme/colors';
import { TYPE } from '../theme/typography';

export function Mascot({ mood = 'senang', size = 110, bob = true, style }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!bob) return undefined;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [bob, v]);
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [0, -4] });
  return (
    <Animated.View style={[{ width: size, height: size * 1.25, transform: [{ translateY }] }, style]} accessibilityLabel="Si Loka, maskot LokaCerita">
      <SvgXml xml={mascotXml(mood)} width={size} height={size * 1.25} />
    </Animated.View>
  );
}

// Si Loka bicara: maskot kecil + gelembung teks
export function MascotTip({ mood = 'senang', title, text, size = 64, style, children }) {
  return (
    <View style={[styles.row, style]}>
      <Mascot mood={mood} size={size} />
      <View style={styles.bubble}>
        <View style={styles.tail} />
        {title ? <Text style={[TYPE.teksTebal, { color: COLORS.judul }]}>{title}</Text> : null}
        {text ? <Text style={[TYPE.kecil, { color: COLORS.tinta, fontSize: 12.5, lineHeight: 17 }]}>{text}</Text> : null}
        {children}
      </View>
    </View>
  );
}

// Tampilan kosong / error dengan maskot di tengah
export function MascotState({ mood = 'mikir', title, text, children, style }) {
  return (
    <View style={[{ alignItems: 'center', paddingVertical: 18, paddingHorizontal: 18 }, style]}>
      <Mascot mood={mood} size={104} />
      {title ? <Text style={[TYPE.judul, { textAlign: 'center', marginTop: 8 }]}>{title}</Text> : null}
      {text ? <Text style={[TYPE.teks, { textAlign: 'center', color: COLORS.abu, marginTop: 4 }]}>{text}</Text> : null}
      {children}
    </View>
  );
}

const styles = themed(() => ({
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  bubble: {
    flex: 1, backgroundColor: COLORS.permukaan, borderRadius: 16, borderWidth: 1, borderColor: COLORS.pasir,
    borderBottomWidth: 3, paddingHorizontal: 12, paddingVertical: 9, marginBottom: 22,
  },
  tail: {
    position: 'absolute', left: -6, bottom: 14, width: 12, height: 12, backgroundColor: COLORS.permukaan,
    borderLeftWidth: 1, borderBottomWidth: 1, borderColor: COLORS.pasir, transform: [{ rotate: '45deg' }],
  },
}));
