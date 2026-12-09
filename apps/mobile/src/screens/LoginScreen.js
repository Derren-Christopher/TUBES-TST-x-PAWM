import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Input, Logo, PaperBackground, Scene } from '../components/ui';
import { LinearGradientBox } from '../components/Gradient';
import { useToast } from '../components/feedback';
import { haptic } from '../components/motion';
import { useAuth } from '../context/AuthContext';
import { COLORS, themed } from '../theme/colors';
import { FONTS, TYPE } from '../theme/typography';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const e = {};
    if (!EMAIL_RE.test(email.trim())) e.email = 'Format email belum benar.';
    if (!password) e.password = 'Kata sandi wajib diisi.';
    setErrors(e);
    setFormError(null);
    if (Object.keys(e).length) return;
    setLoading(true);
    try {
      await login(email, password);
      haptic.success();
      toast.show('Selamat datang kembali, penjelajah!', 'gold');
    } catch (err) {
      haptic.error();
      setFormError(err.code === 'INVALID_CREDENTIALS' || err.status === 401 ? 'Email atau kata sandi salah.' : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: COLORS.kertas }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
        <View style={{ height: 236 }}>
          <Scene id="braga" width={width} height={236} />
          <LinearGradientBox from="rgba(78,16,25,0.15)" to="rgba(78,16,25,0.55)" style={StyleSheet.absoluteFill} />
          <View style={[styles.brand, { top: insets.top + 14 }]}>
            <Logo size={34} />
            <Text style={[TYPE.logo, { color: COLORS.kartu }]}>LOKACERITA</Text>
          </View>
        </View>
        <View style={[styles.card, { paddingBottom: insets.bottom + 24 }]}>
          <PaperBackground />
          <Text style={TYPE.judulBesar}>Selamat datang kembali</Text>
          <Text style={[TYPE.subjudul, { marginTop: 2, marginBottom: 18 }]}>Masuk untuk melanjutkan misi dan membuka paspormu.</Text>
          <Input label="Email" placeholder="nama@contoh.id" keyboardType="email-address" autoComplete="email"
            value={email} onChangeText={setEmail} error={errors.email} />
          <Input label="Kata sandi" placeholder="Kata sandi" secure autoComplete="password"
            value={password} onChangeText={setPassword} error={errors.password} onSubmitEditing={submit} />
          {formError ? <Text style={styles.formError}>{formError}</Text> : null}
          <Button title="Masuk" onPress={submit} loading={loading} style={{ marginTop: 14 }} />
          <Pressable onPress={() => navigation.replace('Register')} style={{ marginTop: 14 }} hitSlop={8}>
            <Text style={styles.link}>Belum punya akun? <Text style={styles.linkStrong}>Daftar akun</Text></Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = themed(() => ({
  brand: { position: 'absolute', left: 18, flexDirection: 'row', alignItems: 'center', gap: 8 },
  card: { flex: 1, marginTop: -86, borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: 'hidden', paddingTop: 22, paddingHorizontal: 18 },
  formError: { ...TYPE.kecil, color: COLORS.eror, marginTop: 4 },
  link: { ...TYPE.teks, color: COLORS.abu, textAlign: 'center' },
  linkStrong: { fontFamily: FONTS.teksTebal, color: COLORS.aksen, textDecorationLine: 'underline' },
}));
