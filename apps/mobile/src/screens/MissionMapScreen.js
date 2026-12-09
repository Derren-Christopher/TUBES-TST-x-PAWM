// Peta misi: peta OpenStreetMap (Leaflet) + lokasi GPS HP + check-in ke backend (geofence dihitung server)
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Linking, PanResponder, Platform, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import * as Location from 'expo-location';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { Button, Card, Chip, CircleButton, ErrorView, PaperBackground, ProgressBar, Thumb } from '../components/ui';
import LeafletMap from '../components/LeafletMap';
import { Pulse, Skeleton, haptic } from '../components/motion';
import { useToast } from '../components/feedback';
import { TrailsCard, TransitCard } from '../components/PartnerCards';
import * as Api from '../services/ApiService';
import { useAuth } from '../context/AuthContext';
import { checkInErrorMessage, distanceM, formatDistance } from '../utils/geo';
import { COLORS, themed } from '../theme/colors';
import { FONTS, TYPE } from '../theme/typography';

export default function MissionMapScreen({ route, navigation }) {
  const { missionId } = route.params;
  const { lang } = useAuth();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const { height: screenH } = useWindowDimensions();
  const mapRef = useRef(null);
  const [mission, setMission] = useState(null);
  const [error, setError] = useState(null);
  const [perm, setPerm] = useState('checking'); // checking | granted | denied
  const [pos, setPos] = useState(null);
  const [mocked, setMocked] = useState(false);
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState(null);
  const wasInside = useRef(false);

  // ---------- panel bawah yang bisa ditarik ----------
  const [sheetH, setSheetH] = useState(0);
  const [peekH, setPeekH] = useState(0);
  const drag = useRef(new Animated.Value(0)).current;
  const collapsed = useRef(false);
  const maxDown = Math.max(0, sheetH - peekH);
  const snap = useCallback((down) => {
    collapsed.current = down;
    Animated.spring(drag, { toValue: down ? maxDown : 0, friction: 9, tension: 80, useNativeDriver: true }).start();
  }, [drag, maxDown]);
  const pan = useRef(null);
  pan.current = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 6,
    onPanResponderMove: (_, g) => {
      const base = collapsed.current ? maxDown : 0;
      drag.setValue(Math.min(maxDown, Math.max(0, base + g.dy)));
    },
    onPanResponderRelease: (_, g) => {
      const base = collapsed.current ? maxDown : 0;
      const y = base + g.dy;
      snap(g.vy > 0.4 || (g.vy > -0.4 && y > maxDown / 2));
      haptic.select();
    },
  });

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
        (p) => { setPos(p.coords); setMocked(!!p.mocked); },
      );
    })();
    return () => sub?.remove();
  }, []);

  const steps = mission?.steps || [];
  const active = steps.find((s) => s.status === 'active');
  const target = active?.location;
  const dist = pos && target ? distanceM(pos, target) : null;
  const inside = dist != null && target && dist <= target.radiusM;

  // Cara ke sini (TransitKu) + tempat di sekitar (JejakBandung) untuk titik aktif, sebelum check-in.
  // Boleh gagal: kalau integration-service/mitra mati, kartunya saja yang tidak muncul.
  const [transit, setTransit] = useState(null);
  const [trails, setTrails] = useState(null);
  const targetId = target?.id;
  useEffect(() => {
    setTransit(null);
    setTrails(null);
    if (!targetId) return undefined;
    let alive = true;
    Api.getTransitToLocation(targetId).then((d) => alive && setTransit(d));
    Api.getRelatedTrails(targetId).then((d) => alive && setTrails(d));
    return () => { alive = false; };
  }, [targetId]);

  // Beri tahu saat pertama kali masuk area titik
  useEffect(() => {
    if (inside && !wasInside.current) {
      haptic.success();
      toast.show(`Kamu sudah sampai di ${target.name}! Tekan Check-in untuk membuka ceritanya.`, 'success', 4000);
      if (collapsed.current) snap(false);
    }
    wasInside.current = !!inside;
  }, [inside, target, toast, snap]);

  // Arahkan peta agar semua titik (dan posisi HP) terlihat
  const fitAll = useCallback(() => mapRef.current?.fitAll(), []);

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
      haptic.success();
      navigation.navigate('Story', { checkInId: res.checkInId, missionId, locationId: active.location.id });
    } catch (e) {
      haptic.error();
      setMessage(checkInErrorMessage(e));
    } finally {
      setChecking(false);
    }
  };

  if (error && !mission) return <View style={{ flex: 1 }}><PaperBackground /><ErrorView message={error} onRetry={load} /></View>;
  if (!mission) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.kertasTua }}>
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 18, gap: 10 }]}>
          <Skeleton width={70} height={20} radius={999} />
          <Skeleton width="60%" height={24} />
          <Skeleton height={46} radius={999} />
          <Skeleton height={74} radius={18} />
        </View>
      </View>
    );
  }

  const button = perm === 'denied' ? (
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
  );

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.kertasTua }}>
      <LeafletMap
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        steps={steps}
        target={target}
        user={perm === 'granted' ? pos : null}
        padding={{ top: insets.top + 90, bottom: 330 }}
      />

      <View style={[styles.top, { top: insets.top + 8 }]}>
        <CircleButton icon="arrow-left" onPress={() => navigation.goBack()} label="Kembali" />
        <View style={[styles.distPill, inside && { backgroundColor: COLORS.zaitun, borderBottomColor: '#3A4320' }]}>
          <Text style={styles.distText}>
            {perm === 'denied' ? 'Izin lokasi belum diberikan'
              : !target ? 'Semua titik selesai'
                : dist == null ? 'Mencari sinyal GPS…'
                  : inside ? 'Kamu sudah di area titik!' : `${formatDistance(dist)} ke titik aktif`}
          </Text>
        </View>
        <CircleButton icon="maximize" onPress={fitAll} label="Lihat semua titik" />
      </View>

      <Animated.View
        onLayout={(e) => setSheetH(e.nativeEvent.layout.height)}
        style={[styles.sheet, { paddingBottom: insets.bottom + 18, transform: [{ translateY: drag }] }]}
      >
        <View {...pan.current.panHandlers} style={{ paddingTop: 10 }}>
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
        </View>

        {target ? (
          <>
            {inside ? <Pulse>{button}</Pulse> : button}
            {message ? (
              <View style={styles.msg}>
                <Feather name="alert-circle" size={15} color={COLORS.eror} />
                <Text style={[TYPE.kecil, { color: COLORS.eror, flex: 1 }]}>{message}</Text>
              </View>
            ) : null}
            {/* Batas bagian yang tetap terlihat saat panel diturunkan */}
            <View onLayout={(e) => setPeekH(e.nativeEvent.layout.y + insets.bottom + 18)} />
            <ScrollView style={{ maxHeight: screenH * 0.42 }} nestedScrollEnabled showsVerticalScrollIndicator={false}>
              <View style={{ marginVertical: 12 }}><ProgressBar value={mission.completedSteps} total={mission.totalSteps} /></View>
              <Card style={styles.activeCard}>
                <Thumb id={target.id} />
                <View style={{ flex: 1 }}>
                  <Text style={[TYPE.label, { color: COLORS.aksen }]}>Titik aktif · {active.position}</Text>
                  <Text style={TYPE.teksTebal}>{target.name}</Text>
                  <Text style={TYPE.kecil}>{dist != null ? `${formatDistance(dist)} · ` : ''}radius {target.radiusM} m</Text>
                </View>
              </Card>
              {Platform.OS === 'android' && mocked ? (
                <Text style={[TYPE.kecil, { marginTop: 6, textAlign: 'center' }]}>Lokasi tiruan terdeteksi (mode uji coba).</Text>
              ) : null}
              {/* Integrasi kelompok lain: dipakai untuk menuju titik, jadi tampil sebelum check-in */}
              <TransitCard data={transit} />
              <TrailsCard data={trails} />
            </ScrollView>
          </>
        ) : (
          <View style={{ alignItems: 'center', paddingVertical: 8 }}>
            <Text style={[TYPE.teksTebal, { color: COLORS.zaitun }]}>Misi ini sudah tuntas. Stempelnya ada di paspor.</Text>
            <Button title="Buka paspor" variant="emas" onPress={() => navigation.getParent()?.navigate('Paspor')} style={{ marginTop: 12, alignSelf: 'stretch' }} />
            <View onLayout={(e) => setPeekH(e.nativeEvent.layout.y + insets.bottom + 18)} />
          </View>
        )}
      </Animated.View>
    </View>
  );
}

const styles = themed(() => ({
  top: { position: 'absolute', left: 18, right: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  distPill: { backgroundColor: COLORS.marunTua, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, borderBottomWidth: 3, borderBottomColor: '#2A080D', maxWidth: '62%' },
  distText: { fontFamily: FONTS.teksTebal, fontSize: 12.5, color: COLORS.kartu, textAlign: 'center' },
  sheet: {
    position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: COLORS.kertas, borderTopLeftRadius: 26, borderTopRightRadius: 26,
    paddingHorizontal: 18, shadowColor: COLORS.marunTua, shadowOpacity: 0.3, shadowRadius: 16, shadowOffset: { width: 0, height: -6 }, elevation: 16,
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
}));
