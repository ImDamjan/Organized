import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";

interface ParticipateButtonProps {
  onPress?: () => void;
}

const ParticipateButton: React.FC<ParticipateButtonProps> = ({ onPress }) => {
  return (
    <TouchableOpacity style={styles.button} onPress={onPress}>
      <Text style={styles.buttonText}>Prijavi se</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: "#B8651B",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 10,
    marginHorizontal: 6
  },
  buttonText: {
    fontSize: 16,
    fontFamily: "Rubik-Bold",
    color: "#fff",
  },
});

export default ParticipateButton;