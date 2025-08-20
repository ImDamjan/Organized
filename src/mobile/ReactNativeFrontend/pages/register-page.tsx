import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Header from "../components/landing-page/Header";
import LabeledInput from "../components/register-page/LabeledInput";
import PasswordInput from "../components/register-page/PasswordInput";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";
import { API_URL } from "../config";
import axios from "axios";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Login">;

function RegisterPage() {
  const navigation = useNavigation<NavigationProp>();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    ime: "",
    prezime: "",
    adresa: "",
    grad: "",
    drzava: "",
    telefon: "",
    email: "",
    lozinka: "",
    potvrdaLozinke: "",
  });

  const handleChange = (key: string, value: string) => {
    setForm({ ...form, [key]: value });
  };

  const passwordsMatch = form.lozinka === form.potvrdaLozinke;
  const passwordValid = form.lozinka.length >= 6;

  const allFieldsFilled = Object.entries(form).every(
    ([key, value]) => value.trim() !== ""
  );

  const canSubmit = passwordsMatch && passwordValid && allFieldsFilled;

  const handleSubmit = async () => {
    if (!canSubmit) return;

    setLoading(true);
    try {
      const registerDto = {
        Ime: form.ime,
        Prezime: form.prezime,
        Adresa: form.adresa,
        Telefon: form.telefon,
        Drzava: form.drzava,
        Grad: form.grad,
        Email: form.email,
        Password: form.lozinka,
        Profilna: "../assets/images/app-logo.png",
        IsPosetilac: false,
      };

      const response = await axios.post(`${API_URL}/users/register`, registerDto, {
        headers: { "Content-Type": "application/json" },
        withCredentials: true,
      });

      if (response.status === 200) {
        Alert.alert(
          "Uspešna registracija",
          "Uspešno ste se registrovali. Sada se možete prijaviti.",
          [{ text: "OK", onPress: () => navigation.navigate("Login") }]
        );
      }
    } catch (error: any) {
      console.error("Registration error:", error);
      let errorMessage = "Došlo je do greške prilikom registracije";
      
      if (error.response) {
        if (error.response.status === 400) {
          errorMessage = error.response.data || "Nevalidni podaci";
        } else if (error.response.status === 409) {
          errorMessage = "Email je već registrovan";
        }
      }

      Alert.alert("Greška", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const labelMap: { [key: string]: string } = {
    ime: "Ime*",
    prezime: "Prezime*",
    adresa: "Adresa*",
    grad: "Grad*",
    drzava: "Država*",
    telefon: "Telefon*",
    email: "Email*",
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
          <Header />
          <Text style={styles.heading}>Dobro nam došao, registruj se...</Text>

          {Object.keys(labelMap).map((field) => (
            <LabeledInput
              key={field}
              label={labelMap[field]}
              value={form[field as keyof typeof form]}
              onChangeText={(value) => handleChange(field, value)}
              keyboardType={field === "telefon" ? "phone-pad" : "default"}
              
            />
          ))}

          <PasswordInput
            label="Lozinka*"
            value={form.lozinka}
            onChangeText={(value) => handleChange("lozinka", value)}
          />

          {form.lozinka.length > 0 && form.lozinka.length < 6 && (
            <Text style={styles.errorText}>
              Lozinka mora imati najmanje 6 karaktera
            </Text>
          )}

          <PasswordInput
            label="Potvrdi lozinku*"
            value={form.potvrdaLozinke}
            onChangeText={(value) => handleChange("potvrdaLozinke", value)}
          />

          {form.potvrdaLozinke.length > 0 && !passwordsMatch && (
            <Text style={styles.errorText}>Lozinke se ne poklapaju!</Text>
          )}

          <TouchableOpacity
            style={[styles.button, !canSubmit && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={!canSubmit || loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Registruj me</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Već imaš nalog?{" "}
              <Text
                style={styles.link}
                onPress={() => navigation.navigate("Login")}
              >
                Prijavi se
              </Text>
            </Text>
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
  },
  container: {
    paddingHorizontal: 24,
    backgroundColor: "#fff",
    flex: 1,
    paddingBottom: 30,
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
  },
  buttonDisabled: {
    opacity: 0.6,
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
  errorText: {
    color: "red",
    fontSize: 12,
    fontFamily: "Rubik",
    marginTop: -10,
    marginBottom: 10,
    marginLeft: 12,
  },
});

export default RegisterPage;