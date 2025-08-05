import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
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
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    email: "",
    lozinka: "",
  });

  const handleChange = (key: string, value: string) => {
    setForm({ ...form, [key]: value });
  };

  const handleSubmit = async () => {
    if (!form.email || !form.lozinka) {
      Alert.alert("Greška", "Molimo unesite email i lozinku");
      return;
    }

    setLoading(true);
    
    try {
      const loginDto = {
        Email: form.email,
        Lozinka: form.lozinka,
      };

      const response = await fetch(`${API_URL}/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginDto),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Pogrešan email ili lozinka");
      }

      // Sačuvaj token i korisničke podatke
      await Promise.all([
        AsyncStorage.setItem("token", data.token),
        AsyncStorage.setItem("isPosetilac", data.isPosetilac.toString()),
        AsyncStorage.setItem("email", form.email),
      ]);

      // Resetuj navigacioni stek i prebaci na glavni ekran
      navigation.reset({
        index: 0,
        routes: [{ name: "Events" }],
      });

    } catch (error: any) {
      Alert.alert(
        "Greška pri prijavi", 
        error.message || "Došlo je do greške prilikom prijave"
      );
      console.error("Login error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView 
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
    >
      <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
          <Header />
          <Text style={styles.heading}>Dobro došao nazad, prijavi se...</Text>

          <LabeledInput
            label="Email"
            value={form.email}
            onChangeText={(value) => handleChange("email", value)}
            keyboardType="email-address"
         
          />

          <PasswordInput
            label="Lozinka"
            value={form.lozinka}
            onChangeText={(value) => handleChange("lozinka", value)}
        
          />

          <TouchableOpacity
            onPress={() => navigation.navigate("ForgotPassword")}
            style={styles.forgotButton}
          >
            <Text style={styles.forgotText}>Zaboravio si lozinku?</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.button, loading && styles.buttonDisabled]} 
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Prijavi me</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Nemaš nalog?{" "}
              <Text
                style={styles.link}
                onPress={() => navigation.navigate("Register")}
              >
                Registruj se
              </Text>
            </Text>
          </View>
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
    paddingBottom: 30,
  },
  scrollContent: {
    flexGrow: 1,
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
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#fff",
    fontFamily: "Rubik-Medium",
    fontSize: 16,
  },
  footer: {
    marginTop: 24,
    alignItems: "center",
  },
  footerText: {
    fontSize: 14,
    color: "#555",
    fontFamily: "Rubik-Regular",
  },
  link: {
    color: "#B8651B",
    textDecorationLine: "underline",
    fontFamily: "Rubik-Medium",
  },
  forgotButton: {
    alignSelf: "center",
    marginBottom: 10,
  },
  forgotText: {
    textAlign: "center",
    fontFamily: "Rubik-Regular",
    color: "#555",
    fontSize: 14,
  },
});

export default LoginPage;