import React, { useState, useEffect } from "react";
import {
  ScrollView,
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
  TextInput,
  Alert,
  ActivityIndicator,
} from "react-native";
import axios from "axios";
import { API_URL } from "../config";
import AsyncStorage from "@react-native-async-storage/async-storage";
import PhotoPicker from "../components/create-event-page/PhotoPicker";
import TicketList from "../components/create-event-page/TicketList";
import ScheduleList from "../components/create-event-page/ScheduleList";
import { SafeAreaView } from "react-native-safe-area-context";
import ContentSection from "../components/create-event-page/ContentSection";
import { useNavigation, useRoute } from "@react-navigation/native";
import { RootStackParamList } from "../navigation/types";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import DateTimePicker from "@react-native-community/datetimepicker";
import categories from "../data/searchCategories.json";
import cities from "../data/serbianCities.json";
import { Picker } from "@react-native-picker/picker";

type RouteParams = {
  eventId: string;
};

type TicketType = {
  naziv: string;
  cena: number;
  opis: string;
  vaziOd: Date;
  vaziDo: Date;
  maxKolicina: number;
};

const EditEventPage = () => {
  const route = useRoute();
  const { eventId } = route.params as RouteParams;
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  
  const [imageUri, setImageUri] = useState("");
  const [originalImageUri, setOriginalImageUri] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [form, setForm] = useState({
    naziv: "",
    brojPosetilaca: "",
    opis: "",
    datumPocetka: "",
    datumZavrsetka: "",
    adresa: "",
    grad: "",
    drzava: "Srbija",
    organizator: "",
  });

  const [kategorijaInput, setKategorijaInput] = useState("");
  const [kategorijeList, setKategorijeList] = useState<string[]>([]);

  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [tempStartDate, setTempStartDate] = useState(new Date());
  const [tempEndDate, setTempEndDate] = useState(new Date());

  const [schedule, setSchedule] = useState<
    { datum: Date; vreme: Date; aktivnost: string }[]
  >([]);

  const [karte, setKarte] = useState<TicketType[]>([]);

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

  useEffect(() => {
    const fetchEventData = async () => {
      try {
        const token = await AsyncStorage.getItem("token");
        const response = await axios.get(`${API_URL}/Events/${eventId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        const eventData = response.data;
        console.log("COMPLETE API RESPONSE:", JSON.stringify(eventData, null, 2));

        if (eventData.karte && eventData.karte.length > 0) {
          console.log("TICKET DATA STRUCTURE:", JSON.stringify(eventData.karte[0], null, 2));
        }
        
        console.log("Organizator:", eventData.organizator);
        setForm({
          naziv: eventData.name,
          brojPosetilaca: eventData.maxPosetilaca.toString(),
          opis: eventData.opis,
          datumPocetka: eventData.datumPocetka,
          datumZavrsetka: eventData.datumZavrsetka,
          adresa: eventData.adresa[0]?.label || "",
          grad: eventData.grad,
          drzava: eventData.drzava,
          organizator: eventData.owner.name,
        });

        if (eventData.image) {
          const imageUrl = `${API_URL}/${eventData.image}`;
          setImageUri(imageUrl);
          setOriginalImageUri(imageUrl);
        }

        setKategorijeList(eventData.kategorije || []);

        const parsedSchedule = eventData.raspored?.map((item: any) => ({
          datum: new Date(item.datum),
          vreme: new Date(item.vreme),
          aktivnost: item.aktivnost,
        })) || [];
        setSchedule(parsedSchedule);

        const parsedKarte = eventData.karte?.map((karta: any) => ({
          naziv: karta.naziv,
          cena: karta.cena,
          opis: karta.opis,
          vaziOd: new Date(karta.vaziOd),
          vaziDo: new Date(karta.vaziDo),
          maxKolicina: karta.maxKolicina,
        })) || [];
        setKarte(parsedKarte);

        setSadrzaj(eventData.sadrzaj || []);

      } catch (error) {
        console.error("Error fetching event data:", error);
        Alert.alert("Greška", "Došlo je do greške pri učitavanju podataka o događaju");
        navigation.goBack();
      } finally {
        setIsLoading(false);
      }
    };

    fetchEventData();
  }, [eventId]);

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}. ${month}. ${year}.`;
  };

  const handlePickImage = (uri: string) => {
    setImageUri(uri);
  };

  const handleChange = (key: string, value: string | null) => {
    if (value === null) {
      setForm({ ...form, [key]: "" });
    } else {
      setForm({ ...form, [key]: value });
    }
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

  const handleCancel = () => {
    navigation.goBack();
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    const requiredFields = [
      { field: form.naziv, message: "Molimo unesite naziv događaja." },
      { field: form.organizator, message: "Molimo unesite organizatora događaja." },
      {
        field: form.brojPosetilaca,
        message: "Molimo unesite maksimalan broj posetilaca.",
      },
      { field: form.opis, message: "Molimo unesite opis događaja." },
      {
        field: form.datumPocetka,
        message: "Molimo postavite datum početka događaja.",
      },
      {
        field: form.datumZavrsetka,
        message: "Molimo postavite datum završetka događaja.",
      },
      { field: form.adresa, message: "Molimo unesite adresu događaja." },
      { field: form.grad, message: "Molimo unesite grad događaja." },
      { field: form.drzava, message: "Molimo unesite državu događaja." },
    ];

    const missingField = requiredFields.find((item) => !item.field);
    if (missingField) {
      Alert.alert("Greška", missingField.message);
      setIsSubmitting(false);
      return;
    }

    if (!form.datumPocetka || isNaN(new Date(form.datumPocetka).getTime())) {
      Alert.alert("Greška", "Molimo unesite validan datum početka");
      setIsSubmitting(false);
      return;
    }

    if (!form.datumZavrsetka || isNaN(new Date(form.datumZavrsetka).getTime())) {
      Alert.alert("Greška", "Molimo unesite validan datum završetka");
      setIsSubmitting(false);
      return;
    }

    if (karte.length === 0) {
      Alert.alert("Greška", "Molimo dodajte barem jednu vrstu karte.");
      setIsSubmitting(false);
      return;
    }

    if (schedule.length === 0) {
      Alert.alert("Greška", "Molimo dodajte barem jednu aktivnost u raspored.");
      setIsSubmitting(false);
      return;
    }

    if (sadrzaj.length === 0) {
      Alert.alert("Greška", "Molimo dodajte barem jedan sadržaj");
      setIsSubmitting(false);
      return;
    }

    try {
      const updatedEvent = {
        name: form.naziv,
        organizator: form.organizator,
        maxPosetilaca: Number(form.brojPosetilaca),
        adresa: [{ label: form.adresa, koordinateAdrese: { lat: 0, lng: 0 } }],
        opis: form.opis,
        datumPocetka: new Date(form.datumPocetka).toISOString(),
        datumZavrsetka: new Date(form.datumZavrsetka).toISOString(),
        grad: form.grad,
        drzava: form.drzava,
        kategorije: kategorijeList,
        raspored: schedule.map(item => ({
          datum: item.datum.toISOString(),
          vreme: item.vreme.toISOString(),
          aktivnost: item.aktivnost
        })),
        karte: karte.map(karta => ({
          naziv: karta.naziv,
          cena: karta.cena,
          opis: karta.opis,
          vaziOd: karta.vaziOd.toISOString(),
          vaziDo: karta.vaziDo.toISOString(),
          maxKolicina: karta.maxKolicina
        })),
        sadrzaj: sadrzaj
      };

      const token = await AsyncStorage.getItem("token");
      await axios.put(`${API_URL}/Events/${eventId}`, updatedEvent, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        }
      });

      Alert.alert("Uspeh", "Događaj je uspešno ažuriran!");
      navigation.navigate("Events");
    } catch (error: any) {
      console.error("Error updating event:", error);
      Alert.alert(
        "Greška",
        error.response?.data?.message || error.message || "Došlo je do greške prilikom ažuriranja"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#B8651B" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView style={styles.container}>
        <Text style={styles.heading}>Uredi događaj</Text>

        <Text style={styles.label}>Naziv događaja*</Text>
        <TextInput
          style={styles.input}
          value={form.naziv}
          onChangeText={(v) => handleChange("naziv", v)}
          placeholder="Unesite naziv"
        />

        <Text style={styles.label}>Organizator događaja*</Text>
        <TextInput
          style={[styles.input, { backgroundColor: "#f0f0f0", color: "#666" }]}
          value={form.organizator}
          onChangeText={(v) => handleChange("organizator", v)}
          editable={false}

        />

        <Text style={styles.label}>Maksimalan broj posetilaca*</Text>
        <TextInput
          style={styles.input}
          value={form.brojPosetilaca}
          onChangeText={(v) => handleChange("brojPosetilaca", v)}
          keyboardType="numeric"
          placeholder="Unesite broj"
        />

        <Text style={styles.label}>Opis*</Text>
        <TextInput
          style={[styles.input, { textAlignVertical: "top", height: 80 }]}
          multiline
          value={form.opis}
          onChangeText={(v) => handleChange("opis", v)}
          placeholder="Unesite opis događaja"
        />

        <Text style={styles.label}>Datum početka*</Text>
        <TouchableOpacity
          style={styles.dateInput}
          onPress={() => setShowStartDatePicker(true)}
        >
          <Text style={!form.datumPocetka ? styles.placeholderText : {}}>
            {form.datumPocetka
              ? formatDate(form.datumPocetka)
              : "Izaberite datum početka"}
          </Text>
        </TouchableOpacity>
        {showStartDatePicker && (
          <DateTimePicker
            value={tempStartDate}
            mode="date"
            display="default"
            minimumDate={new Date()}
            onChange={(event, selectedDate) => {
              setShowStartDatePicker(false);
              if (event.type === "set" && selectedDate) {
                setTempStartDate(selectedDate);
                handleChange("datumPocetka", selectedDate.toISOString());
              } else {
                handleChange("datumPocetka", null);
              }
            }}
          />
        )}

        <Text style={styles.label}>Datum završetka*</Text>
        <TouchableOpacity
          style={styles.dateInput}
          onPress={() => setShowEndDatePicker(true)}
        >
          <Text style={!form.datumZavrsetka ? styles.placeholderText : {}}>
            {form.datumZavrsetka
              ? formatDate(form.datumZavrsetka)
              : "Izaberite datum završetka"}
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
              if (event.type === "set" && selectedDate) {
                setTempEndDate(selectedDate);
                handleChange("datumZavrsetka", selectedDate.toISOString());
              } else {
                handleChange("datumZavrsetka", null);
              }
            }}
          />
        )}

        <Text style={styles.label}>Adresa*</Text>
        <TextInput
          style={styles.input}
          value={form.adresa}
          onChangeText={(v) => handleChange("adresa", v)}
          placeholder="Unesite adresu"
        />

        <Text style={styles.label}>Grad*</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={form.grad}
            onValueChange={(itemValue) => handleChange("grad", itemValue)}
            style={styles.picker}
          >
            <Picker.Item
              label="Izaberite grad"
              value=""
              style={styles.pickerPlaceholder}
            />
            {cities.map((city, index) => (
              <Picker.Item key={index} label={city} value={city} />
            ))}
          </Picker>
        </View>

        <Text style={styles.label}>Država*</Text>
        <TextInput
          style={[styles.input, { backgroundColor: "#f0f0f0", color: "#666" }]}
          value={form.drzava}
          editable={false}
          placeholder="Srbija"
        />

        <Text style={styles.label}>Kategorije</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={kategorijaInput}
            onValueChange={(itemValue) => {
              setKategorijaInput(itemValue);
              if (itemValue) {
                addKategorija(itemValue);
                setKategorijaInput("");
              }
            }}
            style={styles.picker}
          >
            <Picker.Item
              label="Dodaj kategoriju"
              value=""
              style={styles.pickerPlaceholder}
            />
            {categories
              .filter((category) => !kategorijeList.includes(category))
              .map((category, index) => (
                <Picker.Item key={index} label={category} value={category} />
              ))}
          </Picker>
        </View>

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

        <PhotoPicker imageUri={imageUri} onPickImage={handlePickImage} />

        {form.datumPocetka && form.datumZavrsetka && (
          <>
            <ScheduleList
              schedule={schedule}
              setSchedule={setSchedule}
              eventStart={new Date(form.datumPocetka)}
              eventEnd={new Date(form.datumZavrsetka)}
            />

            <ContentSection
              sadrzaj={sadrzaj}
              setSadrzaj={setSadrzaj}
              onDeleteSadrzaj={removeSadrzaj}
            />

            <TicketList
              karte={karte}
              setKarte={setKarte}
              eventStart={new Date(form.datumPocetka)}
              eventEnd={new Date(form.datumZavrsetka)}
            />
          </>
        )}

        {isSubmitting && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#B8651B" />
          </View>
        )}

        <TouchableOpacity
          style={styles.submitBtn}
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          <Text style={styles.submitBtnText}>
            {isSubmitting ? "Čuvanje..." : "Sačuvaj izmene"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
          <Text style={styles.cancelBtnText}>Otkaži</Text>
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
    fontFamily: "Rubik",
  },
  heading: {
    fontSize: 28,
    fontFamily: "Rubik-Semibold",
    color: "#333333",
    marginVertical: 24,
    textAlign: "left",
  },
  input: {
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 6,
    padding: 10,
    marginBottom: 12,
    fontFamily: "Rubik",
  },
  dateInput: {
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 6,
    padding: 10,
    marginBottom: 12,
    justifyContent: "center",
    height: 40,
  },
  placeholderText: {
    color: "#707070ff",
  },
  invalidInput: {
    borderColor: "#ff0000",
    backgroundColor: "#fff0f0",
  },
  errorText: {
    color: "#ff0000",
    fontSize: 12,
    marginTop: -8,
    marginBottom: 12,
  },
  kategorijeContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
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
  submitBtn: {
    backgroundColor: "#B8651B",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 30,
    marginBottom: 10,
  },
  submitBtnText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
    fontFamily: "Rubik-Medium",
  },
  loadingContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.7)",
    zIndex: 1000,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 6,
    marginBottom: 12,
    overflow: "hidden",
  },
  picker: {
    height: 50,
    width: "100%",
  },
  pickerPlaceholder: {
    color: "#707070ff",
    fontSize: 15,
  },
  cancelBtn: {
    backgroundColor: "#333333",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 40,
  },
  cancelBtnText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
    fontFamily: "Rubik",
  },
});

export default EditEventPage;