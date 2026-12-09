// Pengaturan aplikasi: tema (ikuti sistem / terang / gelap) dan getaran. Disimpan di HP.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { getScheme, setScheme } from '../theme/colors';
import { setHapticEnabled } from '../components/motion';

const KEY_THEME = 'lokacerita.theme';
const KEY_HAPTIC = 'lokacerita.haptic';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const system = useColorScheme();
  const [loaded, setLoaded] = useState(false);
  const [themePref, setThemePrefState] = useState('system'); // system | light | dark
  const [hapticOn, setHapticState] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [t, h] = await Promise.all([SecureStore.getItemAsync(KEY_THEME), SecureStore.getItemAsync(KEY_HAPTIC)]);
        if (t === 'light' || t === 'dark' || t === 'system') setThemePrefState(t);
        if (h === 'off') { setHapticState(false); setHapticEnabled(false); }
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  const setThemePref = useCallback((v) => { setThemePrefState(v); SecureStore.setItemAsync(KEY_THEME, v); }, []);
  const setHaptic = useCallback((on) => {
    setHapticState(on);
    setHapticEnabled(on);
    SecureStore.setItemAsync(KEY_HAPTIC, on ? 'on' : 'off');
  }, []);

  const scheme = themePref === 'system' ? (system === 'dark' ? 'dark' : 'light') : themePref;
  // Palet global diganti sebelum layar digambar ulang
  if (getScheme() !== scheme) setScheme(scheme);

  const value = useMemo(() => ({ scheme, themePref, setThemePref, hapticOn, setHaptic }), [scheme, themePref, setThemePref, hapticOn, setHaptic]);
  if (!loaded) return null;
  return <SettingsContext.Provider value={value}>{children(scheme)}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);
