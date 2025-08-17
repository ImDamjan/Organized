import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Modal,
  Pressable,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import LabeledInput from "../components/register-page/LabeledInput";
import DescriptionInput from "../components/account-page/DescriptionInput";
import PasswordInput from "../components/register-page/PasswordInput";
import * as ImagePicker from "expo-image-picker";
import { API_URL } from "../config";
const AccountPage = () => {
  const [form, setForm] = useState({
    ime: "",
    prezime: "",
    adresa: "",
    grad: "",
    drzava: "",
    telefon: "",
    email: "",
    profilna: "",
    opis: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [token, setToken] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const navigation = useNavigation();

  useEffect(() => {
    const loadToken = async () => {
      const storedToken = await AsyncStorage.getItem("userToken");
      setToken(storedToken);
    };
    loadToken();
  }, []);

  const handleChange = (key: string, value: string) => {
    setForm({ ...form, [key]: value });
  };

  const handlePasswordChange = (key: string, value: string) => {
    setPasswordForm({ ...passwordForm, [key]: value });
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

  const handleSaveProfile = async () => {
    try {
      Alert.alert("Uspeh", "Profil je uspešno sačuvan!");
    } catch (error) {
      Alert.alert("Greška", "Došlo je do greške pri čuvanju profila");
    }
  };

  const handleResetPassword = async () => {
    const { currentPassword, newPassword, confirmPassword } = passwordForm;

    if (!token) {
      Alert.alert("Greška", "Niste prijavljeni!");
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("Greška", "Nova lozinka i potvrda lozinke se ne poklapaju!");
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert("Greška", "Lozinka mora imati najmanje 6 karaktera!");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/users/reset-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          Token: currentPassword,
          NewPassword: newPassword,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert("Uspeh", "Lozinka je uspešno promenjena!");
        setPasswordForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
        setModalVisible(false);
      } else {
        throw new Error(
          data.greska || "Došlo je do greške pri promeni lozinke"
        );
      }
    } catch (error) {
      Alert.alert("Greška");
    }
  };

  return (
    <ScrollView style={styles.scroll}>
      <SafeAreaView style={styles.container}>
        <Text style={styles.heading}>Profil</Text>

        <View style={{ alignItems: "center", marginTop: 30, marginBottom: 20 }}>
          <TouchableOpacity
            style={{
              width: 160,
              height: 160,
              borderRadius: 80,
              borderWidth: 1.5,
              borderStyle: "dashed",
              borderColor: "#B8651B",
              alignItems: "center",
              justifyContent: "center",
            }}
            onPress={pickImage}
          >
            {form.profilna ? (
              <Image
                source={{ uri: form.profilna }}
                style={{ width: 160, height: 160, borderRadius: 80 }}
              />
            ) : (
              <View style={{ alignItems: "center", justifyContent: "center" }}>
                <Image
                  source={require("../assets/images/profilna.png")}
                  style={{ width: 32, height: 32 }}
                  resizeMode="contain"
                />
                <Text style={styles.uploadText}>Podesi profilnu</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {Object.keys(labelMap).map((field) => (
          <LabeledInput
            key={field}
            label={labelMap[field]}
            value={form[field as keyof typeof form]}
            onChangeText={(value) => handleChange(field, value)}
            keyboardType={field === "telefon" ? "number-pad" : "default"}
          />
        ))}

        <DescriptionInput
          label="Opis"
          value={form.opis}
          onChangeText={(value) => handleChange("opis", value)}
        />

        <TouchableOpacity
          style={styles.changePasswordButton}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.changePasswordText}>Promeni lozinku</Text>
        </TouchableOpacity>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.confirmButton}
            onPress={handleSaveProfile}
          >
            <Text style={styles.buttonText}>Sačuvaj</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.declineButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.buttonText}>Otkaži</Text>
          </TouchableOpacity>
        </View>

        {/* Modal za promenu lozinke */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={modalVisible}
          onRequestClose={() => {
            setModalVisible(!modalVisible);
          }}
        >
          <View style={styles.centeredView}>
            <View style={styles.modalView}>
              <Text style={styles.modalTitle}>Promena lozinke</Text>

              <PasswordInput
                label="Prethodna lozinka"
                value={passwordForm.currentPassword}
                onChangeText={(value) =>
                  handlePasswordChange("currentPassword", value)
                }
              />

              <PasswordInput
                label="Nova lozinka"
                value={passwordForm.newPassword}
                onChangeText={(value) =>
                  handlePasswordChange("newPassword", value)
                }
              />

              <PasswordInput
                label="Potvrda nove lozinke"
                value={passwordForm.confirmPassword}
                onChangeText={(value) =>
                  handlePasswordChange("confirmPassword", value)
                }
              />

              <View style={styles.modalButtonContainer}>
                <TouchableOpacity
                  style={styles.confirmPasswordButton}
                  onPress={handleResetPassword}
                >
                  <Text style={styles.buttonText}>Potvrdi</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cancelPasswordButton}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.buttonText}>Otkaži</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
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
  buttonContainer: {
    width: "100%",
    flexDirection: "row",
    gap: 10,
    marginTop: 20,
    marginBottom: 30,
  },
  confirmButton: {
    flex: 1,
    backgroundColor: "#B8651B",
    paddingVertical: 14,
    borderRadius: 6,
    alignItems: "center",
  },
  declineButton: {
    flex: 1,
    backgroundColor: "#333333",
    paddingVertical: 14,
    borderRadius: 6,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontFamily: "Rubik-Medium",
    fontSize: 16,
  },
  changePasswordButton: {
    marginTop: 20,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#B8651B",
    borderRadius: 6,
    alignItems: "center",
  },
  changePasswordText: {
    color: "#B8651B",
    fontFamily: "Rubik-Medium",
    fontSize: 16,
  },

  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalView: {
    margin: 20,
    backgroundColor: "white",
    borderRadius: 10,
    padding: 25,
    width: "90%",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: "Rubik-Medium",
    marginBottom: 20,
    textAlign: "center",
    color: "#333",
  },
  modalButtonContainer: {
    flexDirection: "row",
    gap: 10,
    marginTop: 20,
  },
  confirmPasswordButton: {
    flex: 1,
    backgroundColor: "#B8651B",
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: "center",
  },
  cancelPasswordButton: {
    flex: 1,
    backgroundColor: "#666",
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: "center",
  },
});

export default AccountPage;
