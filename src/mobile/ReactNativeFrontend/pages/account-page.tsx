import React, { useEffect, useState, useCallback } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Image, Alert, Modal, ActivityIndicator,
} from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import LabeledInput from "../components/register-page/LabeledInput";
import PasswordInput from "../components/register-page/PasswordInput";
import * as ImagePicker from "expo-image-picker";
import api from "../api/axios";
import { API_URL } from "../config";
import AsyncStorage from "@react-native-async-storage/async-storage";

type MeResponse = {
  ime: string;
  prezime: string;
  brojTelefona?: string;
  email: string;
  profilna?: string; // npr. "profileImages/xxx.jpeg"
};

const AccountPage = () => {
  const navigation = useNavigation();

  // profil podaci
  const [ime, setIme] = useState("");
  const [prezime, setPrezime] = useState("");
  const [telefon, setTelefon] = useState("");
  const [email, setEmail] = useState("");

  // profilna
  const [profilnaUri, setProfilnaUri] = useState<string>(""); // apsolutni URL do slike (bez cb)
  const [selectedImage, setSelectedImage] = useState<{ uri: string; name: string; type: string } | null>(null);
  const [imageError, setImageError] = useState(false);
  const [cacheBust, setCacheBust] = useState<number>(0);
  const [authJwt, setAuthJwt] = useState<string | null>(null);

  // state
  const [loadingUser, setLoadingUser] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPass, setChangingPass] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  // lozinka
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // ==== helpers ====
  const normalizeServerPath = (p?: string) => {
    if (!p) return "";
    let s = p.replace(/^[/\\]*wwwroot[/\\]*/i, "").replace(/\\/g, "/").replace(/^\/+/, "");
    return s;
  };

  const toAbsoluteImageUrl = (path?: string) => {
    const norm = normalizeServerPath(path);
    if (!norm) return "";
    if (/^https?:\/\//i.test(norm)) return norm;
    return `${API_URL}/${norm}`;
  };

  // 👉 ključ: za <Image> forsiramo HTTP (da ne puca TLS na lokalnom serveru)
  const toImageFriendly = (url?: string) => {
    if (!url) return "";
    // ako je lokalni IP/localhost preko https → prebaci na http
    if (/^https:\/\//i.test(url) && /(?:^https:\/\/(?:localhost|127\.0\.0\.1|10\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.))/i.test(url)) {
      return url.replace(/^https:\/\//i, "http://");
    }
    return url;
  };

  const isSvg = (uri?: string) => !!uri && /\.svg(\?|$)/i.test(uri);
  const isHttp = (uri?: string) => !!uri && /^https?:\/\//i.test(uri);
  const isFile = (uri?: string) => !!uri && /^file:\/\//i.test(uri);

  const fetchMe = useCallback(async () => {
    setLoadingUser(true);
    try {
      const jwt = await AsyncStorage.getItem("jwt");
      setAuthJwt(jwt || null);
      console.log("[Account] jwt length:", jwt ? jwt.length : 0);

      const res = await api.get<MeResponse>("/users/me");
      const d = res.data;

      setIme(d.ime || "");
      setPrezime(d.prezime || "");
      setTelefon(d.brojTelefona || "");
      setEmail(d.email || "");

      console.log("[Account] profilna (raw):", d.profilna);
      const abs = toAbsoluteImageUrl(d.profilna);
      console.log("[Account] profilna (abs):", abs);

      setProfilnaUri(abs || "");
      setImageError(false);
      setCacheBust(Date.now());
    } catch (e: any) {
      console.log("[Account] /users/me error:", e?.response?.status || e?.message, e?.response?.data);
      Alert.alert("Sesija", "Niste prijavljeni.");
      (navigation as any).navigate("Login");
    } finally {
      setLoadingUser(false);
    }
  }, [navigation]);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  useFocusEffect(
    useCallback(() => {
      fetchMe();
    }, [fetchMe])
  );

  const pickImage = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, quality: 1,
    });
    if (!r.canceled) {
      const a = r.assets[0];
      const name = (a as any).fileName || a.uri.split("/").pop() || `profile.${(a as any).mimeType?.split("/")?.[1] || "jpg"}`;
      const type = (a as any).mimeType || "image/jpeg";
      setSelectedImage({ uri: a.uri, name, type });
      setProfilnaUri(a.uri); // lokalni preview odmah
      setImageError(false);
      setCacheBust(Date.now());
    }
  };

  const refetchMe = async () => {
    try {
      const res = await api.get<MeResponse>("/users/me");
      console.log("[Account] refetch profilna (raw):", res.data?.profilna);
      const abs = toAbsoluteImageUrl(res.data?.profilna);
      console.log("[Account] refetch profilna (abs):", abs);
      setProfilnaUri(abs || "");
      setImageError(false);
      setCacheBust(Date.now());
    } catch (e) {
      console.log("[Account] refetch /users/me error:", e);
    }
  };

  const handleSaveProfile = async () => {
    if (!ime.trim() || !prezime.trim() || !telefon.trim()) {
      Alert.alert("Greška", "Ime, prezime i telefon su obavezni.");
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("Ime", ime);
      fd.append("Prezime", prezime);
      fd.append("Telefon", telefon);
      if (selectedImage) {
        fd.append("profileImage", { uri: selectedImage.uri, name: selectedImage.name, type: selectedImage.type } as any);
      }

      await api.put("/users/update", fd, { headers: { "Content-Type": "multipart/form-data" } });

      Alert.alert("Uspeh", "Profil je uspešno sačuvan.");
      setSelectedImage(null);
      await refetchMe(); // povuci novu sliku
    } catch (e: any) {
      console.log("[Account] save error:", e?.response?.status || e?.message, e?.response?.data);
      const msg = e?.response?.data?.error || e?.response?.data?.greska || e?.response?.data || "Neuspešno čuvanje profila";
      Alert.alert("Greška", typeof msg === "string" ? msg : "Greška pri čuvanju profila");
    } finally { setSaving(false); }
  };

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      Alert.alert("Greška", "Nova lozinka i potvrda se ne poklapaju!");
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert("Greška", "Lozinka mora imati najmanje 6 karaktera!");
      return;
    }

    setChangingPass(true);
    try {
      await api.put("/users/change-password", { CurrentPassword: currentPassword, NewPassword: newPassword });
      Alert.alert("Uspeh", "Lozinka je promenjena. Prijavite se ponovo.", [
        {
          text: "U redu",
          onPress: async () => {
            setModalVisible(false);
            setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
            await AsyncStorage.removeItem("jwt");
            (navigation as any).navigate("Login");
          },
        },
      ]);
    } catch (e: any) {
      console.log("[Account] changePassword error:", e?.response?.status || e?.message, e?.response?.data);
      const msg = e?.response?.data?.error || e?.response?.data?.greska || e?.response?.data || "Došlo je do greške pri promeni lozinke";
      Alert.alert("Greška", typeof msg === "string" ? msg : "Greška pri promeni lozinke");
    } finally { setChangingPass(false); }
  };

  // >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
  // DODATO: Odjava (brisanje lokalnog identiteta + reset na Login)
  const handleLogout = () => {
    Alert.alert("Odjava", "Da li ste sigurni da želite da se odjavite?", [
      { text: "Otkaži", style: "cancel" },
      {
        text: "Odjavi me",
        style: "destructive",
        onPress: async () => {
          try { await AsyncStorage.multiRemove(["jwt", "email", "isPosetilac"]); } catch {}
          try { await api.post("/users/logout", {}, { headers: { "X-No-Auth": "1" } }); } catch {}
          (navigation as any).reset({ index: 0, routes: [{ name: "Login" }] });
        },
      },
    ]);
  };
  // <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<

  if (loadingUser) {
    return (
      <SafeAreaView style={[styles.container, { alignItems: "center" }]}>
        <ActivityIndicator />
      </SafeAreaView>
    );
  }

  // ——— priprema Image source-a ———
  const showPlaceholder = !profilnaUri || isSvg(profilnaUri) || imageError;

  // za http/https dodaj cb i prebacimo na http ako je lokalni https
  const withCb =
    isHttp(profilnaUri) ? `${profilnaUri}${profilnaUri.includes("?") ? "&" : "?"}cb=${cacheBust}` : profilnaUri;

  const deviceFriendlyUrl = toImageFriendly(withCb); // <<<<<<<<<<<<<< ključna linija

  let imageSource: any;
  if (showPlaceholder) {
    imageSource = require("../assets/images/profilna.png");
  } else if (isFile(deviceFriendlyUrl)) {
    imageSource = { uri: deviceFriendlyUrl };
  } else {
    imageSource = authJwt
      ? { uri: deviceFriendlyUrl, headers: { Authorization: `Bearer ${authJwt}` } }
      : { uri: deviceFriendlyUrl };
  }

  return (
    <ScrollView style={styles.scroll}>
      <SafeAreaView style={styles.container}>
        <Text style={styles.heading}>Profil</Text>

        {/* Profilna */}
        <View style={{ alignItems: "center", marginTop: 30, marginBottom: 20 }}>
          <TouchableOpacity style={styles.avatarPicker} onPress={pickImage} activeOpacity={0.85}>
            <Image
              key={cacheBust}
              source={imageSource}
              style={{ width: 160, height: 160, borderRadius: 80, backgroundColor: "#fff" }}
              resizeMode="cover"
              onError={(e) => {
                console.log("[Account][Image] onError:", e?.nativeEvent);
                setImageError(true);
              }}
            />
          </TouchableOpacity>
        </View>

        <LabeledInput label="Ime*" value={ime} onChangeText={setIme} />
        <LabeledInput label="Prezime*" value={prezime} onChangeText={setPrezime} />
        <LabeledInput label="Telefon*" value={telefon} onChangeText={setTelefon} keyboardType="phone-pad" />
        <LabeledInput label="Email" value={email} onChangeText={() => {}} />

        <TouchableOpacity style={styles.changePasswordButton} onPress={() => setModalVisible(true)}>
          <Text style={styles.changePasswordText}>Promeni lozinku</Text>
        </TouchableOpacity>

        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.confirmButton} onPress={handleSaveProfile} disabled={saving}>
            {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sačuvaj</Text>}
          </TouchableOpacity>

          <TouchableOpacity style={styles.declineButton} onPress={() => (navigation as any).goBack()}>
            <Text style={styles.buttonText}>Otkaži</Text>
          </TouchableOpacity>
        </View>

        {/* DODATO: Odjavi se */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} activeOpacity={0.85}>
          <Text style={styles.buttonText}>Odjavi se</Text>
        </TouchableOpacity>

        <Modal animationType="slide" transparent visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
          <View style={styles.centeredView}>
            <View style={styles.modalView}>
              <Text style={styles.modalTitle}>Promena lozinke</Text>

              <PasswordInput label="Trenutna lozinka" value={currentPassword} onChangeText={setCurrentPassword} />
              <PasswordInput label="Nova lozinka" value={newPassword} onChangeText={setNewPassword} />
              <PasswordInput label="Potvrda nove lozinke" value={confirmPassword} onChangeText={setConfirmPassword} />

              <View style={styles.modalButtonContainer}>
                <TouchableOpacity style={styles.confirmPasswordButton} onPress={handleChangePassword} disabled={changingPass}>
                  {changingPass ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Potvrdi</Text>}
                </TouchableOpacity>
                <TouchableOpacity style={styles.cancelPasswordButton} onPress={() => setModalVisible(false)}>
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
  scroll: { backgroundColor: "#fff" },
  container: { paddingHorizontal: 30, marginTop: 30, backgroundColor: "#fff", flex: 1 },
  heading: { textAlign: "center", fontSize: 28, fontFamily: "Rubik-Semibold", color: "#333333", marginVertical: 24 },
  avatarPicker: {
    width: 160, height: 160, borderRadius: 80, borderWidth: 1.5, borderStyle: "dashed",
    borderColor: "#B8651B", alignItems: "center", justifyContent: "center",
  },
  uploadText: { fontFamily: "Rubik", color: "#B8651B" },
  buttonContainer: { width: "100%", flexDirection: "row", gap: 10, marginTop: 20, marginBottom: 30 },
  confirmButton: { flex: 1, backgroundColor: "#B8651B", paddingVertical: 14, borderRadius: 6, alignItems: "center" },
  declineButton: { flex: 1, backgroundColor: "#333333", paddingVertical: 14, borderRadius: 6, alignItems: "center" },
  buttonText: { color: "#fff", fontFamily: "Rubik-Medium", fontSize: 16 },
  changePasswordButton: { marginTop: 20, paddingVertical: 12, borderWidth: 1, borderColor: "#B8651B", borderRadius: 6, alignItems: "center" },
  changePasswordText: { color: "#B8651B", fontFamily: "Rubik-Medium", fontSize: 16 },
  centeredView: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(0,0,0,0.5)" },
  modalView: {
    margin: 20, backgroundColor: "white", borderRadius: 10, padding: 25, width: "90%",
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4, elevation: 5,
  },
  modalTitle: { fontSize: 20, fontFamily: "Rubik-Medium", marginBottom: 20, textAlign: "center", color: "#333" },
  modalButtonContainer: { flexDirection: "row", gap: 10, marginTop: 20 },
  confirmPasswordButton: { flex: 1, backgroundColor: "#B8651B", paddingVertical: 12, borderRadius: 6, alignItems: "center" },
  cancelPasswordButton: { flex: 1, backgroundColor: "#666", paddingVertical: 12, borderRadius: 6, alignItems: "center" },

  // DODATO: stil za "Odjavi se" (full-width, vizuelno usklađeno)
  logoutButton: { backgroundColor: "#333333", paddingVertical: 14, borderRadius: 6, alignItems: "center", marginBottom: 30 },
});

export default AccountPage;
