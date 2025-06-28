import React from "react";
import { TouchableOpacity, Image, Text, StyleSheet, View } from "react-native";

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
}

 function CustomCheckbox({ label, selected, onPress }: Props) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.container}>
      <Image
        source={
          selected
            ? require("../../assets/images/checkbox-checked.png")
            : require("../../assets/images/checkbox-unchecked.png")
        }
        style={styles.icon}
      />
      <Text style={styles.label}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    marginRight: 20,
  },
  icon: {
    width: 22,
    height: 22,
    marginRight: 10,
    tintColor: "#B8651B",
  },
  label: {
    fontSize: 16,
    fontFamily: "Rubik",
    color: "#333",
  },
});

export default CustomCheckbox;