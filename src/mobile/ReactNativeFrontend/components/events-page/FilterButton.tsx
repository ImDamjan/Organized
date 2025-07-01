import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";

const FilterButton = ({ onPress }: { onPress: () => void }) => {
  return (
    <TouchableOpacity onPress={onPress} style={styles.button}>
      <Text style={styles.text}>Podesi filtere pretrage</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderColor: "#000",
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 10,
    marginBottom: 40,
    alignItems: "center",
  },
  text: {
    color: "#000",
    fontWeight: "500",
  },
});

export default FilterButton;