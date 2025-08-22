import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert, 
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Header from "../components/landing-page/Header";
import LabeledInput from "../components/register-page/LabeledInput";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";

import api from "../api/axios"; 

function ForgotPasswordPage() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [email, setEmail] = useState("");

  const handleResetPassword = async () => {
    const e = email.trim();
    if (!e) {
      Alert.alert("Greška", "Unesite email.");
      return;
    }

    try {
      
      const res = await api.post(
        "/users/forgot-password",
        { email: e },
        { headers: { "Content-Type": "application/json", "X-No-Auth": "1" } }
      );

      Alert.alert(
        "Proveri email",
        (res?.data?.poruka as string) || "Poslat je email za reset lozinke.",
        [{ text: "OK", onPress: () => navigation.navigate("ResetPassword", { email: e }) }]
      );
    } catch (err: any) {
      const data = err?.response?.data;
      const msg =
        (typeof data === "string" && data) ||
        data?.greska ||
        data?.poruka ||
        "Greška pri slanju zahteva.";
      Alert.alert("Greška", msg);
      console.error("[ForgotPassword] error:", err?.message || err);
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
