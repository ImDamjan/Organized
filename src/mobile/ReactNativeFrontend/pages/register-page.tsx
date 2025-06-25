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
    uloga: "",
  });

  const handleChange = (key: string, value: string) => {
    setForm({ ...form, [key]: value });
  };

  const handleSubmit = () => {};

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
            />
          ))}

          <PasswordInput
            value={form.lozinka}
            onChangeText={(value) => handleChange("lozinka", value)}
          />

          <RolePicker
            selectedRole={form.uloga}
            onChange={(role) => handleChange("uloga", role)}
          />

          <TouchableOpacity style={styles.button} onPress={handleSubmit}>
            <Text style={styles.buttonText}>Registruj me</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate("Login")}>
            <Text style={styles.loginText}>Već imaš nalog?</Text>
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
    fontSize: 30,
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
    fontFamily:'Rubik-Medium',
    fontSize: 16,
  },
  loginText: {
    color: "#B8651B",
    fontSize: 14,
    fontFamily: 'Rubik',
    textAlign: "center",
    marginTop: 12,
    marginBottom: 20
  },
});

export default RegisterPage;
