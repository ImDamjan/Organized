import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Header from "../components/landing-page/Header";
import LabeledInput from "../components/register-page/LabeledInput";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";

function ForgotPasswordPage() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [email, setEmail] = useState("");

  const handleResetPassword = async () => {
  try {
    const response = await fetch("http://192.168.0.157:5081/users/forgot-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();

    if (response.ok) {
      alert("Poslat je email za reset lozinke.");
      // Ovde možeš da navigiraš na stranicu gde se unosi token i nova lozinka
      navigation.navigate("ResetPassword", { email });
    } else {
      alert(data.greska || data.poruka || "Greška pri slanju zahteva.");
    }
  } catch (error) {
    alert("Greška pri konekciji sa serverom.");
    console.error(error);
  }
};

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
          <Header />
          <Text style={styles.heading}>Zaboravljena lozinka</Text>

          <LabeledInput
            label="Email"
            value={email}
            onChangeText={(value) => setEmail(value)}
          />

          <TouchableOpacity style={styles.button} onPress={handleResetPassword}>
            <Text style={styles.buttonText}>Pošalji link za reset</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate("Login")}>
            <Text style={styles.backText}>
              Znaš lozinku? <Text style={styles.link}>Prijavi se</Text>
            </Text>
          </TouchableOpacity>
        </SafeAreaView>
      </SafeAreaProvider>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    backgroundColor: "#fff",
    flex: 1,
  },
  heading: {
    textAlign: "center",
    fontSize: 26,
    letterSpacing: -1,
    fontFamily: "Rubik-Bold",
    marginTop: 20,
    marginBottom: 30,
    color: "#B8651B",
  },
  button: {
    backgroundColor: "#B8651B",
    paddingVertical: 14,
    borderRadius: 6,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 14,
  },
  buttonText: {
    color: "#fff",
    fontFamily: "Rubik-Medium",
    fontSize: 16,
  },
  backText: {
    color: "#333",
    textAlign: "center",
    fontSize: 14,
  },
  link: {
    color: "#B8651B",
    textDecorationLine: "underline",
    fontWeight: "500",
  },
  scrollContent: {
    flexGrow: 1,
  },
});

export default ForgotPasswordPage;
