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
import { SafeAreaView } from "react-native-safe-area-context";
import ContentSection from "../components/create-event-page/ContentSection";
import { useNavigation } from "@react-navigation/native";
import { RootStackParamList } from "../navigation/types";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import DateTimePicker from "@react-native-community/datetimepicker";

const CreateEventPage = () => {
  const [imageUri, setImageUri] = useState("");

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

  type TicketType = {
    naziv: string;
    cena: number;
    opis: string;
    vaziOd: Date;
    vaziDo: Date;
    maxKolicina: number;
  };

  type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

  const navigation = useNavigation<NavigationProp>();

  const [kategorijaInput, setKategorijaInput] = useState("");
  const [kategorijeList, setKategorijeList] = useState<string[]>([]);

  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [tempStartDate, setTempStartDate] = useState(new Date());
  const [tempEndDate, setTempEndDate] = useState(new Date());

  const [schedule, setSchedule] = useState<
    { datum: string; vreme: string; aktivnost: string }[]
  >([]);

  const [karte, setKarte] = useState<TicketType[]>([]);

  const [isTicketModalVisible, setIsTicketModalVisible] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const convertDatesToISO = (tickets: TicketType[]) => {
    return tickets.map((ticket) => ({
      ...ticket,
      vaziOd: ticket.vaziOd.toISOString(),
      vaziDo: ticket.vaziDo.toISOString(),
    }));
  };

  const handlePickImage = (uri: string) => {
    setImageUri(uri);
  };

  const handleChange = (key: string, value: string) => {
    setForm({ ...form, [key]: value });
  };

  const addKategorija = (kategorija: string) => {
    if (kategorija && !kategorijeList.includes(kategorija)) {
      setKategorijeList([...kategorijeList, kategorija]);
    }
  };

  const addSadrzaj = () => {
    setSadrzaj([...sadrzaj, { tip: "", color: "#B8651B", stand: [] }]);
  };

  const removeSadrzaj = (index: number) => {
    setSadrzaj((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    if (!imageUri) {
      Alert.alert("Greška", "Molimo odaberite glavnu sliku događaja.");
      setIsSubmitting(false);
      return;
    }

    try {
      // 1. Priprema sadržaja - identično web verziji
      const sadrzajArray = sadrzaj.map((item) => ({
        tip: item.tip,
        color: item.color,
        stand: item.stand.map((stand) => ({
          dobavljac: stand.dobavljac,
          lokacija: stand.lokacija,
          stavke: stand.stavke.map((stavka) => ({
            imeStavke: stavka.imeStavke,
            kolicinaStavke: stavka.kolicinaStavke,
          })),
        })),
      }));

      // 2. Priprema karata - identično web verziji
      const karteZaSlanje = karte.map((karta) => ({
        naziv: karta.naziv,
        cena: karta.cena,
        opis: karta.opis,
        vaziOd: karta.vaziOd.toISOString(), // ISO format kao u webu
        vaziDo: karta.vaziDo.toISOString(), // ISO format kao u webu
        maxKolicina: karta.maxKolicina,
      }));

      // 3. Formiranje finalnog payload-a - identično web verziji
      const finalPayload = {
        Name: form.naziv,
        maxPosetilaca: Number(form.brojPosetilaca) || 0,
        adresa: [
          {
            label: form.adresa,
            koordinateAdrese: { lat: 0, lng: 0 }, // Dodajte stvarne koordinate ako ih imate
          },
        ],
        opis: form.opis,
        datumPocetka: form.datumPocetka
          ? new Date(form.datumPocetka).toISOString()
          : "",
        datumZavrsetka: form.datumZavrsetka
          ? new Date(form.datumZavrsetka).toISOString()
          : "",
        grad: form.grad,
        drzava: form.drzava,
        kategorije: kategorijeList,
        raspored: schedule,
        karte: karteZaSlanje,
        sadrzaj: sadrzajArray,
      };

      // 4. Kreiranje FormData - identično web verziji
      const formData = new FormData();
      const uriParts = imageUri.split(".");
      const fileType = uriParts[uriParts.length - 1].toLowerCase();

      formData.append("Image", {
        uri: imageUri,
        name: `photo.${fileType}`,
        type: `image/${fileType === "jpg" ? "jpeg" : fileType}`,
      } as any);

      formData.append("EventData", JSON.stringify(finalPayload));

      // 5. Slanje zahteva - identično web verziji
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
      Alert.alert("Greška", "Došlo je do greške prilikom kreiranja događaja");
    } finally {
      setIsSubmitting(false);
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
        <TouchableOpacity 
          style={styles.dateInput}
          onPress={() => setShowStartDatePicker(true)}
        >
          <Text>
            {form.datumPocetka ? new Date(form.datumPocetka).toLocaleDateString() : "Izaberite datum početka"}
          </Text>
        </TouchableOpacity>
        {showStartDatePicker && (
          <DateTimePicker
            value={tempStartDate}
            mode="date"
            display="default"
            onChange={(event, selectedDate) => {
              setShowStartDatePicker(false);
              if (selectedDate) {
                setTempStartDate(selectedDate);
                handleChange("datumPocetka", selectedDate.toISOString());
              }
            }}
          />
        )}

        <Text style={styles.label}>Datum završetka</Text>
        <TouchableOpacity 
          style={styles.dateInput}
          onPress={() => setShowEndDatePicker(true)}
        >
          <Text>
            {form.datumZavrsetka ? new Date(form.datumZavrsetka).toLocaleDateString() : "Izaberite datum završetka"}
          </Text>
        </TouchableOpacity>
        {showEndDatePicker && (
          <DateTimePicker
            value={tempEndDate}
            mode="date"
            display="default"
            minimumDate={new Date(form.datumPocetka || new Date())}
            onChange={(event, selectedDate) => {
              setShowEndDatePicker(false);
              if (selectedDate) {
                setTempEndDate(selectedDate);
                handleChange("datumZavrsetka", selectedDate.toISOString());
              }
            }}
          />
        )}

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
              setKategorijaInput("");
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

        <TicketList karte={karte} setKarte={setKarte} />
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
  dateInput: {
    borderWidth: 1,
    borderColor: '#aaa',
    borderRadius: 6,
    padding: 10,
    marginBottom: 12,
    justifyContent: 'center',
    height: 40,
  },
});

export default CreateEventPage;
