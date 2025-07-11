import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";

interface EventMapProps {
  address: string;
  location: string;
  map?: any; 
}

const EventMap: React.FC<EventMapProps> = ({ location, address, map }) => {
  return (
  <View style={styles.container}>
    {map && (
      <View style={styles.mapContainer}>
        <Image source={map} style={styles.map} />
        <Text style={styles.location}>
  {address}, {location}
</Text>
      </View>
    )}
  </View>
);
};

const styles = StyleSheet.create({
  container: {
    padding: 2,
    borderRadius: 10,
    marginVertical: 20,
  },
  mapContainer: {
  position: "relative",
  },
  location: {
  position: "absolute",
  bottom: 8,
  left: 12,
  color: "#333333",
  fontSize: 14,
  fontFamily: "Rubik-Medium",
  borderRadius: 6,
  overflow: "hidden",
},
  map: {
    width: "100%",
    height: 160,
    borderColor: '#333333',
    borderWidth : 0.5,
    borderRadius: 8,
  },
});

export default EventMap;