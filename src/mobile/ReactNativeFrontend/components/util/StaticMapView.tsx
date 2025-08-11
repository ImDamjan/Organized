import React from 'react';
import { 
  View, 
  StyleSheet,
  NativeSyntheticEvent,
} from 'react-native';
import WebView from 'react-native-webview';

type Marker = {
  lat: number;
  lng: number;
  title?: string;
  color?: string;
  tip?: string;  
  stands?: {     
    nazivStanda: string;
    stavke: string[];
  }[];
};

type StaticMapViewProps = {
  center: { lat: number; lng: number };
  markers?: Marker[];
  zoom?: number;
  style?: any;
  onPress?: (e: { nativeEvent: { latitude: number; longitude: number } }) => void;
};

const StaticMapView: React.FC<StaticMapViewProps> = ({ 
  center, 
  markers = [], 
  zoom = 15,
  style,
  onPress,
}) => {
  const generateHtml = () => {
    const markersHtml = markers.map((marker, index) => {
      
      if (marker.title === 'Glavna lokacija') {
        return `
          const marker${index} = L.marker([${marker.lat}, ${marker.lng}], {
            title: '${marker.title}',
            icon: L.divIcon({
              html: '<div style="background-color:${marker.color};width:24px;height:24px;border-radius:50%;border:2px solid white;display:flex;justify-content:center;align-items:center;font-weight:bold;color:white">C</div>'
            })
          }).addTo(map);
          marker${index}.bindTooltip("Centar događaja");
        `;
      }
      
      
      let tooltipContent = `<b>${marker.tip || 'Štand'}</b><br>`;
      if (marker.stands) {
        marker.stands.forEach(stand => {
          tooltipContent += `<br><b>${stand.nazivStanda}</b>: `;
          tooltipContent += stand.stavke.join(', ');
        });
      }

      return `
        const marker${index} = L.marker([${marker.lat}, ${marker.lng}], {
          title: '${marker.title || ''}',
          icon: L.divIcon({
            html: '<div style="background-color:${marker.color};width:24px;height:24px;border-radius:50%;border:2px solid white;display:flex;justify-content:center;align-items:center;font-weight:bold;color:white">${marker.tip ? marker.tip.charAt(0) : 'S'}</div>'
          })
        }).addTo(map);
        marker${index}.bindTooltip(\`${tooltipContent}\`, {permanent: false, direction: 'top'});
      `;
    }).join('');

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
          <style>
            body, html { margin: 0; padding: 0; height: 100%; width: 100%; }
            #map { height: 100%; width: 100%; }
            .leaflet-tooltip {
              font-size: 14px;
              background: rgba(255, 255, 255, 0.9);
              border: 1px solid #ccc;
              border-radius: 4px;
              padding: 8px;
            }
          </style>
        </head>
        <body>
          <div id="map"></div>
          <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
          <script>
            const map = L.map('map').setView([${center.lat}, ${center.lng}], ${zoom});
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
            
            ${onPress ? `map.on('click', function(e) {
              window.ReactNativeWebView.postMessage(JSON.stringify({
                latitude: e.latlng.lat,
                longitude: e.latlng.lng
              }));
            });` : ''}
            
            ${markersHtml}
          </script>
        </body>
      </html>
    `;
  };

  const handleMessage = (event: NativeSyntheticEvent<{ data: string }>) => {
  if (onPress) {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      onPress({
        nativeEvent: {
          latitude: data.latitude,
          longitude: data.longitude
        }
      });
    } catch (error) {
      console.error('Error parsing location data:', error);
    }
  }
};

  return (
    <View style={style}>
      <View style={styles.mapContainer}>
        <WebView
          source={{ html: generateHtml() }}
          style={styles.webview}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          scrollEnabled={false}
          zoomable={false}
          onMessage={handleMessage}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  mapContainer: {
    height: '100%',
    width: '100%',
  },
  webview: {
    flex: 1,
  },
});

export default StaticMapView;