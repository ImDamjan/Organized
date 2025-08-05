import React from 'react';
import { WebView } from 'react-native-webview';
import { View, StyleSheet } from 'react-native';

type Marker = {
  lat: number;
  lng: number;
  title?: string;
  color?: string;
};

type StaticMapViewProps = {
  center: { lat: number; lng: number };
  markers?: Marker[];
  zoom?: number;
  style?: any;
};

const StaticMapView: React.FC<StaticMapViewProps> = ({ 
  center, 
  markers = [], 
  zoom = 15,
  style,
}) => {
  const generateHtml = () => {
    const markersHtml = markers.map((marker, index) => `
      const marker${index} = L.marker([${marker.lat}, ${marker.lng}], {
        title: '${marker.title || ''}',
        ${marker.color ? `icon: L.divIcon({html: '<div style="background-color:${marker.color};width:20px;height:20px;border-radius:50%;border:2px solid white"></div>'})` : ''}
      }).addTo(map);
    `).join('');

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
          <style>
            body, html { margin: 0; padding: 0; height: 100%; width: 100%; }
            #map { height: 100%; width: 100%; }
          </style>
        </head>
        <body>
          <div id="map"></div>
          <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
          <script>
            const map = L.map('map').setView([${center.lat}, ${center.lng}], ${zoom});
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
            ${markersHtml}
          </script>
        </body>
      </html>
    `;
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
