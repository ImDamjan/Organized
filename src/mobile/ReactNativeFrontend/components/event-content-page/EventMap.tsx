import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface EventMapProps {
  address: string;
  location: {
    latitude: number;
    longitude: number;
  };
}

const EventMap: React.FC<EventMapProps> = ({ location, address }) => {
  return (
    <View style={styles.container}>
      <View style={styles.mapPlaceholder}>
        <Text style={styles.mapText}>Mapa lokacije</Text>
        <Text style={styles.coordinates}>
          Koordinate: {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
        </Text>
      </View>
      <Text style={styles.address}>{address}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 20,
  },
  mapPlaceholder: {
    width: "100%",
    height: 160,
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 0.5,
    borderColor: "#333333",
    marginBottom: 8,
  },
  mapText: {
    fontSize: 16,
    fontFamily: "Rubik-Medium",
    color: "#333333",
  },
  coordinates: {
    fontSize: 12,
    fontFamily: "Rubik-Light",
    color: "#666666",
    marginTop: 4,
  },
  address: {
    fontSize: 14,
    fontFamily: "Rubik-Medium",
    color: "#333333",
    paddingHorizontal: 4,
  },
});

export default EventMap;