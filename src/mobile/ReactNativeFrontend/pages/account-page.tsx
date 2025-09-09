// src/pages/account-page.tsx
import React, { useEffect, useState, useCallback } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Image, Alert, Modal, ActivityIndicator, TextInput,
} from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import LabeledInput from "../components/register-page/LabeledInput";
import PasswordInput from "../components/register-page/PasswordInput";
import * as ImagePicker from "expo-image-picker";
import api from "../api/axios";
import { API_URL } from "../config";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Navbar from "../components/util/Navbar";

type MeResponse = {
  ime: string;
  prezime: string;
  brojTelefona?: string;
  email: string;
  profilna?: string; // npr. "profileImages/xxx.jpeg"
};

const PLACEHOLDER_COLOR = "#8A8A8A";

// Helpers
function titleCaseWords(s: string) {
  return s.toLowerCase().replace(/(^|\s|-)(\p{L})/gu, (m, p1, p2) => p1 + p2.toUpperCase());
}
function sanitizeNameInput(s: string) {
  const cleaned = s.replace(/[^\p{L}\s-]/gu, "").replace(/\s{2,}/g, " ");
  return titleCaseWords(cleaned.trimStart());
}
function isNameValid(s: string) {
  if (!s) return false;
  if (!/^[\p{Lu}]/u.test(s)) return false;
  return /^[\p{L}]+(?:[ -][\p{L}]+)*$/u.test(s);
}
function isEmailValid(s: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}
function isPhoneValid(s: string) {
  const digits = s.replace(/[^\d]/g, "");
  return digits.length >= 6 && digits.length <= 15 && /^[+]?[\d\s-]+$/.test(s);
}

const AccountPage = () => {
  const navigation = useNavigation();

  // profil podaci
  const [ime, setIme] = useState("");
  const [prezime, setPrezime] = useState("");
  const [telefon, setTelefon] = useState("");
  const [email, setEmail] = useState("");

  // profilna
  const [profilnaUri, setProfilnaUri] = useState<string>("");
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

  // ===== NOVČANIK =====
  const [wallet, setWallet] = useState<number>(0);
  const [walletLoading, setWalletLoading] = useState<boolean>(true);
  const [walletModalVisible, setWalletModalVisible] = useState<boolean>(false);
  const [walletBusy, setWalletBusy] = useState<boolean>(false);
  const [amountStr, setAmountStr] = useState<string>("");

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

  const toImageFriendly = (url?: string) => {
    if (!url) return "";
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

      const res = await api.get<MeResponse>("/users/me");
      const d = res.data;

      setIme(d.ime || "");
      setPrezime(d.prezime || "");
      setTelefon(d.brojTelefona || "");
      setEmail(d.email || "");

      const abs = toAbsoluteImageUrl(d.profilna);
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

  // >>> WALLET API
  const fetchWallet = useCallback(async () => {
    setWalletLoading(true);
    try {
      const res = await api.get<{ balance: number }>("/users/wallet");
      setWallet(Number(res.data?.balance ?? 0));
    } catch (e: any) {
      const st = e?.response?.status;
      console.log("[Account] /users/wallet error:", st || e?.message);
      if (st === 401) (navigation as any).navigate("Login");
    } finally {
      setWalletLoading(false);
    }
  }, [navigation]);

  useEffect(() => {
    fetchMe();
    fetchWallet();
  }, [fetchMe, fetchWallet]);

  useFocusEffect(
    useCallback(() => {
      fetchMe();
      fetchWallet();
    }, [fetchMe, fetchWallet])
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
      setProfilnaUri(a.uri);
      setImageError(false);
      setCacheBust(Date.now());
    }
  };

  const refetchMe = async () => {
    try {
      const res = await api.get<MeResponse>("/users/me");
      const abs = toAbsoluteImageUrl(res.data?.profilna);
      setProfilnaUri(abs || "");
      setImageError(false);
      setCacheBust(Date.now());
    } catch (e) {
      console.log("[Account] refetch /users/me error:", e);
    }
  };

  // —— VALIDACIJA POLJA PROFILA ——
  const onImeChange = (v: string) => setIme(sanitizeNameInput(v));
  const onPrezimeChange = (v: string) => setPrezime(sanitizeNameInput(v));
  const onTelefonChange = (v: string) => setTelefon(v.replace(/[^+\d -]/g, "")); // ograniči unos

  const imeValid = isNameValid(ime);
  const prezimeValid = isNameValid(prezime);
  const emailValid = isEmailValid(email);
  const telefonValid = isPhoneValid(telefon);

  const handleSaveProfile = async () => {
    if (!ime.trim() || !prezime.trim() || !telefon.trim()) {
      Alert.alert("Greška", "Ime, prezime i telefon su obavezni.");
      return;
    }
    if (!imeValid || !prezimeValid || !emailValid || !telefonValid) {
      Alert.alert("Greška", "Proverite unos — neka polja nisu ispravno popunjena.");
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
      await refetchMe();
    } catch (e: any) {
      console.log("[Account] save error:", e?.response?.status || e?.message, e?.response?.data);
      const msg = e?.response?.data?.error || e?.response?.data?.greska || e?.response?.data || "Neuspešno čuvanje profila";
      Alert.alert("Greška", typeof msg === "string" ? msg : "Greška pri čuvanju profila");
    } finally { setSaving(false); }
  };

  // === Pravila lozinke (ista kao na RegisterPage) ===
  const longEnough   = newPassword.length >= 7;            // > 6
  const hasLetter    = /[A-Za-z]/.test(newPassword);
  const hasNumber    = /\d/.test(newPassword);
  const hasSymbol    = /[^A-Za-z0-9]/.test(newPassword);
  const passwordValid = longEnough && hasLetter && hasNumber && hasSymbol;

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      Alert.alert("Greška", "Nova lozinka i potvrda se ne poklapaju!");
      return;
    }
    if (!passwordValid) {
      Alert.alert(
        "Greška",
        "Lozinka mora imati najmanje 7 karaktera, bar jedno slovo, bar jedan broj i bar jedan specijalan znak."
      );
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

  // Odjava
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

  // ===== Helpers za novčanik =====
  const parseAmount = (s: string) => {
    const normalized = (s || "").replace(/\s/g, "").replace(",", ".");
    const val = Number(normalized);
    return isNaN(val) ? 0 : val;
  };
  const formatRsd = (v: number) =>
    `${v.toLocaleString("sr-RS", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} RSD`;

  const ensureValidRange = (v: number) => v >= 0.01 && v <= 1_000_000;

  const doWalletCall = async (endpoint: "/users/wallet/add" | "/users/wallet/subtract", amount: number) => {
    setWalletBusy(true);
    try {
      await api.post(endpoint, { Amount: amount });
      await fetchWallet();
      setAmountStr("");
      Alert.alert("Uspeh", endpoint.endsWith("add") ? "Sredstva su dodata." : "Sredstva su skinuta.");
    } catch (e: any) {
      console.log("[Account] wallet action error:", e?.response?.status || e?.message, e?.response?.data);
      const msg =
        e?.response?.data?.message ||
        e?.response?.data ||
        e?.message ||
        (endpoint.endsWith("add") ? "Dodavanje nije uspelo." : "Nema dovoljno sredstava.");
      Alert.alert("Greška", String(msg));
    } finally {
      setWalletBusy(false);
    }
  };

  const handleAddFunds = async () => {
    const amt = parseAmount(amountStr);
    if (!ensureValidRange(amt)) {
      Alert.alert("Greška", "Iznos mora biti između 0.01 i 1,000,000 RSD.");
      return;
    }
    await doWalletCall("/users/wallet/add", amt);
  };

  const handleSubtractFunds = async () => {
    const amt = parseAmount(amountStr);
    if (!ensureValidRange(amt)) {
      Alert.alert("Greška", "Iznos mora biti između 0.01 i 1,000,000 RSD.");
      return;
    }
    if (amt > wallet) {
      Alert.alert("Greška", "Nema dovoljno sredstava.");
      return;
    }
    await doWalletCall("/users/wallet/subtract", amt);
  };

  if (loadingUser) {
    return (
      <SafeAreaView style={[styles.containerRoot, { alignItems: "center", justifyContent: "center" }]}>
        <ActivityIndicator />
      </SafeAreaView>
    );
  }

  const showPlaceholder = !profilnaUri || isSvg(profilnaUri) || imageError;
  const withCb = isHttp(profilnaUri) ? `${profilnaUri}${profilnaUri.includes("?") ? "&" : "?"}cb=${cacheBust}` : profilnaUri;
  const deviceFriendlyUrl = toImageFriendly(withCb);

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
    <SafeAreaView style={styles.containerRoot}>
      {/* CONTENT */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent} // paddingBottom zbog Navbar-a
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.container}>
          {/* Header red: levo naslov, desno novčanik */}
          <View style={styles.headerRow}>
            <Text style={styles.heading}>Profil</Text>

            <TouchableOpacity
              style={styles.walletChip}
              onPress={() => { setWalletModalVisible(true); }}
              activeOpacity={0.85}
            >
              <Text style={styles.walletChipLabel}>Novčanik</Text>
              <Text style={styles.walletChipAmount}>
                {walletLoading ? "…" : formatRsd(wallet)}
              </Text>
            </TouchableOpacity>
          </View>

          {/* === VRAĆENO: Upload/Preview profilne slike === */}
          <View style={{ alignItems: "center", marginBottom: 20 }}>
            <TouchableOpacity onPress={pickImage} activeOpacity={0.85}>
              <View style={styles.avatarPicker}>
                <Image
                  source={imageSource}
                  style={{ width: 152, height: 152, borderRadius: 76 }}
                  onError={() => setImageError(true)}
                  resizeMode="cover"
                />
              </View>
            </TouchableOpacity>
            <TouchableOpacity onPress={pickImage} activeOpacity={0.8} style={{ marginTop: 8 }}>
              <Text style={styles.uploadText}>
                {showPlaceholder ? "Otpremi profilnu" : "Promeni profilnu"}
              </Text>
            </TouchableOpacity>
          </View>
          {/* ============================================== */}

          {/* Ime/Prezime/Telefon/Email sa validacijom */}
          <LabeledInput
            label="Ime*"
            value={ime}
            onChangeText={onImeChange}
            placeholder="Unesite ime"
          />
          {ime.length > 0 && !imeValid && (
            <Text style={styles.errorText}>Samo slova, prvo slovo veliko (dozvoljen razmak i -).</Text>
          )}

          <LabeledInput
            label="Prezime*"
            value={prezime}
            onChangeText={onPrezimeChange}
            placeholder="Unesite prezime"
          />
          {prezime.length > 0 && !prezimeValid && (
            <Text style={styles.errorText}>Samo slova, prvo slovo veliko (dozvoljen razmak i -).</Text>
          )}

          <LabeledInput
            label="Telefon*"
            value={telefon}
            onChangeText={onTelefonChange}
            keyboardType="phone-pad"
            placeholder="Unesite telefon"
          />
          {telefon.length > 0 && !telefonValid && (
            <Text style={styles.errorText}>Dozvoljeni su +, cifre, razmaci i crtice (6–15 cifara).</Text>
          )}

          {/* EMAIL: read-only */}
          <LabeledInput
            label="Email"
            value={email}
            onChangeText={() => {}}
            editable={false}
            selectTextOnFocus={false}
            placeholder="Email"
          />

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

          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} activeOpacity={0.85}>
            <Text style={styles.buttonText}>Odjavi se</Text>
          </TouchableOpacity>
        </View>

        {/* Modal: promena lozinke */}
        <Modal animationType="slide" transparent visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
          <View style={styles.centeredView}>
            <View style={styles.modalView}>
              <Text style={styles.modalTitle}>Promena lozinke</Text>

              <PasswordInput
                label="Trenutna lozinka"
                value={currentPassword}
                onChangeText={setCurrentPassword}
                placeholder="Unesite trenutnu lozinku"
              />
              <PasswordInput
                label="Nova lozinka"
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="Unesite novu lozinku"
              />

              {/* Checklist */}
              {newPassword.length > 0 && (
                <View style={{ marginTop: 6, marginLeft: 12, marginBottom: 8 }}>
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

              <PasswordInput
                label="Potvrda nove lozinke"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Ponovite novu lozinku"
              />
              {confirmPassword.length > 0 && newPassword !== confirmPassword && (
                <Text style={styles.errorText}>Lozinke se ne poklapaju!</Text>
              )}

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

        {/* Modal: novčanik */}
        <Modal
          animationType="fade"
          transparent
          visible={walletModalVisible}
          onRequestClose={() => setWalletModalVisible(false)}
        >
          <View style={styles.centeredView}>
            <View style={styles.walletModal}>
              <Text style={styles.modalTitle}>Novčanik</Text>

              {/* Sekcija: stanje */}
              <View style={styles.sectionCard}>
                <Text style={styles.sectionLabel}>Trenutno stanje</Text>
                <Text style={styles.balanceValue}>
                  {walletLoading ? "…" : formatRsd(wallet)}
                </Text>
              </View>

              {/* Sekcija: iznos */}
              <View style={styles.sectionCard}>
                <Text style={styles.sectionLabel}>Iznos transakcije</Text>
                <View style={styles.amountRow}>
                  <View style={styles.amountPrefixBox}>
                    <Text style={styles.amountPrefixText}>RSD</Text>
                  </View>
                  <TextInput
                    value={amountStr}
                    onChangeText={setAmountStr}
                    placeholder="0.00"
                    placeholderTextColor={PLACEHOLDER_COLOR}
                    keyboardType="decimal-pad"
                    style={styles.amountInput}
                  />
                </View>
                <Text style={styles.helperText}>Unesite iznos (0.01 – 1,000,000)</Text>
              </View>

              {/* Akcije */}
              <View style={styles.modalButtonContainer}>
                <TouchableOpacity
                  style={[styles.walletActionBtn, styles.primaryBtn, walletBusy && styles.btnDisabled]}
                  onPress={handleAddFunds}
                  disabled={walletBusy}
                  activeOpacity={0.85}
                >
                  {walletBusy ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryBtnText}>Dodaj</Text>}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.walletActionBtn, styles.outlineBtn, walletBusy && styles.btnDisabledOutline]}
                  onPress={handleSubtractFunds}
                  disabled={walletBusy}
                  activeOpacity={0.85}
                >
                  {walletBusy ? <ActivityIndicator /> : <Text style={styles.outlineBtnText}>Skini</Text>}
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.closeModalBtn}
                onPress={() => setWalletModalVisible(false)}
                activeOpacity={0.85}
              >
                <Text style={styles.closeModalText}>Zatvori</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </ScrollView>

      {/* FIXED NAVBAR (mora biti SIBLING ScrollView-a) */}
      <Navbar />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  containerRoot: { flex: 1, backgroundColor: "#fff" },

  scroll: { flex: 1, backgroundColor: "#fff" },
  scrollContent: { paddingBottom: 80 }, // prostor za bottom bar

  container: { paddingHorizontal: 30, marginTop: 30, backgroundColor: "#fff" },

  // Header red sa novčanik čipom
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  heading: { textAlign: "left", fontSize: 28, fontFamily: "Rubik-Semibold", color: "#333333", marginVertical: 24 },

  walletChip: {
    backgroundColor: "#FAF4EF",
    borderWidth: 1,
    borderColor: "#E8D9C8",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    alignItems: "flex-end",
  },
  walletChipLabel: { fontFamily: "Rubik-Medium", color: "#5D4037", fontSize: 12 },
  walletChipAmount: { fontFamily: "Rubik-Semibold", color: "#B8651B", fontSize: 14 },

  // —— profilna (vraćeno) ——
  avatarPicker: {
    width: 160, height: 160, borderRadius: 80, borderWidth: 1.5, borderStyle: "dashed",
    borderColor: "#B8651B", alignItems: "center", justifyContent: "center",
    overflow: "hidden",
  },
  uploadText: { fontFamily: "Rubik-Medium", color: "#B8651B" },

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

  // Modal novčanik
  walletModal: {
    margin: 20,
    backgroundColor: "white",
    borderRadius: 12,
    padding: 24,
    width: "92%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },

  // kartice u modalu (stanje, iznos)
  sectionCard: {
    backgroundColor: "#FAF4EF",
    borderWidth: 1,
    borderColor: "#E8D9C8",
    borderRadius: 12,
    padding: 14,
    marginTop: 12,
  },

  sectionLabel: {
    fontFamily: "Rubik-Medium",
    color: "#5D4037",
    fontSize: 12,
    marginBottom: 6,
  },

  balanceValue: {
    textAlign: "left",
    fontFamily: "Rubik-Semibold",
    color: "#333",
    fontSize: 28,
    marginTop: 2,
  },

  // unos iznosa
  amountRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E8D9C8",
    borderRadius: 10,
    backgroundColor: "#fff",
    paddingHorizontal: 10,
    paddingVertical: 8,
  },

  amountPrefixBox: {
    backgroundColor: "#FAF4EF",
    borderWidth: 1,
    borderColor: "#E8D9C8",
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginRight: 8,
  },

  amountPrefixText: {
    fontFamily: "Rubik-Medium",
    color: "#5D4037",
    fontSize: 12,
  },

  amountInput: {
    flex: 1,
    fontFamily: "Rubik-Medium",
    fontSize: 18,
    color: "#333",
  },

  helperText: {
    textAlign: "left",
    color: "#666",
    fontFamily: "Rubik",
    marginTop: 8,
  },

  // dugmad
  walletActionBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 6,
    alignItems: "center",
  },

  primaryBtn: {
    backgroundColor: "#B8651B",
  },

  primaryBtnText: {
    color: "#fff",
    fontFamily: "Rubik-Medium",
    fontSize: 16,
  },

  outlineBtn: {
    borderWidth: 1,
    borderColor: "#B8651B",
    backgroundColor: "transparent",
  },

  outlineBtnText: {
    color: "#B8651B",
    fontFamily: "Rubik-Medium",
    fontSize: 16,
  },

  btnDisabled: { opacity: 0.7 },
  btnDisabledOutline: { opacity: 0.7 },

  // “Zatvori”
  closeModalBtn: {
    marginTop: 12,
    alignItems: "center",
    paddingVertical: 10,
  },
  closeModalText: {
    color: "#333333",
    fontFamily: "Rubik-Medium",
    fontSize: 16,
  },

  // “Odjavi se”
  logoutButton: { backgroundColor: "#333333", paddingVertical: 14, borderRadius: 6, alignItems: "center", marginBottom: 30 },

  // poruke greške
  errorText: { color: "red", fontSize: 12, fontFamily: "Rubik", marginTop: -6, marginBottom: 10, marginLeft: 12 },

  // checklist lozinke
  reqItem: { fontSize: 12, fontFamily: "Rubik", marginTop: 2 },
  reqOk: { color: "green" },
  reqBad: { color: "#999" },
});

export default AccountPage;
