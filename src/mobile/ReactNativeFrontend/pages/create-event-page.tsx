import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
  TextInput,
  Alert,
} from "react-native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import PhotoPicker from "../components/create-event-page/PhotoPicker";
import TicketList from "../components/create-event-page/TicketList";
import TicketModal from "../components/create-event-page/TicketModal";
import ScheduleList from "../components/create-event-page/ScheduleList";
import ImagePicker from "expo-image-picker";
import { SafeAreaView } from "react-native-safe-area-context";
import ContentSection from "../components/create-event-page/ContentSection";
import { useNavigation } from "@react-navigation/native";
import { RootStackParamList } from "../navigation/types";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

const CreateEventPage = () => {
  // Glavni image uri
  const [imageUri, setImageUri] = useState("");

  // Osnovni podaci o eventu
  const [form, setForm] = useState({
    naziv: "",
    brojPosetilaca: "",
    opis: "",
    datumPocetka: "",
    datumZavrsetka: "",
    adresa: "",
    grad: "",
    drzava: "",
  });

  type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

  const navigation = useNavigation<NavigationProp>();

  // Kategorije u listi

  const [kategorijaInput, setKategorijaInput] = useState("");
  const [kategorijeList, setKategorijeList] = useState<string[]>([]);

  // Raspored aktivnosti: niz objekata { datum, vreme, aktivnost }
  const [schedule, setSchedule] = useState<
    { datum: string; vreme: string; aktivnost: string }[]
  >([]);

  // Karte - ulaznice: niz objekata { name, price, currency }
  const [karte, setKarte] = useState<
    { name: string; price: string; currency: string }[]
  >([]);

  // Modal za dodavanje karata
  const [isTicketModalVisible, setIsTicketModalVisible] = useState(false);

  // === SADRZAJ: niz objekata sadrzaj, svaki sa tipom, bojom i listom standova ===
  const [sadrzaj, setSadrzaj] = useState<
    {
      tip: string;
      color: string;
      stand: {
        dobavljac: string;
        lokacija: { lat: number; lng: number };
        stavke: { imeStavke: string; kolicinaStavke: string }[];
      }[];
    }[]
  >([]);

  // --- Funkcije za upravljanje formom i podacima ---

  const handlePickImage = (uri: string) => {
    setImageUri(uri);
  };

  const handleChange = (key: string, value: string) => {
    setForm({ ...form, [key]: value });
  };

  // Dodaj novu kategoriju
  const addKategorija = (kategorija: string) => {
    if (kategorija && !kategorijeList.includes(kategorija)) {
      setKategorijeList([...kategorijeList, kategorija]);
    }
  };

  // Dodaj novi sadržaj (tip)
  const addSadrzaj = () => {
    setSadrzaj([...sadrzaj, { tip: "", color: "#B8651B", stand: [] }]);
  };

  const removeSadrzaj = (index: number) => {
    setSadrzaj((prev) => prev.filter((_, i) => i !== index));
  };

  // Funkcija za slanje podataka na backend
  const handleSubmit = async () => {
    if (!imageUri) {
      Alert.alert("Greška", "Molimo odaberite glavnu sliku događaja.");
      return;
    }

    const isRasporedValid = schedule.every(
      (item) => item.datum.trim() && item.vreme.trim() && item.aktivnost.trim()
    );
    if (!isRasporedValid) {
      Alert.alert("Greška", "Molimo popunite sva obavezna polja u rasporedu.");
      return;
    }

    try {
      // Kreiraj JSON objekat sa svim podacima osim slike
      const eventData = {
        name: form.naziv,
        maxPosetilaca: Number(form.brojPosetilaca),
        opis: form.opis,
        datumPocetka: form.datumPocetka,
        datumZavrsetka: form.datumZavrsetka,
        adresa: [
          {
            label: form.adresa,
            koordinateAdrese: { lat: 0, lng: 0 },
          },
        ],
        grad: form.grad,
        drzava: form.drzava,
        kategorije: kategorijeList,
        raspored: schedule,
        karte: karte,
        sadrzaj: sadrzaj,
      };

      const formData = new FormData();

      // Dobij ekstenziju slike iz URI-ja
      const uriParts = imageUri.split(".");
      const fileType = uriParts[uriParts.length - 1].toLowerCase();

      // Pripremi objekat za upload slike (Android/IOS kompatibilno)
      formData.append("Image", {
        uri: imageUri,
        name: `photo.${fileType}`,
        type: `image/${fileType === "jpg" ? "jpeg" : fileType}`,
      } as any);

      // Dodaj ostale podatke kao JSON string
      formData.append("EventData", JSON.stringify(eventData));

      // Uzmi token iz AsyncStorage i prosledi u header
      const token = await AsyncStorage.getItem("token");

      const response = await axios.post(
        "http://192.168.1.5:5081/Events",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      Alert.alert("Uspeh", "Događaj je uspešno kreiran!");
      navigation.navigate("Events");
    } catch (error) {
      console.error("Greška prilikom kreiranja događaja:", error);
      Alert.alert(
        "Greška",
        "Nešto je pošlo po zlu prilikom kreiranja događaja."
      );
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView style={styles.container}>
        <Text style={styles.heading}>Kreirajte događaj</Text>

        <Text style={styles.label}>Naziv događaja</Text>
        <TextInput
          style={styles.input}
          value={form.naziv}
          onChangeText={(v) => handleChange("naziv", v)}
          placeholder="Unesite naziv"
        />

        <Text style={styles.label}>Maksimalan broj posetilaca</Text>
        <TextInput
          style={styles.input}
          value={form.brojPosetilaca}
          onChangeText={(v) => handleChange("brojPosetilaca", v)}
          keyboardType="numeric"
          placeholder="Unesite broj"
        />

        <Text style={styles.label}>Opis</Text>
        <TextInput
          style={[styles.input, { height: 80 }]}
          multiline
          value={form.opis}
          onChangeText={(v) => handleChange("opis", v)}
          placeholder="Unesite opis događaja"
        />

        <Text style={styles.label}>Datum početka</Text>
        <TextInput
          style={styles.input}
          value={form.datumPocetka}
          onChangeText={(v) => handleChange("datumPocetka", v)}
          placeholder="npr. 2025-08-01"
        />

        <Text style={styles.label}>Datum završetka</Text>
        <TextInput
          style={styles.input}
          value={form.datumZavrsetka}
          onChangeText={(v) => handleChange("datumZavrsetka", v)}
          placeholder="npr. 2025-08-03"
        />

        <Text style={styles.label}>Adresa</Text>
        <TextInput
          style={styles.input}
          value={form.adresa}
          onChangeText={(v) => handleChange("adresa", v)}
          placeholder="Unesite adresu"
        />

        <Text style={styles.label}>Grad</Text>
        <TextInput
          style={styles.input}
          value={form.grad}
          onChangeText={(v) => handleChange("grad", v)}
          placeholder="Unesite grad"
        />

        <Text style={styles.label}>Država</Text>
        <TextInput
          style={styles.input}
          value={form.drzava}
          onChangeText={(v) => handleChange("drzava", v)}
          placeholder="Unesite državu"
        />

        <Text style={styles.label}>Kategorije</Text>
        <TextInput
          style={styles.input}
          placeholder="Npr. Muzika"
          value={kategorijaInput}
          onChangeText={setKategorijaInput}
          onSubmitEditing={() => {
            if (kategorijaInput.trim()) {
              addKategorija(kategorijaInput.trim());
              setKategorijaInput(""); // Resetuj unos
            }
          }}
        />

        <View style={styles.kategorijeContainer}>
          {kategorijeList.map((kategorija, index) => (
            <TouchableOpacity
              key={index}
              style={styles.kategorijaBadge}
              onPress={() =>
                Alert.alert(
                  "Ukloni kategoriju",
                  `Da li želite da uklonite kategoriju "${kategorija}"?`,
                  [
                    { text: "Otkaži", style: "cancel" },
                    {
                      text: "Ukloni",
                      style: "destructive",
                      onPress: () => {
                        setKategorijeList((prev) =>
                          prev.filter((_, i) => i !== index)
                        );
                      },
                    },
                  ]
                )
              }
            >
              <Text style={styles.kategorijaText}>{kategorija}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <ScheduleList schedule={schedule} setSchedule={setSchedule} />

        <ContentSection
          sadrzaj={sadrzaj}
          setSadrzaj={setSadrzaj}
          onDeleteSadrzaj={removeSadrzaj}
        />

        <TicketList
          tickets={karte}
          onDelete={(i) => setKarte(karte.filter((_, idx) => idx !== i))}
          onAdd={() => setIsTicketModalVisible(true)}
        />
        <TicketModal
          visible={isTicketModalVisible}
          onClose={() => setIsTicketModalVisible(false)}
          onSave={(ticket) => {
            setKarte([...karte, ticket]);
            setIsTicketModalVisible(false);
          }}
        />

        <PhotoPicker imageUri={imageUri} onPickImage={handlePickImage} />

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
          <Text style={styles.submitBtnText}>Sačuvaj događaj</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
  },
  label: {
    fontWeight: "600",
    marginBottom: 6,
  },
  heading: {
    fontSize: 28,
    fontFamily: "Rubik-Semibold",
    color: "#333333",
    marginVertical: 24,
  },
  input: {
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 6,
    padding: 10,
    marginBottom: 12,
    fontFamily: "Rubik",
  },
  sadrzajBox: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 10,
    marginBottom: 16,
  },
  standBox: {
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 8,
    borderRadius: 8,
    marginBottom: 12,
    marginLeft: 10,
  },
  stavkaRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 6,
  },
  submitBtn: {
    backgroundColor: "#B8651B",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 40,
  },
  submitBtnText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  kategorijeContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 5,
  },

  kategorijaBadge: {
    backgroundColor: "#fff",
    paddingHorizontal: 15,
    paddingVertical: 6,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#B8651B",
    marginRight: 8,
    marginBottom: 8,
  },

  kategorijaText: {
    color: "#B8651B",
    fontSize: 14,
    fontFamily: "Rubik",
  },
});

export default CreateEventPage;
