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
import RolePicker from "../components/register-page/RolePicker";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";
import { API_URL } from "../config";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Login">;

function RegisterPage() {
  const navigation = useNavigation<NavigationProp>();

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
    uloga: "",
  });

  const handleChange = (key: string, value: string) => {
    setForm({ ...form, [key]: value });
  };

  const passwordsMatch =
    form.lozinka !== "" &&
    form.potvrdaLozinke !== "" &&
    form.lozinka === form.potvrdaLozinke;

  const allFilled = Object.entries(form).every(([key, value]) => {
    if (key === "potvrdaLozinke") return true;
    return value.trim() !== "";
  });

  const showSubmit = passwordsMatch && allFilled;

  const handleSubmit = async () => {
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
      Profilna: "",
      IsPosetilac: form.uloga === "posetilac",
    };

    const response = await fetch(`${API_URL}/users/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(registerDto),
    });

    if (!response.ok) {
      const errorText = await response.text();
      alert("Greška pri registraciji: " + errorText);
      return;
    }

    const data = await response.json();

    navigation.navigate("Login");
  } catch (error: any) {
    alert("Došlo je do greške: " + error.message);
  }
};

  const labelMap: { [key: string]: string } = {
    ime: "Ime",
    prezime: "Prezime",
    adresa: "Adresa",
    grad: "Grad",
    drzava: "Država",
    telefon: "Telefon",
    email: "Email",
  };

  return (
    <ScrollView>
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
              keyboardType={field === "telefon" ? "number-pad" : "default"}
            />
          ))}

          <PasswordInput
            value={form.lozinka}
            onChangeText={(value) => handleChange("lozinka", value)}
          />

          <PasswordInput
            value={form.potvrdaLozinke}
            onChangeText={(value) => handleChange("potvrdaLozinke", value)}
          />

          {!passwordsMatch && form.potvrdaLozinke.length > 0 && (
            <Text style={styles.errorText}>Lozinke se moraju poklapati!</Text>
          )}

          <RolePicker
            selectedRole={form.uloga}
            onChange={(role) => handleChange("uloga", role)}
          />

          {showSubmit && (
            <TouchableOpacity style={styles.button} onPress={handleSubmit}>
              <Text style={styles.buttonText}>Registruj me</Text>
            </TouchableOpacity>
          )}

          <Text style={styles.loginPrompt}>
            Već imaš nalog?{" "}
            <Text
              style={styles.link}
              onPress={() => navigation.navigate("Login")}
            >
              Prijavi se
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
  },
  buttonText: {
    color: "#ffffff",
    fontFamily: "Rubik-Medium",
    fontSize: 16,
  },
  loginPrompt: {
    textAlign: "center",
    fontSize: 14,
    color: "#333",
    marginTop: 20,
    marginBottom: 20,
  },
  link: {
    color: "#B8651B",
    textDecorationLine: "underline",
    fontWeight: "500",
  },
  errorText: {
    color: "red",
    fontSize: 14,
    fontFamily: "Rubik",
    marginBottom: 10,
    marginTop: -5,
    textAlign: "center",
  },
});

export default RegisterPage;
