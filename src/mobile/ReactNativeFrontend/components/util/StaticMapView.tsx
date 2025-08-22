import React from "react";
import { View, StyleSheet } from "react-native";
import WebView from "react-native-webview";

type Marker = {
  lat: number;
  lng: number;
  title?: string;
  color?: string;
  tip?: string;
  stands?: { nazivStanda: string; stavke: string[] }[];
};

type StaticMapViewProps = {
  center: { lat: number; lng: number };
  markers?: Marker[];
  zoom?: number;
  style?: any;
  onPress?: (e: { nativeEvent: { latitude: number; longitude: number } }) => void;
  onInteractChange?: (interacting: boolean) => void;
};

const buildMarkersForHtml = (markers: Marker[]) => {
  return markers.map((m) => {
    const isCenter = m.title === "Glavna lokacija";
    let tooltip = `<b>${m.tip || "Štand"}</b><br>`;
    if (m.stands && m.stands.length) {
      for (const s of m.stands) {
        tooltip += `<br><b>${s.nazivStanda}</b>: ${(s.stavke || []).join(", ")}`;
      }
    }
    return {
      lat: m.lat,
      lng: m.lng,
      isCenter,
      color: m.color || "#B8651B",
      initial: m.tip ? m.tip.charAt(0) : "S",
      title: m.title || "",
      tooltip,
    };
  });
};

const StaticMapView: React.FC<StaticMapViewProps> = ({
  center,
  markers = [],
  zoom = 15,
  style,
  onPress,
  onInteractChange,
}) => {
  const markersPayload = buildMarkersForHtml(markers);

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    html, body { margin:0; padding:0; height:100%; width:100%; }
    #map { height:100%; width:100%; }
    .leaflet-tooltip {
      font-size:14px;
      background:rgba(255,255,255,0.9);
      border:1px solid #ccc;
      border-radius:4px;
      padding:8px;
    }
    /* Fallback sakrivanje attribution-a ako se nekako pojavi */
    .leaflet-control-attribution { display:none !important; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    const post = (type, value) => {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type, value }));
      }
    };

    const MAP_CENTER = { lat: ${center.lat}, lng: ${center.lng} };
    const MAP_ZOOM = ${zoom};
    const MARKERS = ${JSON.stringify(markersPayload)};

    // attributionControl: false uklanja watermark/attribution
    const map = L.map('map', { zoomControl: true, attributionControl: false })
      .setView([MAP_CENTER.lat, MAP_CENTER.lng], MAP_ZOOM);

    // Bez 'attribution' opcije – ništa se ne prikazuje u uglu
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {}).addTo(map);

    // Interakcije za gašenje/paljenje parent ScrollView-a
    ['mousedown','touchstart','dragstart','zoomstart'].forEach(evt => map.on(evt, () => post('INTERACT', true)));
    ['mouseup','touchend','dragend','zoomend'].forEach(evt => map.on(evt, () => post('INTERACT', false)));

    ${onPress ? `map.on('click', function(e){ post('CLICK', { latitude: e.latlng.lat, longitude: e.latlng.lng }); });` : ""}

    for (var i = 0; i < MARKERS.length; i++) {
      var m = MARKERS[i];
      var html = '<div style="background-color:' + m.color + ';width:24px;height:24px;border-radius:50%;border:2px solid white;display:flex;justify-content:center;align-items:center;font-weight:bold;color:white">' + (m.isCenter ? 'C' : m.initial) + '</div>';
      var marker = L.marker([m.lat, m.lng], {
        title: m.title,
        icon: L.divIcon({ html: html })
      }).addTo(map);
      if (m.isCenter) {
        marker.bindTooltip('Centar događaja');
      } else {
        marker.bindTooltip(m.tooltip, { permanent: false, direction: 'top' });
      }
    }
  </script>
</body>
</html>`;

  const handleMessage = (event: any) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      if (msg.type === "INTERACT" && typeof onInteractChange === "function") {
        onInteractChange(!!msg.value);
      }
      if (msg.type === "CLICK" && onPress) {
        onPress({ nativeEvent: { latitude: msg.value.latitude, longitude: msg.value.longitude } });
      }
    } catch (err) {
      console.error("WebView postMessage parse error:", err);
    }
  };

  return (
    <View style={style}>
      <View style={styles.mapContainer}>
        <WebView
          originWhitelist={["*"]}
          source={{ html }}
          style={styles.webview}
          javaScriptEnabled
          domStorageEnabled
          scrollEnabled={false}
          onMessage={handleMessage}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  mapContainer: { height: "100%", width: "100%" },
  webview: { flex: 1 },
});

export default StaticMapView;
