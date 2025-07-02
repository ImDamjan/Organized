import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from "react-native";
import Header from "../components/landing-page/Header";
import LabeledInput from "../components/register-page/LabeledInput";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";

function ResetPasswordPage() {
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const navigation =
  useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const handleSubmit = async () => {
    try {
      const response = await fetch("http://192.168.0.157:5081/users/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token, newPassword }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert("Uspeh", "Lozinka je uspešno promenjena.");
        navigation.navigate("Login");
      } else {
        Alert.alert("Greška", data.greska || data.poruka);
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Greška", "Došlo je do problema.");
    }
  };

  return (
    <View style={styles.container}>
        <Header></Header>
      <Text style={styles.heading}>Promena lozinke</Text>
      <LabeledInput
        label="Token"
        value={token}
        onChangeText={setToken}
      />
      <LabeledInput
        label="Nova lozinka"
        value={newPassword}
        onChangeText={setNewPassword}
        secureTextEntry
      />
      <TouchableOpacity style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>Promeni lozinku</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: "#fff",
    flex: 1,
    
  },
  heading: {
    fontSize: 24,
    textAlign: "center",
    marginBottom: 20,
    color: "#B8651B",
    fontFamily: "Rubik-Bold",
  },
  button: {
    backgroundColor: "#B8651B",
    paddingVertical: 14,
    borderRadius: 6,
    alignItems: "center",
    marginTop: 24,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Rubik-Medium",
  },
});

export default ResetPasswordPage;