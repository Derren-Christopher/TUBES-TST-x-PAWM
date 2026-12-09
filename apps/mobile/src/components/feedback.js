// Toast (pesan singkat melayang) dan banner offline
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import NetInfo from '@react-native-community/netinfo';
import { Feather } from '@expo/vector-icons';
import { COLORS, themed, themedValue } from '../theme/colors';
import { FONTS } from '../theme/typography';

const ToastContext = createContext({ show: () => {} });

const KINDS = themedValue(() => ({
  info: { bg: COLORS.marunTua, icon: 'info', fg: COLORS.kartu },
  success: { bg: COLORS.zaitun, icon: 'check-circle', fg: COLORS.kartu },
  error: { bg: '#A3301C', icon: 'alert-circle', fg: COLORS.kartu },
  gold: { bg: COLORS.emas, icon: 'award', fg: COLORS.gelap },
}));

export function ToastProvider({ children }) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState(null);
  const v = useRef(new Animated.Value(0)).current;
  const timer = useRef(null);

  const show = useCallback((message, kind = 'info', ms = 2800) => {
    clearTimeout(timer.current);
    setToast({ message, kind, id: Date.now() });
    Animated.spring(v, { toValue: 1, friction: 7, useNativeDriver: true }).start();
    timer.current = setTimeout(() => {
      Animated.timing(v, { toValue: 0, duration: 220, useNativeDriver: true }).start(() => setToast(null));
    }, ms);
  }, [v]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const k = KINDS[toast?.kind || 'info'];
  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      {toast ? (
        <Animated.View
          pointerEvents="none"
          style={[styles.toast, { top: insets.top + 8, backgroundColor: k.bg, opacity: v,
            transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [-30, 0] }) }] }]}
        >
          <Feather name={k.icon} size={18} color={k.fg} />
          <Text style={[styles.toastText, { color: k.fg }]}>{toast.message}</Text>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

// Banner kecil di bawah layar saat HP tidak terhubung internet
export function OfflineBanner() {
  const insets = useSafeAreaInsets();
  const [offline, setOffline] = useState(false);
  useEffect(() => NetInfo.addEventListener((s) => setOffline(s.isConnected === false)), []);
  if (!offline) return null;
  return (
    <View style={[styles.offline, { paddingTop: insets.top + 6 }]} pointerEvents="none">
      <Feather name="wifi-off" size={14} color={COLORS.kartu} />
      <Text style={styles.offlineText}>Tidak ada koneksi internet. Beberapa data belum bisa dimuat.</Text>
    </View>
  );
}

const styles = themed(() => ({
  toast: {
    position: 'absolute', left: 16, right: 16, borderRadius: 16, paddingVertical: 12, paddingHorizontal: 14,
    flexDirection: 'row', alignItems: 'center', gap: 10, zIndex: 999, elevation: 12,
    shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 10, shadowOffset: { width: 0, height: 4 },
  },
  toastText: { flex: 1, fontFamily: FONTS.teksTebal, fontSize: 13.5, lineHeight: 18 },
  offline: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: COLORS.gelap, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingBottom: 6, zIndex: 998 },
  offlineText: { fontFamily: FONTS.teksSedang, fontSize: 12, color: COLORS.kartu },
}));
