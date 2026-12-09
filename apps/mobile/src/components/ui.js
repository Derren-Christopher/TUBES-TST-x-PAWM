// Komponen dasar LokaCerita (padanan komponen di papan Figma "Komponen LokaCerita")
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { haptic } from './motion';
import { SvgXml } from 'react-native-svg';
import { Feather } from '@expo/vector-icons';
import { COLORS, glass, themed, themedValue } from '../theme/colors';
import { FONTS, TYPE } from '../theme/typography';
import { kawungCornerXml, logoXml, sceneXml } from '../illustrations/art';

// ---------- Tombol: gaya utama | emas | krem | garis ----------
const BTN = themedValue(() => ({
  utama: { bg: COLORS.marun, fg: COLORS.kartu, shadow: COLORS.marunTua },
  emas: { bg: COLORS.emas, fg: COLORS.gelap, shadow: COLORS.emasTua },
  krem: { bg: COLORS.kartu, fg: COLORS.marunTua, shadow: COLORS.pasir },
  garis: { bg: 'transparent', fg: COLORS.kartu, shadow: null },
}));

export function Button({ title, onPress, variant = 'utama', icon, loading, disabled, style, compact, quiet }) {
  const v = BTN[variant];
  const off = disabled || loading;
  const scale = useRef(new Animated.Value(1)).current;
  const to = (x) => Animated.spring(scale, { toValue: x, friction: 6, tension: 220, useNativeDriver: true }).start();
  return (
    <Animated.View style={[{ transform: [{ scale }] }, style?.flex ? { flex: style.flex } : null, style?.alignSelf ? { alignSelf: style.alignSelf } : null]}>
      <Pressable
        onPress={(e) => { if (!quiet) haptic.tap(); onPress?.(e); }}
        onPressIn={() => to(0.97)}
        onPressOut={() => to(1)}
        disabled={off}
        accessibilityRole="button"
        accessibilityState={{ disabled: !!off, busy: !!loading }}
        style={({ pressed }) => [
          styles.btn,
          compact && styles.btnCompact,
          { backgroundColor: v.bg, opacity: off ? 0.55 : 1 },
          variant === 'garis' && styles.btnOutline,
          v.shadow && { borderBottomWidth: pressed ? 1 : 4, borderBottomColor: v.shadow },
          pressed && { transform: [{ translateY: 2 }] },
          style,
          style?.flex ? { flex: undefined } : null,
        ]}
      >
        {loading ? (
          <ActivityIndicator color={v.fg} />
        ) : (
          <>
            <Text style={[styles.btnText, { color: v.fg }, compact && { fontSize: 13 }]}>{title}</Text>
            {icon ? <Feather name={icon} size={18} color={v.fg} /> : null}
          </>
        )}
      </Pressable>
    </Animated.View>
  );
}

// ---------- Input dengan label dan pesan eror ----------
export function Input({ label, error, secure, style, ...props }) {
  const [hidden, setHidden] = useState(!!secure);
  return (
    <View style={[{ marginBottom: 11 }, style]}>
      {label ? <Text style={[TYPE.label, { marginBottom: 5 }]}>{label}</Text> : null}
      <View style={[styles.input, error && styles.inputError]}>
        <TextInput
          style={styles.inputText}
          placeholderTextColor="#9C8E80"
          secureTextEntry={hidden}
          autoCapitalize="none"
          {...props}
        />
        {secure ? (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={10} accessibilityLabel="Tampilkan kata sandi">
            <Feather name={hidden ? 'eye' : 'eye-off'} size={18} color={COLORS.abu} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <View style={styles.errRow}>
          <Feather name="alert-circle" size={13} color={COLORS.eror} />
          <Text style={[TYPE.kecil, { color: COLORS.eror, flex: 1 }]}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
}

// ---------- Chip ----------
const CHIP = themedValue(() => ({
  krem: { bg: COLORS.permukaan, fg: COLORS.aksen, border: COLORS.pasir },
  fakta: { bg: COLORS.fakta, fg: COLORS.faktaTeks },
  emas: { bg: COLORS.emas, fg: COLORS.gelap },
  marun: { bg: COLORS.marun, fg: COLORS.kartu },
  kaca: { bg: glass(0.16), fg: COLORS.kartu, border: glass(0.3) },
}));
export function Chip({ label, variant = 'krem', style }) {
  const c = CHIP[variant];
  return (
    <View style={[styles.chip, { backgroundColor: c.bg, borderColor: c.border || c.bg }, style]}>
      <Text style={[styles.chipText, { color: c.fg }]}>{label}</Text>
    </View>
  );
}

// ---------- Pita (ribbon) ----------
export function Ribbon({ label, variant = 'marun', large }) {
  const gold = variant === 'emas';
  const body = gold ? '#E2AE55' : '#8E2633';
  const tail = gold ? COLORS.emasTua : '#5E1520';
  const h = large ? 36 : 28;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', alignSelf: 'center' }}>
      <SvgXml xml={`<svg viewBox="0 0 14 34"><polygon points="0,6 14,6 14,34 0,34 5.6,20" fill="${tail}"/></svg>`} width={14} height={h + 6} style={{ marginRight: -2 }} />
      <View style={[styles.ribbon, { height: h, backgroundColor: body, borderBottomColor: tail, paddingHorizontal: large ? 22 : 16 }]}>
        <Text style={[TYPE.pita, { color: gold ? COLORS.gelap : COLORS.kartu, fontSize: large ? 15 : 11 }]}>{label}</Text>
      </View>
      <SvgXml xml={`<svg viewBox="0 0 14 34"><polygon points="0,6 14,6 8.4,20 14,34 0,34" fill="${tail}"/></svg>`} width={14} height={h + 6} style={{ marginLeft: -2 }} />
    </View>
  );
}

// ---------- Logo Buku Kota ----------
export function Logo({ size = 58 }) {
  return <SvgXml xml={logoXml} width={size} height={size} />;
}

// ---------- Ilustrasi lokasi ----------
export function Scene({ id, width, height, align, style }) {
  return <SvgXml xml={sceneXml(id, align)} width={width} height={height} style={style} />;
}

export function Thumb({ id, size = 58, radius = 16, round }) {
  return (
    <View style={{ width: size, height: size, borderRadius: round ? size / 2 : radius, overflow: 'hidden' }}>
      <Scene id={id} width={size} height={size} />
    </View>
  );
}

// ---------- Latar kertas dengan motif kawung di sudut ----------
export function PaperBackground({ dark, corners = true }) {
  const color = dark ? COLORS.emas : COLORS.kawung;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: dark ? COLORS.marunTua : COLORS.kertas }]}>
      {corners ? (
        <>
          <SvgXml xml={kawungCornerXml(230, 'tr', color, dark ? 0.22 : 0.16)} width={230} height={230} style={{ position: 'absolute', right: -20, top: -20 }} />
          <SvgXml xml={kawungCornerXml(170, 'bl', color, dark ? 0.16 : 0.11)} width={170} height={170} style={{ position: 'absolute', left: -20, bottom: -20 }} />
        </>
      ) : null}
    </View>
  );
}

// ---------- Tombol bulat ----------
export function CircleButton({ icon, onPress, size = 40, variant = 'krem', label }) {
  const dark = variant === 'kaca';
  return (
    <Pressable
      onPress={(e) => { haptic.tap(); onPress?.(e); }}
      accessibilityLabel={label || icon}
      style={({ pressed }) => [
        styles.circle,
        { width: size, height: size, borderRadius: size / 2 },
        dark
          ? { backgroundColor: glass(0.12), borderColor: glass(0.2) }
          : variant === 'marun'
            ? { backgroundColor: COLORS.marun, borderColor: COLORS.marun, borderBottomWidth: 3, borderBottomColor: COLORS.marunTua }
            : { backgroundColor: COLORS.permukaan, borderColor: COLORS.pasir, borderBottomWidth: 3 },
        pressed && { opacity: 0.8 },
      ]}
    >
      <Feather name={icon} size={20} color={dark || variant === 'marun' ? COLORS.kartu : COLORS.marun} />
    </Pressable>
  );
}

// ---------- Kartu ----------
export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

// ---------- Status memuat / eror ----------
export function LoadingView({ dark }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={dark ? COLORS.emas : COLORS.aksen} />
    </View>
  );
}

export function ErrorView({ message, onRetry, dark }) {
  // Si Loka sedih menggantikan ikon awan (require di sini supaya tidak terjadi impor melingkar)
  const { Mascot } = require('./Mascot');
  return (
    <View style={styles.center}>
      <Mascot mood="sedih" size={96} />
      <Text style={[TYPE.judul, { textAlign: 'center', marginTop: 8, color: dark ? COLORS.kartu : COLORS.judul }]}>Waduh, ada kendala</Text>
      <Text style={[TYPE.teks, { textAlign: 'center', marginTop: 4, marginBottom: 12, color: dark ? COLORS.kartu : COLORS.abu }]}>{message}</Text>
      {onRetry ? <Button title="Coba lagi" icon="refresh-cw" onPress={onRetry} variant={dark ? 'krem' : 'utama'} style={{ alignSelf: 'stretch' }} /> : null}
    </View>
  );
}

export function SectionHead({ title, action, onAction }) {
  return (
    <View style={styles.sectionHead}>
      <Text style={TYPE.judulKecil}>{title}</Text>
      {action ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={[TYPE.label, { color: COLORS.aksen }]}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function ProgressBar({ value, total, dark, height = 5 }) {
  const pct = total > 0 ? Math.min(1, value / total) : 0;
  const w = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(w, { toValue: pct, duration: 700, delay: 150, useNativeDriver: false }).start();
  }, [pct, w]);
  return (
    <View style={{ height, borderRadius: 9, backgroundColor: dark ? glass(0.3) : COLORS.pasir, overflow: 'hidden' }}>
      <Animated.View style={{ width: w.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }), height: '100%', borderRadius: 9, backgroundColor: dark ? COLORS.emas : COLORS.marun }} />
    </View>
  );
}

const styles = themed(() => ({
  btn: { minHeight: 46, borderRadius: 999, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  btnCompact: { minHeight: 36, paddingHorizontal: 14 },
  btnOutline: { borderWidth: 1.5, borderColor: glass(0.6) },
  btnText: { fontFamily: FONTS.teksTebal, fontSize: 14.5 },
  input: { minHeight: 44, borderRadius: 14, backgroundColor: COLORS.permukaan, borderWidth: 1, borderColor: COLORS.pasir, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center' },
  inputError: { borderColor: COLORS.eror, borderWidth: 1.5 },
  inputText: { flex: 1, fontFamily: FONTS.teks, fontSize: 14.5, color: COLORS.tinta, paddingVertical: 10 },
  errRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 5 },
  chip: { alignSelf: 'flex-start', height: 22, paddingHorizontal: 10, borderRadius: 999, borderWidth: 1, justifyContent: 'center' },
  chipText: { fontFamily: FONTS.teksTebal, fontSize: 11 },
  ribbon: { justifyContent: 'center', borderBottomWidth: 3, zIndex: 1 },
  circle: { alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  card: { backgroundColor: COLORS.kartuKaca, borderRadius: 18, borderWidth: 1, borderColor: COLORS.pasir, borderBottomWidth: 3, padding: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14, marginBottom: 8 },
}));
