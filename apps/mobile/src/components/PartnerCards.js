// Kartu data dari kelompok lain (lewat integration-service LokaCerita)
import { Image, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Card } from './ui';
import { COLORS, themed } from '../theme/colors';
import { FONTS, TYPE } from '../theme/typography';

const CROWD = {
  GREEN: { label: 'lega', color: '#3E8E41' },
  YELLOW: { label: 'sedang', color: '#C99A2E' },
  RED: { label: 'padat', color: '#C0392B' },
};
const rupiah = (v) => `Rp${Math.round(v).toLocaleString('id-ID')}`;
const meter = (m) => (m < 1000 ? `${m} m` : `${(m / 1000).toFixed(1).replace('.', ',')} km`);

function Header({ icon, title, source, stale }) {
  return (
    <View style={styles.head}>
      <View style={styles.headIcon}><Feather name={icon} size={15} color={COLORS.kartu} /></View>
      <View style={{ flex: 1 }}>
        <Text style={TYPE.teksTebal}>{title}</Text>
        <Text style={TYPE.kecil}>dari {source}{stale ? ' · data terakhir tersimpan' : ''}</Text>
      </View>
    </View>
  );
}

// ---------- TransitKu: halte MJT terdekat + bus yang akan tiba ----------
export function TransitCard({ data }) {
  if (!data) return null;
  const halte = data.halte || [];
  return (
    <Card style={{ marginTop: 18, padding: 14 }}>
      <Header icon="navigation" title="Cara ke sini naik bus" source="TransitKu" stale={data.basi} />
      {halte.length === 0 ? (
        <Text style={[TYPE.teks, { marginTop: 8, color: COLORS.abu }]}>Belum ada halte Metro Jabar Trans dalam radius 1,5 km dari titik ini.</Text>
      ) : halte.map((h, i) => {
        const next = h.kedatangan?.[0];
        const crowd = next && CROWD[next.kepadatan];
        return (
          <View key={h.id} style={[styles.row, i > 0 && styles.divider]}>
            <View style={[styles.badge, { backgroundColor: h.koridor?.warna || COLORS.marun }]}>
              <Text style={styles.badgeText} numberOfLines={1}>{h.koridor?.kode || 'MJT'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={TYPE.teksTebal}>Halte {h.nama}</Text>
              <Text style={TYPE.kecil}>
                Jalan kaki {h.jalanKakiMenit} mnt ({meter(h.jarakM)}) · arah {h.arah}
                {h.koridor?.tarif ? ` · ${rupiah(h.koridor.tarif)}` : ''}
              </Text>
              {next ? (
                <View style={styles.eta}>
                  <Feather name="clock" size={12} color={COLORS.aksen} />
                  <Text style={[TYPE.kecil, { color: COLORS.tinta }]}>
                    Bus berikutnya <Text style={{ fontFamily: FONTS.teksTebal }}>±{next.etaMenit} mnt</Text>
                    {next.plat ? ` · ${next.plat}` : ''}
                  </Text>
                  {crowd ? (
                    <View style={[styles.crowd, { backgroundColor: crowd.color }]}><Text style={styles.crowdText}>{crowd.label}</Text></View>
                  ) : null}
                </View>
              ) : h.kedatangan ? (
                <Text style={[TYPE.kecil, { marginTop: 3 }]}>Belum ada bus terpantau menuju halte ini.</Text>
              ) : null}
            </View>
          </View>
        );
      })}
      {halte.length ? <Text style={[TYPE.kecil, { marginTop: 8, fontSize: 10.5 }]}>{data.catatan}</Text> : null}
    </Card>
  );
}

// ---------- JejakBandung: tempat di sekitar + ulasan ----------
export function TrailsCard({ data }) {
  if (!data || (!data.items?.length && !data.tempatIni)) return null;
  const here = data.tempatIni;
  return (
    <Card style={{ marginTop: 12, padding: 14 }}>
      <Header icon="compass" title="Jelajah di sekitar sini" source="JejakBandung" stale={data.basi} />
      {here ? (
        <View style={styles.here}>
          <Feather name="star" size={14} color={COLORS.emasTua} />
          <Text style={[TYPE.kecil, { color: COLORS.tinta, flex: 1 }]}>
            Tempat ini punya skor <Text style={{ fontFamily: FONTS.teksTebal }}>{here.skor ?? '–'}</Text> dari {here.jumlahUlasan} ulasan di JejakBandung
            {here.biaya ? ` · ${here.biaya}` : ''}{here.jamBuka ? ` · buka ${here.jamBuka}` : ''}
          </Text>
        </View>
      ) : null}
      {(data.items || []).map((t, i) => (
        <View key={t.id} style={[styles.row, i > 0 || here ? styles.divider : null]}>
          {t.foto ? (
            <Image source={{ uri: t.foto }} style={styles.photo} accessibilityLabel={t.nama} />
          ) : (
            <View style={[styles.photo, styles.photoEmpty]}><Feather name={t.jenis === 'Oleh-oleh' ? 'shopping-bag' : 'map-pin'} size={20} color={COLORS.aksen} /></View>
          )}
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={[TYPE.teksTebal, { flexShrink: 1 }]} numberOfLines={1}>{t.nama}</Text>
              {t.hiddenGem ? <View style={[styles.crowd, { backgroundColor: COLORS.zaitun }]}><Text style={styles.crowdText}>hidden gem</Text></View> : null}
            </View>
            <Text style={TYPE.kecil}>
              {t.kategori} · {meter(t.jarakM)}{t.skor != null ? ` · ★ ${t.skor}` : ''}{t.biaya ? ` · ${t.biaya}` : ''}
            </Text>
            {t.ulasanTerbaru?.komentar ? (
              <Text style={[TYPE.kecil, { color: COLORS.tinta, marginTop: 3, fontStyle: 'italic' }]} numberOfLines={2}>
                “{t.ulasanTerbaru.komentar}” — {t.ulasanTerbaru.nama}{t.ulasanTerbaru.terverifikasi ? ' ✓' : ''}
              </Text>
            ) : null}
            {t.foto && t.fotoKredit ? <Text style={[TYPE.kecil, { fontSize: 9.5, marginTop: 2 }]} numberOfLines={1}>Foto: {t.fotoKredit}</Text> : null}
          </View>
        </View>
      ))}
    </Card>
  );
}

const styles = themed(() => ({
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  headIcon: { width: 30, height: 30, borderRadius: 15, backgroundColor: COLORS.marun, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', gap: 10, paddingTop: 10, marginTop: 8 },
  divider: { borderTopWidth: 1, borderTopColor: COLORS.pasir },
  badge: { minWidth: 44, height: 26, borderRadius: 8, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  badgeText: { fontFamily: FONTS.angka, fontSize: 12, color: '#FFFFFF' },
  eta: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4, flexWrap: 'wrap' },
  crowd: { borderRadius: 999, paddingHorizontal: 7, paddingVertical: 1 },
  crowdText: { fontFamily: FONTS.teksTebal, fontSize: 10, color: '#FFFFFF' },
  here: { flexDirection: 'row', gap: 6, alignItems: 'flex-start', marginTop: 8, backgroundColor: COLORS.fakta, borderRadius: 10, padding: 8 },
  photo: { width: 54, height: 54, borderRadius: 12 },
  photoEmpty: { backgroundColor: COLORS.kertas, borderWidth: 1, borderColor: COLORS.pasir, alignItems: 'center', justifyContent: 'center' },
}));
