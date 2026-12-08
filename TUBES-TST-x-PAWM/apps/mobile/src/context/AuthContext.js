import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import * as Api from '../services/ApiService';

const KEY_TOKEN = 'lokacerita.token';
const KEY_USER = 'lokacerita.user';
const KEY_LANG = 'lokacerita.lang';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [lang, setLangState] = useState('id');

  const clear = useCallback(async () => {
    Api.setAuthToken(null);
    setToken(null);
    setUser(null);
    await SecureStore.deleteItemAsync(KEY_TOKEN);
    await SecureStore.deleteItemAsync(KEY_USER);
  }, []);

  // Saat aplikasi dibuka: pulihkan sesi dari penyimpanan aman
  useEffect(() => {
    (async () => {
      try {
        const [t, u, l] = await Promise.all([
          SecureStore.getItemAsync(KEY_TOKEN),
          SecureStore.getItemAsync(KEY_USER),
          SecureStore.getItemAsync(KEY_LANG),
        ]);
        if (t) {
          Api.setAuthToken(t);
          setToken(t);
          setUser(u ? JSON.parse(u) : null);
        }
        if (l === 'en' || l === 'id') setLangState(l);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  // Token kedaluwarsa atau tidak valid: keluar otomatis
  useEffect(() => {
    Api.setUnauthorizedHandler(() => { clear(); });
    return () => Api.setUnauthorizedHandler(null);
  }, [clear]);

  const saveSession = useCallback(async (data) => {
    Api.setAuthToken(data.token);
    setToken(data.token);
    setUser(data.user);
    await SecureStore.setItemAsync(KEY_TOKEN, data.token);
    await SecureStore.setItemAsync(KEY_USER, JSON.stringify(data.user));
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await Api.login(email.trim().toLowerCase(), password);
    await saveSession(data);
  }, [saveSession]);

  // Backend: register lalu login supaya langsung masuk
  const register = useCallback(async (form) => {
    await Api.register({ ...form, email: form.email.trim().toLowerCase() });
    const data = await Api.login(form.email.trim().toLowerCase(), form.password);
    await saveSession(data);
  }, [saveSession]);

  const setLang = useCallback(async (l) => {
    setLangState(l);
    await SecureStore.setItemAsync(KEY_LANG, l);
  }, []);

  const value = useMemo(
    () => ({ ready, token, user, lang, login, register, logout: clear, setLang }),
    [ready, token, user, lang, login, register, clear, setLang],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return ctx;
}
