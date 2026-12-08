// Peta misi: peta asli + lokasi GPS HP + check-in ke backend (geofence dihitung server)
import { useCallback, useEffect, useRef, useState } from 'react';
import { Linking, Platform, StyleSheet, Text, View } from 'react-native';
import MapView, { Circle, Marker, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { Button, Card, Chip, CircleButton, ErrorView, LoadingView, PaperBackground, ProgressBar, Thumb } from '../components/ui';
import * as Api from '../services/ApiService';
import { useAuth } from '../context/AuthContext';
import { checkInErrorMessage, distanceM, formatDistance } from '../utils/geo';
import { COLORS } from '../theme/colors';
import { FONTS, TYPE } from '../theme/typography';

// Gaya peta bernuansa kertas (berlaku untuk Google Maps di Android)
const MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#efe0c4' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#6b5e52' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#f6ebd6' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#faf4e8' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#f3ddae' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#9fc0b8' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#c9cf9c' }] },
  { featureType: 'poi.business', stylers: [{ visibility: 'off' }] },
];

export default function MissionMapScreen({ route, navigation }) {
  const { missionId } = route.params;
  const { lang } = useAuth();
  const insets = useSafeAreaInsets();
  const mapRef = useRef(null);
  const [mission, setMission] = useState(null);
  const [error, setError] = useState(null);
  const [perm, setPerm] = useState('checking'); // checking | granted | denied
  const [pos, setPos] = useState(null);
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      setMission(await Api.getMission(missionId, lang));
    } catch (e) {
      setError(e.message);
    }
  }, [missionId, lang]);

  useFocusEffect(useCallback(() => { load(); setMessage(null); }, [load]));

  // Minta izin lokasi lalu pantau posisi HP selama layar terbuka
  useEffect(() => {
    let sub;
    (async () => {
      const { granted } = await Location.requestForegroundPermissionsAsync();
      setPerm(granted ? 'granted' : 'denied');
      if (!granted) return;
      sub = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, distanceInterval: 3, timeInterval: 3000 },
        (p) => setPos(p.coords),
      );
    })();
    return () => sub?.remove();
  }, []);

  const steps = mission?.steps || [];
  const active = steps.find((s) => s.status === 'active');
  const target = active?.location;
  const dist = pos && target ? distanceM(pos, target) : null;
  const inside = dist != null && target && dist <= target.radiusM;

  // Arahkan peta agar semua titik (dan posisi HP) terlihat
  const fitAll = useCallback(() => {
    if (!mapRef.current || !steps.length) return;
    const coords = steps.map((s) => ({ latitude: s.location.latitude, longitude: s.location.longitude }));
    if (pos) coords.push({ latitude: pos.latitude, longitude: pos.longitude });
    mapRef.current.fitToCoordinates(coords, {
      edgePadding: { top: insets.top + 90, right: 50, bottom: 320, left: 50 },
      animated: true,
    });
  }, [steps, pos, insets.top]);

  const doCheckIn = async () => {
    if (!active) return;
    setChecking(true);
    setMessage(null);
    try {
      // Ambil posisi terbaru yang akurat tepat saat tombol ditekan
      const fresh = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      setPos(fresh.coords);
      const res = await Api.checkIn({
        missionId,
        locationId: active.location.id,
        lat: fresh.coords.latitude,
        lng: fresh.coords.longitude,
      });
      navigation.navigate('Story', { checkInId: res.checkInId, missionId, locationId: active.location.id });
    } catch (e) {
      setMessage(checkInErrorMessage(e));
    } finally {
      setChecking(false);
    }
  };

  if (error && !mission) return <View style={{ flex: 1 }}><PaperBackground /><ErrorView message={error} onRetry={load} /></View>;
  if (!mission) return <View style={{ flex: 1 }}><PaperBackground /><LoadingView /></View>;

  const first = steps[0]?.location;
  const initialRegion = first
    ? { latitude: first.latitude, longitude: first.longitude, latitudeDelta: 0.012, longitudeDelta: 0.012 }
    : { latitude: -6.9175, longitude: 107.6191, latitudeDelta: 0.05, longitudeDelta: 0.05 };

  return (
    <View style={{ flex: 1, backgroundColor: '#EFE0C4' }}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={initialRegion}
        customMapStyle={MAP_STYLE}
        showsUserLocation={perm === 'granted'}
        showsMyLocationButton={false}
        toolbarEnabled={false}
        onMapReady={fitAll}
      >
        {steps.length > 1 ? (
          <Polyline
            coordinates={steps.map((s) => ({ latitude: s.location.latitude, longitude: s.location.longitude }))}
            strokeColor={COLORS.marun}
            strokeWidth={3}
            lineDashPattern={[2, 8]}
          />
        ) : null}
        {target ? (
          <Circle center={{ latitude: target.latitude, longitude: target.longitude }} radius={target.radiusM}
            strokeColor="rgba(123,30,43,0.7)" fillColor="rgba(123,30,43,0.12)" strokeWidth={2} />
        ) : null}
        {steps.map((s) => (
          <Marker key={s.stepId} coordinate={{ latitude: s.location.latitude, longitude: s.location.longitude }}
            title={`${s.position}. ${s.location.name}`} description={s.location.address} tracksViewChanges={false}>
            <View style={styles.pinWrap}>
              <View style={[styles.pin, s.status === 'active' && styles.pinActive, s.status === 'completed' && styles.pinDone]}>
                {s.status === 'completed'
                  ? <Feather name="check" size={18} color={COLORS.tinta} />
                  : s.status === 'locked'
                    ? <Feather name="lock" size={15} color={COLORS.abu} />
                    : <Text style={styles.pinNum}>{s.position}</Text>}
              </View>
            </View>
          </Marker>
        ))}
      </MapView>

      <View style={[styles.top, { top: insets.top + 8 }]}>
        <CircleButton icon="arrow-left" onPress={() => navigation.goBack()} label="Kembali" />
        <View style={styles.distPill}>
          <Text style={styles.distText}>
            {perm === 'denied' ? 'Izin lokasi belum diberikan'
              : !target ? 'Semua titik selesai'
                : dist == null ? 'Mencari sinyal GPS…'
                  : inside ? 'Kamu sudah di area titik!' : `${formatDistance(dist)} ke titik aktif`}
          </Text>
        </View>
        <CircleButton icon="maximize" onPress={fitAll} label="Lihat semua titik" />
      </View>

      <View style={[styles.sheet, { paddingBottom: insets.bottom + 18 }]}>
        <View style={styles.handle} />
        <View style={styles.sheetHead}>
          <View style={{ flex: 1 }}>
            <Chip label={mission.kind === 'core' ? 'Misi inti' : 'Misi rahasia'} variant="marun" />
            <Text style={[TYPE.judul, { fontSize: 24, marginTop: 4 }]}>{mission.title}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={TYPE.kecil}>Progres</Text>
            <Text style={TYPE.teksTebal}>{mission.completedSteps} / {mission.totalSteps} titik</Text>
          </View>
        </View>
        <View style={{ marginVertical: 10 }}><ProgressBar value={mission.completedSteps} total={mission.totalSteps} /></View>

        {target ? (
          <>
            <Card style={styles.activeCard}>
              <Thumb id={target.id} />
              <View style={{ flex: 1 }}>
                <Text style={[TYPE.label, { color: COLORS.marun }]}>Titik aktif · {active.position}</Text>
                <Text style={TYPE.teksTebal}>{target.name}</Text>
                <Text style={TYPE.kecil}>{dist != null ? `${formatDistance(dist)} · ` : ''}radius {target.radiusM} m</Text>
              </View>
            </Card>
            {message ? (
              <View style={styles.msg}>
                <Feather name="alert-circle" size={15} color={COLORS.eror} />
                <Text style={[TYPE.kecil, { color: COLORS.eror, flex: 1 }]}>{message}</Text>
              </View>
            ) : null}
            {perm === 'denied' ? (
              <Button title="Buka pengaturan lokasi" icon="settings" onPress={() => Linking.openSettings()} style={{ marginTop: 12 }} />
            ) : (
              <Button
                title={inside ? 'Check-in di sini' : 'Coba check-in'}
                icon="map-pin"
                onPress={doCheckIn}
                loading={checking}
                disabled={perm !== 'granted'}
                style={{ marginTop: 12 }}
              />
            )}
            {Platform.OS === 'android' && pos?.mocked ? (
              <Text style={[TYPE.kecil, { marginTop: 6, textAlign: 'center' }]}>Lokasi tiruan terdeteksi (mode uji coba).</Text>
            ) : null}
          </>
        ) : (
          <View style={{ alignItems: 'center', paddingVertical: 8 }}>
            <Text style={[TYPE.teksTebal, { color: COLORS.zaitun }]}>Misi ini sudah tuntas. Stempelnya ada di paspor.</Text>
            <Button title="Buka paspor" variant="emas" onPress={() => navigation.getParent()?.navigate('Paspor')} style={{ marginTop: 12, alignSelf: 'stretch' }} />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { position: 'absolute', left: 18, right: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  distPill: { backgroundColor: COLORS.marunTua, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, borderBottomWidth: 3, borderBottomColor: '#2A080D', maxWidth: '62%' },
  distText: { fontFamily: FONTS.teksTebal, fontSize: 12.5, color: COLORS.kartu, textAlign: 'center' },
  sheet: {
    position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: COLORS.kertas, borderTopLeftRadius: 26, borderTopRightRadius: 26,
    paddingHorizontal: 18, paddingTop: 10, shadowColor: COLORS.marunTua, shadowOpacity: 0.3, shadowRadius: 16, shadowOffset: { width: 0, height: -6 }, elevation: 16,
  },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 9, backgroundColor: COLORS.pasir, marginBottom: 10 },
  sheetHead: { flexDirection: 'row', alignItems: 'flex-end' },
  activeCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8 },
  msg: { flexDirection: 'row', gap: 6, alignItems: 'flex-start', marginTop: 10, backgroundColor: 'rgba(163,48,28,0.08)', padding: 10, borderRadius: 12 },
  pinWrap: { padding: 4 },
  pin: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.kartu, borderWidth: 3, borderColor: COLORS.pasir, alignItems: 'center', justifyContent: 'center' },
  pinActive: { backgroundColor: COLORS.marun, borderColor: COLORS.kartu },
  pinDone: { backgroundColor: COLORS.emas, borderColor: COLORS.kartu },
  pinNum: { fontFamily: FONTS.judul, fontSize: 18, color: COLORS.kartu },
});
