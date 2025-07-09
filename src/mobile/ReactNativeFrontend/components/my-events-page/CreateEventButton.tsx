import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";

const CreateEventButton = () => {
  return (
    <TouchableOpacity style={styles.button}>
      <Text style={styles.text}>Kreiraj događaj</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    marginTop: 20,
    backgroundColor: "#B8651B",
    paddingVertical: 14,
    alignItems: "center",
    borderRadius: 8,
  },
  text: {
    color: "#fff",
    fontFamily: "Rubik-Medium",
    fontSize: 16,
  },
});

export default CreateEventButton;