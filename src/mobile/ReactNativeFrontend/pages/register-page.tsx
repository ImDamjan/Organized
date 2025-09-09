import { useState } from "react";
import {
  View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert,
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
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Login">;

type FormState = {
  ime: string; prezime: string; telefon: string; email: string; lozinka: string; potvrdaLozinke: string;
};

function titleCaseWords(s: string) {
  return s
    .toLowerCase()
    .replace(/(^|\s|-)(\p{L})/gu, (m, p1, p2) => p1 + p2.toUpperCase());
}
function sanitizeNameInput(s: string) {
  // dozvoli slova (unicode), razmake i crticu; izbaci ostalo; normalizuj razmake
  const cleaned = s.replace(/[^\p{L}\s-]/gu, "").replace(/\s{2,}/g, " ");
  return titleCaseWords(cleaned.trimStart());
}
function isNameValid(s: string) {
  // prvo slovo veliko, samo slova + space + -
  if (!s) return false;
  if (!/^[\p{Lu}]/u.test(s)) return false; // prvo slovo veliko
  return /^[\p{L}]+(?:[ -][\p{L}]+)*$/u.test(s);
}
function isEmailValid(s: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}
function isPhoneValid(s: string) {
  // dozvoli + na početku, razmake i crtice; zahtevaj 6-15 cifara ukupno
  const digits = s.replace(/[^\d]/g, "");
  return digits.length >= 6 && digits.length <= 15 && /^[+]?[\d\s-]+$/.test(s);
}

function RegisterPage() {
  const navigation = useNavigation<NavigationProp>();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<FormState>({
    ime: "", prezime: "", telefon: "", email: "", lozinka: "", potvrdaLozinke: "",
  });

  const handleChange = (key: keyof FormState, value: string) => {
    if (key === "ime" || key === "prezime") {
      setForm((p) => ({ ...p, [key]: sanitizeNameInput(value) }));
      return;
    }
    if (key === "telefon") {
      // ograniči na +, cifre, razmake i crtice
      const v = value.replace(/[^+\d -]/g, "");
      setForm((p) => ({ ...p, [key]: v }));
      return;
    }
    setForm((p) => ({ ...p, [key]: value }));
  };

  // Pravila lozinke (postojeća)
  const longEnough   = form.lozinka.length >= 7;            // > 6
  const hasLetter    = /[A-Za-z]/.test(form.lozinka);
  const hasNumber    = /\d/.test(form.lozinka);
  const hasSymbol    = /[^A-Za-z0-9]/.test(form.lozinka);   // spec. znak
  const passwordValid = longEnough && hasLetter && hasNumber && hasSymbol;

  const passwordsMatch = form.lozinka === form.potvrdaLozinke;

  // Nova polja validacije
  const imeValid = isNameValid(form.ime);
  const prezimeValid = isNameValid(form.prezime);
  const emailValid = isEmailValid(form.email);
  const telefonValid = isPhoneValid(form.telefon);

  const requiredKeys: (keyof FormState)[] = ["ime","prezime","telefon","email","lozinka","potvrdaLozinke"];
  const allFieldsFilled = requiredKeys.every((k) => form[k].trim() !== "");
  const canSubmit =
    allFieldsFilled &&
    imeValid && prezimeValid && emailValid && telefonValid &&
    passwordsMatch && passwordValid;

  const handleSubmit = async () => {
    if (!canSubmit) {
      Alert.alert("Greška", "Proverite unos — neka polja nisu ispravno popunjena.");
      return;
    }
    setLoading(true);
    try {
      const registerDto = {
        Ime: form.ime, Prezime: form.prezime, Telefon: form.telefon,
        Email: form.email, Password: form.lozinka,
        Profilna: "",
      };

      const response = await api.post("/users/register", registerDto, {
        headers: { "Content-Type": "application/json" },
      });

      const token = response?.data?.token as string | undefined;
      if (token && token.length > 0) {
        await AsyncStorage.setItem('jwt', token);
        await AsyncStorage.setItem('email', form.email);
      }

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
    <KeyboardAwareScrollView
      contentContainerStyle={styles.scrollContainer}
      enableOnAndroid
      extraScrollHeight={24}
      keyboardShouldPersistTaps="handled"
    >
      <SafeAreaView style={styles.container}>
        <Header />
        <Text style={styles.heading}>Dobro nam došao, registruj se...</Text>

        {/* Ime */}
        <LabeledInput
          label={labelMap.ime}
          value={form.ime}
          onChangeText={(v) => handleChange("ime", v)}
        />
        {form.ime.length > 0 && !imeValid && (
          <Text style={styles.errorText}>Samo slova, prvo slovo veliko (dozvoljen razmak i -).</Text>
        )}

        {/* Prezime */}
        <LabeledInput
          label={labelMap.prezime}
          value={form.prezime}
          onChangeText={(v) => handleChange("prezime", v)}
        />
        {form.prezime.length > 0 && !prezimeValid && (
          <Text style={styles.errorText}>Samo slova, prvo slovo veliko (dozvoljen razmak i -).</Text>
        )}

        {/* Telefon */}
        <LabeledInput
          label={labelMap.telefon}
          value={form.telefon}
          onChangeText={(v) => handleChange("telefon", v)}
          keyboardType="phone-pad"
        />
        {form.telefon.length > 0 && !telefonValid && (
          <Text style={styles.errorText}>Dozvoljeni su +, cifre, razmaci i crtice (6–15 cifara).</Text>
        )}

        {/* Email */}
        <LabeledInput
          label={labelMap.email}
          value={form.email}
          onChangeText={(v) => handleChange("email", v)}
          keyboardType="email-address"
        />
        {form.email.length > 0 && !emailValid && (
          <Text style={styles.errorText}>Unesite validan email (npr. ime@domen.com).</Text>
        )}

        {/* Lozinka + checklist (postojeće pravilo) */}
        <PasswordInput label="Lozinka*" value={form.lozinka} onChangeText={(v) => handleChange("lozinka", v)} />
        {form.lozinka.length > 0 && (
          <View style={{ marginTop: 6, marginLeft: 12, marginBottom: 16 }}>
            <Text style={[styles.reqItem, longEnough ? styles.reqOk : styles.reqBad]}>• najmanje 7 karaktera</Text>
            <Text style={[styles.reqItem, hasLetter  ? styles.reqOk : styles.reqBad]}>• bar jedno slovo (A–Z, a–z)</Text>
            <Text style={[styles.reqItem, hasNumber  ? styles.reqOk : styles.reqBad]}>• bar jedan broj (0–9)</Text>
            <Text style={[styles.reqItem, hasSymbol  ? styles.reqOk : styles.reqBad]}>• bar jedan spec. znak (!@#$…)</Text>
          </View>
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
    </KeyboardAwareScrollView>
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
  reqItem: { fontSize: 12, fontFamily: "Rubik", marginTop: 2 },
  reqOk: { color: "green" },
  reqBad: { color: "#999" },
});

export default RegisterPage;
