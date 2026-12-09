import { NavigationContainer, DefaultTheme, getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS, themed } from '../theme/colors';
import { FONTS } from '../theme/typography';
import { LoadingView } from '../components/ui';
import { haptic } from '../components/motion';

import WelcomeScreen from '../screens/WelcomeScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import MissionMapScreen from '../screens/MissionMapScreen';
import StoryScreen from '../screens/StoryScreen';
import QuizScreen from '../screens/QuizScreen';
import QuizResultScreen from '../screens/QuizResultScreen';
import PassportScreen from '../screens/PassportScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SettingsScreen from '../screens/SettingsScreen';
import InfoScreen from '../screens/InfoScreen';

const AuthStack = createNativeStackNavigator();
const MisiStack = createNativeStackNavigator();
const ProfilStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Dibaca saat render supaya ikut tema terang/gelap
const navTheme = () => ({ ...DefaultTheme, dark: COLORS.kertas !== '#F2E7D3', colors: { ...DefaultTheme.colors, background: COLORS.kertas, card: COLORS.kertas, primary: COLORS.marun } });
const noHeader = () => ({ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: COLORS.kertas } });

// Posisi layar disimpan supaya tidak balik ke awal saat tema diganti
let savedNav;
let savedFor;

// Layar di dalam tab Misi yang tidak menampilkan tab bar
const FULLSCREEN = ['MissionMap', 'Story', 'Quiz', 'QuizResult', 'Settings', 'Info'];

function MisiNavigator() {
  return (
    <MisiStack.Navigator screenOptions={noHeader()}>
      <MisiStack.Screen name="Home" component={HomeScreen} />
      <MisiStack.Screen name="MissionMap" component={MissionMapScreen} />
      <MisiStack.Screen name="Story" component={StoryScreen} options={{ animation: 'fade_from_bottom' }} />
      <MisiStack.Screen name="Quiz" component={QuizScreen} options={{ gestureEnabled: false }} />
      <MisiStack.Screen name="QuizResult" component={QuizResultScreen} options={{ gestureEnabled: false, animation: 'fade' }} />
    </MisiStack.Navigator>
  );
}

function ProfilNavigator() {
  return (
    <ProfilStack.Navigator screenOptions={noHeader()}>
      <ProfilStack.Screen name="ProfilHome" component={ProfileScreen} />
      <ProfilStack.Screen name="Settings" component={SettingsScreen} />
      <ProfilStack.Screen name="Info" component={InfoScreen} />
    </ProfilStack.Navigator>
  );
}

const TABS = {
  Misi: { icon: 'map', label: 'Misi' },
  Paspor: { icon: 'book-open', label: 'Paspor' },
  Profil: { icon: 'user', label: 'Profil' },
};

// Tab bar mengambang berbentuk pil (sesuai desain)
function PillTabBar({ state, navigation }) {
  const insets = useSafeAreaInsets();
  const current = state.routes[state.index];
  const nested = getFocusedRouteNameFromRoute(current);
  if (FULLSCREEN.includes(nested)) return null;
  return (
    <View style={[styles.tabWrap, { bottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.tabBar}>
        {state.routes.map((route, i) => {
          const focused = state.index === i;
          const t = TABS[route.name];
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              onPress={() => {
                const e = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!focused && !e.defaultPrevented) { haptic.select(); navigation.navigate(route.name); }
              }}
              style={[styles.tabItem, focused && styles.tabItemOn]}
            >
              <Feather name={t.icon} size={20} color={focused ? COLORS.emas : '#C9BBB0'} />
              {focused ? <Text style={styles.tabLabel}>{t.label}</Text> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false, animation: 'shift' }} tabBar={(props) => <PillTabBar {...props} />}>
      <Tab.Screen name="Misi" component={MisiNavigator} />
      <Tab.Screen name="Paspor" component={PassportScreen} />
      <Tab.Screen name="Profil" component={ProfilNavigator} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { ready, token } = useAuth();
  if (!ready) return <LoadingView />;
  return (
    <NavigationContainer
      theme={navTheme()}
      initialState={savedFor === !!token ? savedNav : undefined}
      onStateChange={(st) => { savedNav = st; savedFor = !!token; }}
    >
      {token ? (
        <MainTabs />
      ) : (
        <AuthStack.Navigator screenOptions={{ ...noHeader(), animation: 'fade' }}>
          <AuthStack.Screen name="Welcome" component={WelcomeScreen} />
          <AuthStack.Screen name="Login" component={LoginScreen} />
          <AuthStack.Screen name="Register" component={RegisterScreen} />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  );
}

const styles = themed(() => ({
  tabWrap: { position: 'absolute', left: 14, right: 14 },
  tabBar: {
    height: 60, borderRadius: 30, backgroundColor: COLORS.marunTua, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', paddingHorizontal: 12,
    shadowColor: COLORS.marunTua, shadowOpacity: 0.5, shadowRadius: 12, shadowOffset: { width: 0, height: 8 }, elevation: 10,
  },
  tabItem: { height: 42, minWidth: 52, borderRadius: 999, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 14 },
  tabItemOn: { backgroundColor: COLORS.marun, minWidth: 100 },
  tabLabel: { fontFamily: FONTS.teksTebal, fontSize: 12.5, color: COLORS.emas },
}));
