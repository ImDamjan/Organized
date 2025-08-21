import { useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Header from "../components/landing-page/Header";
import LabeledInput from "../components/register-page/LabeledInput";
import PasswordInput from "../components/register-page/PasswordInput";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";
import api from "../api/axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Login">;

type FormState = {
  ime: string; prezime: string; telefon: string; email: string; lozinka: string; potvrdaLozinke: string;
};

function RegisterPage() {
  const navigation = useNavigation<NavigationProp>();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<FormState>({
    ime: "", prezime: "", telefon: "", email: "", lozinka: "", potvrdaLozinke: "",
  });

  const handleChange = (key: keyof FormState, value: string) => setForm((p) => ({ ...p, [key]: value }));
  const passwordsMatch = form.lozinka === form.potvrdaLozinke;
  const passwordValid = form.lozinka.length >= 6;
  const requiredKeys: (keyof FormState)[] = ["ime","prezime","telefon","email","lozinka","potvrdaLozinke"];
  const allFieldsFilled = requiredKeys.every((k) => form[k].trim() !== "");
  const canSubmit = passwordsMatch && passwordValid && allFieldsFilled;

  const handleSubmit = async () => {
  if (!canSubmit) return;
  setLoading(true);
  try {
    const registerDto = {
      Ime: form.ime, Prezime: form.prezime, Telefon: form.telefon,
      Email: form.email, Password: form.lozinka,
      Profilna: "", // backend traži polje; server će sam staviti default
    };
    

    const response = await api.post("/users/register", registerDto, {
      headers: { "Content-Type": "application/json" },
    });

    // ⬇⬇⬇ NOVO: upišemo JWT, da možemo odmah koristiti Bearer auth
    const token = response?.data?.token as string | undefined;
if (token && token.length > 0) {
  await AsyncStorage.setItem('jwt', token);
  await AsyncStorage.setItem('email', form.email);
}

    // UI isti: i dalje nudimo da ode na Login (tako si i tražio)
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
    const data = error?.response?.data;
    if (typeof data === "string") errorMessage = data;
    else if (typeof data?.message === "string") errorMessage = data.message;
    else if (typeof data?.poruka === "string") errorMessage = data.poruka;
    else if (data?.errors && typeof data.errors === "object") {
      const firstKey = Object.keys(data.errors)[0];
      const firstMsg = data.errors[firstKey]?.[0];
      if (typeof firstMsg === "string") errorMessage = firstMsg;
    }
    Alert.alert("Greška", errorMessage);
  } finally { setLoading(false); }
};

  const labelMap: Record<"ime" | "prezime" | "telefon" | "email", string> = {
    ime: "Ime*", prezime: "Prezime*", telefon: "Telefon*", email: "Email*",
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
          <Header />
          <Text style={styles.heading}>Dobro nam došao, registruj se...</Text>

          {(Object.keys(labelMap) as Array<keyof typeof labelMap>).map((field) => (
            <LabeledInput
              key={field}
              label={labelMap[field]}
              value={form[field]}
              onChangeText={(v) => handleChange(field, v)}
              keyboardType={field === "telefon" ? "phone-pad" : field === "email" ? "email-address" : "default"}
            />
          ))}

          <PasswordInput label="Lozinka*" value={form.lozinka} onChangeText={(v) => handleChange("lozinka", v)} />
          {form.lozinka.length > 0 && form.lozinka.length < 6 && (
            <Text style={styles.errorText}>Lozinka mora imati najmanje 6 karaktera</Text>
          )}

          <PasswordInput label="Potvrdi lozinku*" value={form.potvrdaLozinke} onChangeText={(v) => handleChange("potvrdaLozinke", v)} />
          {form.potvrdaLozinke.length > 0 && form.lozinka !== form.potvrdaLozinke && (
            <Text style={styles.errorText}>Lozinke se ne poklapaju!</Text>
          )}

          <TouchableOpacity style={[styles.button, !canSubmit && styles.buttonDisabled]} onPress={handleSubmit} disabled={!canSubmit || loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Registruj me</Text>}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Već imaš nalog?{" "}
              <Text style={styles.link} onPress={() => navigation.navigate("Login")}>Prijavi se</Text>
            </Text>
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: { flexGrow: 1 },
  container: { paddingHorizontal: 24, backgroundColor: "#fff", flex: 1, paddingBottom: 30 },
  heading: { textAlign: "center", fontSize: 30, fontFamily: "Rubik-Bold", letterSpacing: -1, marginTop: 20, marginBottom: 30, color: "#B8651B" },
  button: { backgroundColor: "#B8651B", paddingVertical: 16, borderRadius: 8, alignItems: "center", marginTop: 20 },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: "#fff", fontFamily: "Rubik-Medium", fontSize: 16 },
  footer: { marginTop: 24, alignItems: "center" },
  footerText: { fontSize: 14, color: "#555", fontFamily: "Rubik-Regular" },
  link: { color: "#B8651B", textDecorationLine: "underline", fontFamily: "Rubik-Medium" },
  errorText: { color: "red", fontSize: 12, fontFamily: "Rubik", marginTop: -10, marginBottom: 10, marginLeft: 12 },
});

export default RegisterPage;
