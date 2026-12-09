import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, CircleButton, Input, PaperBackground } from '../components/ui';
import { useToast } from '../components/feedback';
import { haptic } from '../components/motion';
import { useAuth } from '../context/AuthContext';
import { megaL } from '../illustrations/art';
import { COLORS, themed } from '../theme/colors';
import { FONTS, TYPE } from '../theme/typography';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Aturan validasi sama dengan backend (POST /auth/register)
function validate(f) {
  const e = {};
  if (!f.name.trim()) e.name = 'Nama wajib diisi.';
  if (!EMAIL_RE.test(f.email.trim())) e.email = 'Format email belum benar.';
  if (f.password.length < 8) e.password = 'Kata sandi minimal 8 karakter.';
  if (f.passwordConfirm !== f.password) e.passwordConfirm = 'Konfirmasi kata sandi belum sama.';
  return e;
}

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', password: '', passwordConfirm: '' });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState(false);
  const [formError, setFormError] = useState(null);
  const [loading, setLoading] = useState(false);

  const set = (k) => (v) => {
    const next = { ...form, [k]: v };
    setForm(next);
    if (touched) setErrors(validate(next)); // validasi langsung setelah percobaan pertama
  };

  const submit = async () => {
    setTouched(true);
    const e = validate(form);
    setErrors(e);
    setFormError(null);
    if (Object.keys(e).length) return;
    setLoading(true);
    try {
      await register(form);
      haptic.success();
      toast.show('Akun jadi! Selamat menjelajah Bandung.', 'gold');
    } catch (err) {
      haptic.error();
      if (err.fields && Object.keys(err.fields).length) setErrors(err.fields);
      else setFormError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <PaperBackground />
      <SvgXml xml={`<svg viewBox="0 0 150 66">${megaL(0, 0, 150, 0.5)}</svg>`} width={190} height={83} style={{ position: 'absolute', right: -50, top: insets.top + 20 }} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: insets.top + 10, paddingHorizontal: 18, paddingBottom: insets.bottom + 30 }}>
        <CircleButton icon="arrow-left" onPress={() => navigation.goBack()} label="Kembali" />
        <Text style={[TYPE.judulBesar, { marginTop: 24 }]}>Buat akun</Text>
        <Text style={[TYPE.subjudul, { marginTop: 2, marginBottom: 16 }]}>Mulai koleksi stempel perjalananmu.</Text>
        <Input label="Nama" placeholder="Nama lengkap" autoCapitalize="words" value={form.name} onChangeText={set('name')} error={errors.name} />
        <Input label="Email" placeholder="nama@contoh.id" keyboardType="email-address" value={form.email} onChangeText={set('email')} error={errors.email} />
        <Input label="Kata sandi" placeholder="Minimal 8 karakter" secure value={form.password} onChangeText={set('password')} error={errors.password} />
        <Input label="Konfirmasi kata sandi" placeholder="Ulangi kata sandi" secure value={form.passwordConfirm} onChangeText={set('passwordConfirm')} error={errors.passwordConfirm} onSubmitEditing={submit} />
        {formError ? <Text style={[TYPE.kecil, { color: COLORS.eror }]}>{formError}</Text> : null}
        <Button title="Daftar akun" onPress={submit} loading={loading} style={{ marginTop: 12 }} />
        <Pressable onPress={() => navigation.replace('Login')} style={{ marginTop: 12 }} hitSlop={8}>
          <Text style={styles.link}>Sudah punya akun? <Text style={styles.linkStrong}>Masuk</Text></Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = themed(() => ({
  link: { ...TYPE.kecil, fontSize: 13, textAlign: 'center' },
  linkStrong: { fontFamily: FONTS.teksTebal, color: COLORS.aksen, textDecorationLine: 'underline' },
}));
