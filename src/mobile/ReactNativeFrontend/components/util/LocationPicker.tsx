import React from 'react';
import { View, StyleSheet } from 'react-native';
import StaticMapView from './StaticMapView';

type Stand = {
  nazivStanda: string;
  stavke: string[];
};

type LocationPickerProps = {
  initialLocation?: { lat: number; lng: number };
  eventLocation?: { lat: number; lng: number };
  onLocationSelect: (location: { lat: number; lng: number }) => void;
  markerColor?: string;
  tipSadrzaja?: string;  
  stand?: Stand;
  onInteractChange?: (interacting: boolean) => void; // NEW: bubble up
};

const LocationPicker: React.FC<LocationPickerProps> = ({
  initialLocation,
  eventLocation,
  onLocationSelect,
  markerColor = '#B8651B',
  tipSadrzaja,
  stand,
  onInteractChange, // NEW
}) => {
  const [location, setLocation] = React.useState(initialLocation);

  const markers = [];
  if (eventLocation) {
    markers.push({
      lat: eventLocation.lat,
      lng: eventLocation.lng,
      title: 'Glavna lokacija',
      color: '#000000'
    });
  }
  if (location) {
    markers.push({
      lat: location.lat,
      lng: location.lng,
      title: 'Lokacija štanda',
      color: markerColor,
      ...(tipSadrzaja && { tip: tipSadrzaja }),
      ...(stand && { stands: [stand] }),
    });
  }

  const center = location || eventLocation || { lat: 44.7866, lng: 20.4489 };

  return (
    <View style={styles.container}>
      <StaticMapView
        center={center}
        markers={markers}
        zoom={15}
        style={styles.map}
        onPress={(e) => {
          const newLocation = {
            lat: e.nativeEvent.latitude,
            lng: e.nativeEvent.longitude,
          };
          setLocation(newLocation);
          onLocationSelect(newLocation);
        }}
        onInteractChange={onInteractChange} // NEW: prosleđivanje
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 200,
    marginBottom: 10,
  },
  map: {
    flex: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
});

export default LocationPicker;
