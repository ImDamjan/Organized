import React from "react";
import { View, Text, StyleSheet } from "react-native";

const EventsPage = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Dobro došao!</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 24,
    color: "#B8651B",
    fontWeight: "bold",
  },
});

export default EventsPage;