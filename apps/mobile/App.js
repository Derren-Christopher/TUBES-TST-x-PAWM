import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { SettingsProvider } from './src/context/SettingsContext';
import { OfflineBanner, ToastProvider } from './src/components/feedback';
import AppNavigator from './src/navigation/AppNavigator';
import { FONT_ASSETS } from './src/theme/typography';

export default function App() {
  const [fontsLoaded] = useFonts(FONT_ASSETS);
  if (!fontsLoaded) return <View style={{ flex: 1, backgroundColor: '#4E1019' }} />;
  return (
    <SafeAreaProvider>
      <SettingsProvider>
        {(scheme) => (
          // key={scheme}: saat tema berganti, semua layar digambar ulang dengan warna baru
          <AuthProvider>
            <ToastProvider key={scheme}>
              <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
              <AppNavigator />
              <OfflineBanner />
            </ToastProvider>
          </AuthProvider>
        )}
      </SettingsProvider>
    </SafeAreaProvider>
  );
}
