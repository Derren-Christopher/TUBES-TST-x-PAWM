// Peta berbasis Leaflet + OpenStreetMap di dalam WebView.
// Tidak butuh API key Google, jadi jalan sama di Expo Go (Android & iOS) maupun APK.
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { COLORS, getScheme, themed } from '../theme/colors';

const HTML = `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
  html,body,#map{margin:0;height:100%;background:#EFE0C4}
  .leaflet-tile-pane{filter:sepia(.35) saturate(.85) brightness(1.02)}
  body.dark,body.dark #map{background:#140D0B}
  body.dark .leaflet-tile-pane{filter:invert(1) hue-rotate(180deg) sepia(.35) saturate(.7) brightness(.85) contrast(.9)}
  .pin{width:34px;height:34px;border-radius:17px;display:flex;align-items:center;justify-content:center;
       font:700 16px Georgia,serif;border:3px solid #FAF4E8;box-shadow:0 3px 0 rgba(78,16,25,.45)}
  .active{background:#7B1E2B;color:#FAF4E8}
  .done{background:#E0B25C;color:#2B1D18}
  .locked{background:#FAF4E8;color:#6B5E52;border-color:#E3D3B5}
  .leaflet-control-attribution{font-size:9px;background:rgba(250,244,232,.8)}
</style></head><body><div id="map"></div><script>
  var map = L.map('map', { zoomControl:false, attributionControl:true }).setView([-6.9175,107.6191], 14);
  // Sumber gambar peta tanpa API key: OpenStreetMap. Kalau ditolak, otomatis pindah ke cadangan.
  var SOURCES = [
    { url:'https://tile.openstreetmap.org/{z}/{x}/{y}.png', opt:{ maxZoom:19, attribution:'&copy; OpenStreetMap contributors' } },
    { url:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', opt:{ maxZoom:19, attribution:'Tiles &copy; Esri' } }
  ];
  var srcIdx = 0, errors = 0, tiles = null;
  function useSource(i){
    if (tiles) map.removeLayer(tiles);
    errors = 0;
    tiles = L.tileLayer(SOURCES[i].url, Object.assign({ referrerPolicy:'strict-origin-when-cross-origin' }, SOURCES[i].opt)).addTo(map);
    tiles.on('tileerror', function(){ errors++; if (errors >= 4 && srcIdx < SOURCES.length - 1) { srcIdx++; useSource(srcIdx); } });
  }
  useSource(0);
  var layer = L.layerGroup().addTo(map), userLayer = L.layerGroup().addTo(map), last = null, fitted = false, pad = {top:120,bottom:320};
  function send(m){ window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify(m)); }
  window.update = function(d){
    last = d; pad = d.padding || pad; layer.clearLayers();
    document.body.classList.toggle('dark', !!d.dark);
    var pts = d.steps.map(function(s){ return [s.lat, s.lng]; });
    if (pts.length > 1) L.polyline(pts, {color:'#7B1E2B', weight:3, dashArray:'2 9', lineCap:'round'}).addTo(layer);
    if (d.target) L.circle([d.target.lat, d.target.lng], {radius:d.target.radius, color:'#7B1E2B', weight:2, fillColor:'#7B1E2B', fillOpacity:.12}).addTo(layer);
    d.steps.forEach(function(s){
      var label = s.status === 'completed' ? '&#10003;' : s.status === 'locked' ? '&#128274;' : s.position;
      var icon = L.divIcon({className:'', html:'<div class="pin ' + (s.status==='completed'?'done':s.status==='active'?'active':'locked') + '">' + label + '</div>', iconSize:[34,34], iconAnchor:[17,17]});
      L.marker([s.lat, s.lng], {icon:icon}).addTo(layer).on('click', function(){ send({type:'marker', id:s.id}); });
    });
    userLayer.clearLayers();
    if (d.user) {
      if (d.user.accuracy) L.circle([d.user.lat, d.user.lng], {radius:d.user.accuracy, stroke:false, fillColor:'#2E6FD8', fillOpacity:.15}).addTo(userLayer);
      L.circleMarker([d.user.lat, d.user.lng], {radius:7, color:'#fff', weight:2, fillColor:'#2E6FD8', fillOpacity:1}).addTo(userLayer);
    }
    if (!fitted) { window.fitAll(); fitted = true; }
  };
  window.fitAll = function(){
    if (!last) return;
    var pts = last.steps.map(function(s){ return [s.lat, s.lng]; });
    if (last.user) pts.push([last.user.lat, last.user.lng]);
    if (!pts.length) return;
    if (pts.length === 1) { map.setView(pts[0], 16); return; }
    map.fitBounds(L.latLngBounds(pts), {paddingTopLeft:[40, pad.top], paddingBottomRight:[40, pad.bottom], maxZoom:17});
  };
  send({type:'ready'});
</script></body></html>`;

const LeafletMap = forwardRef(function LeafletMap({ steps, target, user, padding, onMarkerPress, style }, ref) {
  const web = useRef(null);
  const [ready, setReady] = useState(false);

  const push = useCallback(() => {
    if (!ready || !web.current) return;
    const data = {
      steps: steps.map((s) => ({ id: s.location.id, position: s.position, status: s.status, lat: s.location.latitude, lng: s.location.longitude })),
      target: target ? { lat: target.latitude, lng: target.longitude, radius: target.radiusM } : null,
      user: user ? { lat: user.latitude, lng: user.longitude, accuracy: user.accuracy } : null,
      padding,
      dark: getScheme() === 'dark',
    };
    web.current.injectJavaScript(`window.update(${JSON.stringify(data)}); true;`);
  }, [ready, steps, target, user, padding]);

  useEffect(() => { push(); }, [push]);

  useImperativeHandle(ref, () => ({
    fitAll: () => web.current?.injectJavaScript('window.fitAll(); true;'),
  }), []);

  return (
    <View style={[styles.wrap, style]}>
      <WebView
        ref={web}
        originWhitelist={['*']}
        // baseUrl memberi Referer yang sah (diwajibkan aturan pemakaian tile OpenStreetMap)
        source={{ html: HTML, baseUrl: 'https://derren.stei.site/' }}
        style={styles.web}
        javaScriptEnabled
        domStorageEnabled
        setSupportMultipleWindows={false}
        onMessage={(e) => {
          try {
            const m = JSON.parse(e.nativeEvent.data);
            if (m.type === 'ready') setReady(true);
            if (m.type === 'marker') onMarkerPress?.(m.id);
          } catch {
            // abaikan pesan yang bukan JSON
          }
        }}
      />
    </View>
  );
});

export default LeafletMap;

const styles = themed(() => ({
  wrap: { backgroundColor: COLORS.kertasTua },
  web: { flex: 1, backgroundColor: COLORS.kertasTua },
}));
