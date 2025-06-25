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

  const handleResetPassword = () => {
    console.log("Zahtev za reset lozinke poslat za:", email);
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
