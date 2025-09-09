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
import api from "../api/axios"; // ⬅️ dodato

function ResetPasswordPage() {
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // === Pravila lozinke (ista kao na RegisterPage) ===
  const longEnough   = newPassword.length >= 7;            // > 6
  const hasLetter    = /[A-Za-z]/.test(newPassword);
  const hasNumber    = /\d/.test(newPassword);
  const hasSymbol    = /[^A-Za-z0-9]/.test(newPassword);   // spec. znak
  const passwordValid = longEnough && hasLetter && hasNumber && hasSymbol;

  const handleSubmit = async () => {
    if (!token.trim()) {
      Alert.alert("Greška", "Unesite token koji ste dobili na email.");
      return;
    }
    if (!passwordValid) {
      Alert.alert(
        "Greška",
        "Lozinka mora imati najmanje 7 karaktera, bar jedno slovo, bar jedan broj i bar jedan specijalan znak."
      );
      return;
    }

    try {
      // koristi zajednički axios (ima fallback i logging) + X-No-Auth
      const res = await api.post(
        "/users/reset-password",
        { token, newPassword },
        { headers: { "Content-Type": "application/json", "X-No-Auth": "1" } }
      );

      Alert.alert(
        "Uspeh",
        (res?.data?.poruka as string) || "Lozinka je uspešno promenjena.",
        [{ text: "OK", onPress: () => navigation.navigate("Login") }]
      );
    } catch (error: any) {
      const data = error?.response?.data;
      const msg =
        (typeof data === "string" && data) ||
        data?.greska ||
        data?.poruka ||
        "Došlo je do problema.";
      console.error("[ResetPassword] error:", error?.message || error);
      Alert.alert("Greška", msg);
    }
  };

  return (
    <View style={styles.container}>
      <Header />
      <Text style={styles.heading}>Promena lozinke</Text>

      <LabeledInput label="Token" value={token} onChangeText={setToken} />

      <LabeledInput
        label="Nova lozinka"
        value={newPassword}
        onChangeText={setNewPassword}
        secureTextEntry
      />

      {/* Checklist – isto ponašanje kao na RegisterPage */}
      {newPassword.length > 0 && (
        <View style={{ marginTop: 6, marginLeft: 12, marginBottom: 16 }}>
          <Text style={[styles.reqItem, longEnough ? styles.reqOk : styles.reqBad]}>
            • najmanje 7 karaktera
          </Text>
          <Text style={[styles.reqItem, hasLetter ? styles.reqOk : styles.reqBad]}>
            • bar jedno slovo (A–Z, a–z)
          </Text>
          <Text style={[styles.reqItem, hasNumber ? styles.reqOk : styles.reqBad]}>
            • bar jedan broj (0–9)
          </Text>
          <Text style={[styles.reqItem, hasSymbol ? styles.reqOk : styles.reqBad]}>
            • bar jedan spec. znak (!@#$…)
          </Text>
        </View>
      )}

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
 
  reqItem: { fontSize: 12, fontFamily: "Rubik", marginTop: 2 },
  reqOk: { color: "green" },
  reqBad: { color: "#999" },
});

export default ResetPasswordPage;
