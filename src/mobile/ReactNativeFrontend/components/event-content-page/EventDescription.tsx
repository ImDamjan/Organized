import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface EventDescriptionProps {
  description: string;
}

const EventDescription = ({ description }: EventDescriptionProps) => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{description}</Text>
      <Text style={styles.text}>Vidimo se!</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
    paddingHorizontal: 2
  },
  text: {
    fontSize: 14,
    color: "#444",
    lineHeight: 22,
    marginBottom: 12,
    fontFamily: "Rubik-Regular",
  },
  seeYou: {
    fontSize: 14,
    color: "#222",
    fontWeight: "500",
    fontFamily: "Rubik-Medium",
  },
});

export default EventDescription;