import React from "react";
import { TouchableOpacity, Text, StyleSheet, Alert } from "react-native";

interface ParticipateButtonProps {
  eventId: string;
  onParticipate?: (eventId: string) => Promise<void> | void;
}

const ParticipateButton: React.FC<ParticipateButtonProps> = ({ 
  eventId, 
  onParticipate 
}) => {
  const handlePress = async () => {
    try {
      if (onParticipate) {
        await onParticipate(eventId);
      } else {
        // Privremeno rešenje dok ne implementiramo pravu funkcionalnost
        Alert.alert(
          "Uspešna prijava",
          "Prijavili ste se na događaj. Broj prijavljenih će se ažurirati.",
          [{ text: "OK" }]
        );
      }
    } catch (error) {
      Alert.alert("Greška", "Došlo je do greške prilikom prijave.");
      console.error("Participation error:", error);
    }
  };

  return (
    <TouchableOpacity style={styles.button} onPress={handlePress}>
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
    marginBottom: 30,  // Povećao sam margin za bolji izgled
  },
  buttonText: {
    fontSize: 16,
    fontFamily: "Rubik-Bold",
    color: "#fff",
  },
});

export default ParticipateButton;