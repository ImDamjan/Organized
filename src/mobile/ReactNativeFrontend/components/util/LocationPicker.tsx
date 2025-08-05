import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { WebView } from 'react-native-webview';
import { Modal } from 'react-native';

type LocationPickerProps = {
  onLocationSelect: (location: { lat: number; lng: number }) => void;
  initialLocation?: { lat: number; lng: number };
};

const LocationPicker: React.FC<LocationPickerProps> = ({ 
  onLocationSelect, 
  initialLocation 
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(initialLocation);

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
        <style>
          body, html { 
            margin: 0; 
            padding: 0; 
            height: 100%; 
            width: 100%; 
            overflow: hidden;
          }
          #map { 
            position: fixed; 
            top: 0; 
            left: 0; 
            height: 100%; 
            width: 100%; 
          }
        </style>
      </head>
      <body>
        <div id="map"></div>
        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
        <script>
          const map = L.map('map', {
            tap: false,
            dragging: true,
            zoomControl: true
          }).setView([${initialLocation?.lat || 44.7866}, ${initialLocation?.lng || 20.4489}], 15);
          
          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap'
          }).addTo(map);
          
          let marker = ${initialLocation ? 
            `L.marker([${initialLocation.lat}, ${initialLocation.lng}]).addTo(map)` : 'null'};
          
          map.on('click', (e) => {
            if (marker) map.removeLayer(marker);
            marker = L.marker(e.latlng).addTo(map);
            window.ReactNativeWebView.postMessage(
              JSON.stringify({lat: e.latlng.lat, lng: e.latlng.lng})
            );
          });
        </script>
      </body>
    </html>
  `;

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.button} 
        onPress={() => setIsVisible(true)}
      >
        <Text style={styles.buttonText}>
          {selectedLocation ? 
            `Odabrano: ${selectedLocation.lat.toFixed(4)}, ${selectedLocation.lng.toFixed(4)}` : 
            'Odaberi lokaciju na mapi'}
        </Text>
      </TouchableOpacity>

      <Modal 
        visible={isVisible} 
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <WebView
              source={{ html }}
              style={styles.webview}
              javaScriptEnabled={true}
              domStorageEnabled={true}
              mixedContentMode="always"
              onMessage={(e) => {
                try {
                  console.log('Received location data:', e.nativeEvent.data);
                  const location = JSON.parse(e.nativeEvent.data);
                  setSelectedLocation(location);
                  onLocationSelect(location);
                  setIsVisible(false);
                } catch (error) {
                  console.log('Error parsing location:', error);
                }
              }}
              onError={(error) => console.log('WebView Error:', error)}
              onLoadEnd={() => console.log('WebView loaded successfully')}
            />
            <TouchableOpacity 
              style={styles.closeButton} 
              onPress={() => setIsVisible(false)}
            >
              <Text style={styles.closeButtonText}>Zatvori</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  button: {
    borderWidth: 1,
    borderColor: '#aaa',
    borderRadius: 6,
    padding: 10,
    backgroundColor: '#f8f8f8',
  },
  buttonText: {
    fontFamily: 'Rubik',
    color: '#333',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    height: '90%',
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  webview: {
    flex: 1,
    marginTop: 10,
  },
  closeButton: {
    padding: 15,
    backgroundColor: '#B8651B',
    alignItems: 'center',
  },
  closeButtonText: {
    color: 'white',
    fontFamily: 'Rubik',
    fontWeight: 'bold',
  },
});

export default LocationPicker;