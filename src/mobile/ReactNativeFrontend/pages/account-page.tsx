import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import LabeledInput from "../components/register-page/LabeledInput";
import DescriptionInput from "../components/account-page/DescriptionInput";
import PasswordInput from "../components/register-page/PasswordInput";
import * as ImagePicker from "expo-image-picker";

const AccountPage = () => {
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
    profilna: "",
    opis: "",
  });
  const passwordsMatch =
    form.lozinka !== "" &&
    form.potvrdaLozinke !== "" &&
    form.lozinka === form.potvrdaLozinke;

  const navigation = useNavigation();

  const [showPasswordError, setShowPasswordError] = useState(false);

  const handleChange = (key: string, value: string) => {
    setForm({ ...form, [key]: value });
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setForm({ ...form, profilna: result.assets[0].uri });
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
    <ScrollView style={styles.scroll}>
      <SafeAreaView style={styles.container}>
        <Text style={styles.heading}>Profil</Text>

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

        <TouchableOpacity style={styles.imageUpload} onPress={pickImage}>
          {form.profilna ? (
            <Image source={{ uri: form.profilna }} style={styles.image} />
          ) : (
            <View style={{ alignItems: "center" }}>
              <Image
                source={require("../assets/images/profilna.png")}
                style={styles.iconImage}
                resizeMode="contain"
              />
              <Text style={styles.uploadText}>Izmeni profilnu</Text>
            </View>
          )}
        </TouchableOpacity>

        <DescriptionInput
          label="Opis"
          value={form.opis}
          onChangeText={(value) => handleChange("opis", value)}
        />

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.confirmButton}
            onPress={() => {
              if (!passwordsMatch) {
                setShowPasswordError(true);
                return;
              }
              alert("Sačuvano!");
              setShowPasswordError(false);
            }}
          >
            <Text style={styles.buttonText}>Sačuvaj</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.declineButton} onPress={() => navigation.goBack()}>
            <Text style={styles.buttonText}>Otkaži</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: {
    backgroundColor: "#fff",
  },
  container: {
    paddingHorizontal: 30,
    marginTop: 30,
    backgroundColor: "#fff",
    flex: 1,
  },
  heading: {
    textAlign: "center",
    fontSize: 28,
    fontFamily: "Rubik-Semibold",
    color: "#333333",
    marginVertical: 24,
  },
  label: {
    fontSize: 14,
    fontFamily: "Rubik-Medium",
    marginBottom: 6,
    color: "#333",
  },
  imageUpload: {
    height: 150,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "#B8651B",
    borderRadius: 2,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 30,
    marginBottom: 20,
  },
  uploadText: {
    fontFamily: "Rubik",
    color: "#B8651B",
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 8,
  },
  iconImage: {
    width: 32,
    height: 32,
    marginBottom: 6,
  },
  buttonContainer:{
    width: "100%",
    flexDirection: "row",
    gap: 10,
  },
  confirmButton: {
    flex: 1,
    backgroundColor: "#B8651B",
    paddingVertical: 14,
    borderRadius: 6,
    alignItems: "center",
    marginTop: 20,
  },
  declineButton: {
    flex: 1,
    backgroundColor: "#333333",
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
  errorText: {
    color: "red",
    fontSize: 14,
    fontFamily: "Rubik",
    textAlign: "center",
    marginTop: 8,
  },
});

export default AccountPage;
