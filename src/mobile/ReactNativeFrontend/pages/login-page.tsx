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
import PasswordInput from "../components/register-page/PasswordInput";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "../config";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Login">;

function LoginPage() {
  const navigation = useNavigation<NavigationProp>();


  const [form, setForm] = useState({
    email: "",
    lozinka: "",
  });

  const handleChange = (key: string, value: string) => {
    setForm({ ...form, [key]: value });
  };

  const handleSubmit = async () => {
  try {
    const loginDto = {
      email: form.email,
      lozinka: form.lozinka,
    };

    const response = await fetch(`${API_URL}/users/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(loginDto),
    });

    if (!response.ok) {
      const errorData = await response.json();
      alert("Greška pri prijavi: " + (errorData.message || "Nepoznata greška"));
      return;
    }

    const data = await response.json();
    
   
    await AsyncStorage.setItem("token", data.token);
    
    
    await AsyncStorage.setItem("isPosetilac", data.isPosetilac.toString());

    
    navigation.reset({
      index: 0,
      routes: [{ name: "Events" }],
    });
  } catch (error: any) {
    alert("Došlo je do greške: " + error.message);
  }
};
  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
          <Header />
          <Text style={styles.heading}>Dobro došao nazad, prijavi se...</Text>

          <LabeledInput
            label="Email"
            value={form.email}
            onChangeText={(value) => handleChange("email", value)}
          />

          <PasswordInput
            value={form.lozinka}
            onChangeText={(value) => handleChange("lozinka", value)}
          />

          <TouchableOpacity
            onPress={() => navigation.navigate("ForgotPassword")}
          >
            <Text style={styles.forgotText}>Zaboravio si lozinku?</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button} onPress={handleSubmit}>
            <Text style={styles.buttonText}>Prijavi me</Text>
          </TouchableOpacity>

          <Text style={styles.footerText}>
            Nemaš nalog?{" "}
            <Text
              style={styles.link}
              onPress={() => navigation.navigate("Register")}
            >
              Registruj se
            </Text>
          </Text>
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
    fontSize: 30,
    fontFamily: "Rubik-Bold",
    letterSpacing: -1,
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
  },
  buttonText: {
    color: "#fff",
    fontFamily: "Rubik-Medium",
    fontSize: 16,
  },
  footerText: {
    textAlign: "center",
    marginTop: 16,
    fontSize: 14,
    color: "#333",
  },
  link: {
    color: "#B8651B",
    textDecorationLine: "underline",
  },
  scrollContent: {
    flexGrow: 1,
  },
  forgotText: {
    textAlign: "center",
    fontFamily: 'Rubik',
    color: "#333333",
    fontSize: 14,
    marginBottom: 16,
  },
});

export default LoginPage;