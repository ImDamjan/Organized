import React, { useState } from "react";
import { View, StyleSheet } from "react-native";
import MapView, { UrlTile } from "react-native-maps";

const MapTest = () => {
  const [region] = useState({
    latitude: 44.7866,
    longitude: 20.4489,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={region}
      >
        
      </MapView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
});

export default MapTest;