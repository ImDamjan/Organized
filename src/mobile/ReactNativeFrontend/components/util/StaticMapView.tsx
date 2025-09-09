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
  onInteractChange?: (interacting: boolean) => void; // NEW: roditelj može da gasi ScrollView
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
    #map { height:100%; width:100%; touch-action:none; }
    .leaflet-tooltip {
      font-size:14px;
      background:rgba(255,255,255,0.9);
      border:1px solid #ccc;
      border-radius:4px;
      padding:8px;
    }
    .leaflet-control-attribution { display:none !important; }
    .lockOverlay {
      position:absolute;
      inset:8px;
      display:flex;
      align-items:center;
      justify-content:center;
      pointer-events:none;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Ubuntu, "Helvetica Neue", Arial, "Noto Sans", sans-serif;
    }
    .badge {
      background:rgba(0,0,0,0.65);
      color:#fff;
      padding:8px 12px;
      border-radius:999px;
      font-size:12px;
      letter-spacing:0.2px;
    }
    .active .badge { display:none; }
    .modeChip {
      position:absolute; bottom:10px; right:10px;
      background:rgba(0,0,0,0.75); color:#fff; padding:6px 10px; border-radius:999px; 
      font-size:12px; display:none;
    }
    .active .modeChip { display:block; }
  </style>
</head>
<body>
  <div id="map"></div>
  <div class="lockOverlay"><div class="badge">Zadrži prst da pomeraš mapu</div></div>
  <div class="modeChip">Režim pomeranja — pusti da izađeš</div>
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

    const map = L.map('map', { 
      zoomControl: true, 
      attributionControl: false, 
      inertia: true,
      inertiaDeceleration: 3000, // glatkije
      tap: false // spreči dvostruki tap/pogrešne tapove
    }).setView([MAP_CENTER.lat, MAP_CENTER.lng], MAP_ZOOM);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {}).addTo(map);

    // --- Kontrola modova: dragging je default OFF, pali se na long-press ---
    let active = false;
    let pressed = false;
    let pressTimer = null;
    let didDrag = false;

    map.dragging.disable();
    map.scrollWheelZoom.disable();
    map.doubleClickZoom.disable();
    map.boxZoom.disable();
    // map.tap je već false gore

    const enterActive = () => {
      if (active) return;
      active = true;
      map.dragging.enable();
      document.body.classList.add('active');
      post('INTERACT', true); // obavesti RN da ugasi parent skrol
    };

    const exitActive = () => {
      if (!active) return;
      active = false;
      map.dragging.disable();
      document.body.classList.remove('active');
      post('INTERACT', false); // dozvoli parent skrol
    };

    const LONG_PRESS_MS = 220;

    const clearPressTimer = () => {
      if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; }
    };

    // Detekcija draga radi sprečavanja lažnog 'click' nakon pomeranja
    map.on('dragstart', () => { didDrag = true; });
    map.on('dragend', () => { setTimeout(()=> didDrag = false, 50); });

    const startPress = () => {
      pressed = true;
      clearPressTimer();
      pressTimer = setTimeout(() => {
        if (pressed) enterActive();
      }, LONG_PRESS_MS);
    };

    const endPress = () => {
      pressed = false;
      clearPressTimer();
      // ako je aktivan mod, izlazak čim korisnik pusti prst
      if (active) {
        // mali delay da se ne iseče inercija neprijatno
        setTimeout(exitActive, 60);
      }
    };

    // Pointer/touch/mouse događaji
    const el = document.getElementById('map');
    el.addEventListener('touchstart', startPress, { passive: true });
    el.addEventListener('mousedown', startPress);
    el.addEventListener('touchend', endPress);
    el.addEventListener('mouseup', endPress);
    el.addEventListener('mouseleave', endPress);

    // Klik za biranje lokacije (samo ako nije bilo draga)
    ${onPress ? `
    map.on('click', function(e){
      if (didDrag) return; // ne tretiraj završetak draga kao klik
      post('CLICK', { latitude: e.latlng.lat, longitude: e.latlng.lng });
    });
    ` : ""}

    // Markeri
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
          scrollEnabled={false}       // mapu pomeramo unutar Leaflet-a, ne WebView skrol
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
