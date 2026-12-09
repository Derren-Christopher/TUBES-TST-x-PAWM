// Animasi dan getaran (haptic) kecil supaya aplikasi terasa hidup
import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import * as Haptics from 'expo-haptics';
import { COLORS } from '../theme/colors';

// Getaran ringan; bisa dimatikan dari Pengaturan. Dibungkus catch supaya aman di perangkat tanpa motor getar.
let hapticOn = true;
export const setHapticEnabled = (on) => { hapticOn = !!on; };
const run = (fn) => () => { if (hapticOn) fn().catch(() => {}); };
export const haptic = {
  tap: run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  select: run(() => Haptics.selectionAsync()),
  success: run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  warning: run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
  error: run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
};

// Muncul pelan dari bawah. Pakai `delay` untuk efek berurutan.
export function FadeIn({ delay = 0, from = 14, duration = 380, style, children }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [v, delay, duration]);
  return (
    <Animated.View style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}

// Muncul dengan efek "dicap" (untuk stempel)
export function Pop({ delay = 0, style, children, onShown }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.delay(delay),
      Animated.spring(v, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }),
    ]).start(() => onShown?.());
  }, [v, delay, onShown]);
  return (
    <Animated.View
      style={[style, {
        opacity: v.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }),
        transform: [
          { scale: v.interpolate({ inputRange: [0, 1], outputRange: [2.2, 1] }) },
          { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['-18deg', '-6deg'] }) },
        ],
      }]}
    >
      {children}
    </Animated.View>
  );
}

// Berdenyut pelan (untuk penanda "kamu sudah sampai")
export function Pulse({ style, children }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: 700, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [v]);
  return <Animated.View style={[style, { transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] }) }] }]}>{children}</Animated.View>;
}

// Kotak abu-abu berdenyut sebagai pengganti konten saat memuat
export function Skeleton({ width = '100%', height = 16, radius = 10, style }) {
  const v = useRef(new Animated.Value(0.45)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 0.9, duration: 650, useNativeDriver: true }),
      Animated.timing(v, { toValue: 0.45, duration: 650, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [v]);
  return <Animated.View style={[{ width, height, borderRadius: radius, backgroundColor: COLORS.pasir, opacity: v }, style]} />;
}
