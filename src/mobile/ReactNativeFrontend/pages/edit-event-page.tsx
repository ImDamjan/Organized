import React, { useState, useEffect } from "react";
import {
  ScrollView,
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
  TextInput,
  Alert,
  Modal,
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
import { Picker } from "@react-native-picker/picker";
import LocationSearch from "../components/util/LocationSearch";
import StaticMapView from "../components/util/StaticMapView";
import { toLatin } from "../utils/transliteration";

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

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const EditEventPage = () => {
  const route = useRoute();
  const { eventId } = route.params as RouteParams;
  const navigation = useNavigation<NavigationProp>();
  
  const [imageUri, setImageUri] = useState("");
  const [originalImageUri, setOriginalImageUri] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isGeocoding, setIsGeocoding] = useState(false);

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
    koordinate: { lat: 0, lng: 0 }
  });

  const [editTicketModalVisible, setEditTicketModalVisible] = useState(false);
  const [currentTicketIndex, setCurrentTicketIndex] = useState<number | null>(null);
  const [editedTicket, setEditedTicket] = useState<TicketType>({
    naziv: "",
    cena: 0,
    opis: "",
    vaziOd: new Date(),
    vaziDo: new Date(),
    maxKolicina: 0,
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
        nazivStanda: string;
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

        setForm({
          naziv: eventData.name,
          brojPosetilaca: eventData.maxPosetilaca.toString(),
          opis: eventData.opis,
          datumPocetka: eventData.datumPocetka,
          datumZavrsetka: eventData.datumZavrsetka,
          adresa: eventData.adresa[0]?.label || "",
          grad: eventData.grad,
          drzava: eventData.drzava,
          organizator: eventData.organizator,
          koordinate: eventData.adresa[0]?.koordinateAdrese || { lat: 0, lng: 0 }
        });

        if (eventData.eventImage) {
          const imageUrl = `${API_URL}/${eventData.eventImage}`;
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
    return new Date(dateString).toLocaleDateString("sr-RS");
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

  const reverseGeocode = async (lat: number, lng: number): Promise<string> => {
    try {
      setIsGeocoding(true);
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const response = await axios.get(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=sr`,
        {
          headers: {
            'User-Agent': 'EventApp/1.0 (your@email.com)' 
          }
        }
      );
      
      const address = response.data.address;
      const city = address.city || address.town || address.municipality || "";
      return toLatin(city); 
    } catch (error: any) {
      console.error("Reverse geocoding error:", error);
      if (error.response?.status === 403) {
        Alert.alert(
          "Greška", 
          "Previše zahteva u kratkom vremenu. Sačekajte malo pre ponovnog pokušaja."
        );
      }
      return "";
    } finally {
      setIsGeocoding(false);
    }
  };

  const handleLocationFound = async (location: { address: string; lat: number; lng: number; city: string }) => {
    if (!validateAddress(location.address)) {
      Alert.alert(
        "Neispravan format adrese",
        "Molimo unesite adresu u formatu: 'Ulica Broj, Grad'"
      );
      return;
    }

    setForm({
      ...form,
      adresa: location.address, 
      grad: location.city,
      koordinate: {
        lat: location.lat,
        lng: location.lng
      }
    });
  };

  const addKategorija = (kategorija: string) => {
    if (kategorija && !kategorijeList.includes(kategorija)) {
      setKategorijeList([...kategorijeList, kategorija]);
    }
  };

  const addSadrzaj = () => {
    setSadrzaj([...sadrzaj, { tip: "", color: "", stand: [] }]);
  };

  const removeSadrzaj = (index: number) => {
    setSadrzaj((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  const openEditTicketModal = (index: number) => {
    setCurrentTicketIndex(index);
    setEditedTicket(karte[index]);
    setEditTicketModalVisible(true);
  };

  const handleTicketChange = (field: keyof TicketType, value: any) => {
    setEditedTicket(prev => ({ ...prev, [field]: value }));
  };

  const saveTicketChanges = () => {
    if (!editedTicket.naziv || !editedTicket.opis || isNaN(editedTicket.cena) || 
        isNaN(editedTicket.maxKolicina) || !editedTicket.vaziOd || !editedTicket.vaziDo) {
      Alert.alert("Greška", "Molimo popunite sva obavezna polja");
      return;
    }

    if (currentTicketIndex !== null) {
      const updatedTickets = [...karte];
      updatedTickets[currentTicketIndex] = editedTicket;
      setKarte(updatedTickets);
    }
    setEditTicketModalVisible(false);
  };

  const cancelTicketEdit = () => {
    setEditTicketModalVisible(false);
  };

  const handleSubmit = async () => {
    if (isSubmitting || isGeocoding) return;
    setIsSubmitting(true);

    const requiredFields = [
      // Zakomentarišite proveru za sliku dok je funkcionalnost onemogućena
      // { field: imageUri, message: "Molimo odaberite glavnu sliku događaja." },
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

    if (form.koordinate.lat === 0 && form.koordinate.lng === 0) {
      Alert.alert("Greška", "Molimo potvrdite lokaciju pomoću pretrage adrese");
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
      const rasporedZaSlanje = schedule.map((item) => ({
        datum: item.datum.toISOString(),
        vreme: item.vreme.toISOString(),
        aktivnost: item.aktivnost,
      }));

      const karteZaSlanje = karte.map((karta) => ({
        naziv: karta.naziv,
        cena: karta.cena,
        opis: karta.opis,
        vaziOd: karta.vaziOd.toISOString(),
        vaziDo: karta.vaziDo.toISOString(),
        maxKolicina: karta.maxKolicina,
      }));

      const sadrzajArray = sadrzaj.map((item) => ({
        tip: item.tip,
        color: item.color,
        stand: item.stand.map((stand) => ({
          nazivStanda: stand.nazivStanda,
          dobavljac: stand.dobavljac,
          lokacija: stand.lokacija,
          stavke: stand.stavke.map((stavka) => ({
            imeStavke: stavka.imeStavke,
            kolicinaStavke: stavka.kolicinaStavke,
          })),
        })),
      }));

      const finalPayload = {
        name: form.naziv,
        organizator: form.organizator,
        maxPosetilaca: Number(form.brojPosetilaca) || 0,
        adresa: [
          {
            label: form.adresa,
            koordinateAdrese: form.koordinate
          },
        ],
        opis: form.opis,
        datumPocetka: new Date(form.datumPocetka).toISOString(),
        datumZavrsetka: new Date(form.datumZavrsetka).toISOString(),
        grad: form.grad,
        drzava: form.drzava,
        kategorije: kategorijeList,
        raspored: rasporedZaSlanje,
        karte: karteZaSlanje,
        sadrzaj: sadrzajArray,
      };

      console.log('Šaljem ažuriranje:', finalPayload); // Debug log

      const token = await AsyncStorage.getItem("token");
      
      // Koristimo PUT sa JSON podacima umesto FormData
      const response = await axios.put(`${API_URL}/Events/${eventId}`, finalPayload, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        }
      });

      console.log('Odgovor servera:', response.data); // Debug log

      Alert.alert(
        "Uspeh", 
        "Podaci događaja su uspešno ažurirani!" +
        (imageUri !== originalImageUri ? "\n\nNapomena: Slika nije ažurirana (funkcionalnost privremeno onemogućena)" : "")
      );
      
      navigation.navigate("Events");
    } catch (error: any) {
      console.error("Greška pri ažuriranju:", {
        message: error.message,
        response: error.response?.data,
        stack: error.stack
      });
      
      Alert.alert(
        "Greška",
        error.response?.data?.message || error.message || "Došlo je do greške pri ažuriranju"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const validateAddress = (address: string): boolean => {
    const parts = address.split(',');
    if (parts.length < 2) return false;
    
    const streetPart = parts[0].trim();
    const cityPart = parts[1].trim();
    
    if (!streetPart || !cityPart) return false;
    
    const streetWords = streetPart.split(' ');
    if (streetWords.length < 1) return false;
    
    return true;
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
          style={styles.input}
          value={form.organizator}
          onChangeText={(v) => handleChange("organizator", v)}
          placeholder="Unesite organizatora događaja"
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
        <LocationSearch
          value={form.adresa}
          onChangeText={(text) => handleChange("adresa", text)}
          onLocationFound={handleLocationFound}
        />

        {form.koordinate.lat !== 0 && form.koordinate.lng !== 0 && (
          <View style={{ height: 200, marginVertical: 10 }}>
            <StaticMapView 
              center={{ lat: form.koordinate.lat, lng: form.koordinate.lng }}
              markers={[{
                lat: form.koordinate.lat,
                lng: form.koordinate.lng,
                color: "#B8651B"
              }]}
              zoom={15}
            />
          </View>
        )}

        <Text style={styles.label}>Grad*</Text>
        <TextInput
          style={[styles.input, { backgroundColor: "#f0f0f0", color: "#666" }]}
          value={form.grad}
          editable={false}
          placeholder={isGeocoding ? "Pronalazim grad..." : "Grad će biti automatski određen"}
        />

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
              eventLocation={form.koordinate.lat !== 0 ? form.koordinate : undefined}
            />

            <TicketList
              karte={karte}
              setKarte={setKarte}
              eventStart={new Date(form.datumPocetka)}
              eventEnd={new Date(form.datumZavrsetka)}
            />
          </>
        )}

        <Modal
          visible={editTicketModalVisible}
          animationType="slide"
          transparent={true}
          onRequestClose={cancelTicketEdit}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>Izmeni karticu</Text>
              
              <Text style={styles.label}>Naziv karte*</Text>
              <TextInput
                style={styles.input}
                value={editedTicket.naziv}
                onChangeText={(v) => handleTicketChange("naziv", v)}
                placeholder="Unesite naziv"
              />

              <Text style={styles.label}>Cena (RSD)*</Text>
              <TextInput
                style={styles.input}
                value={editedTicket.cena.toString()}
                onChangeText={(v) => handleTicketChange("cena", Number(v))}
                keyboardType="numeric"
                placeholder="Unesite cenu"
              />

              <Text style={styles.label}>Opis*</Text>
              <TextInput
                style={[styles.input, { height: 80, textAlignVertical: "top" }]}
                multiline
                value={editedTicket.opis}
                onChangeText={(v) => handleTicketChange("opis", v)}
                placeholder="Unesite opis"
              />

              <Text style={styles.label}>Važi od*</Text>
              <DateTimePicker
                value={editedTicket.vaziOd}
                mode="date"
                display="default"
                minimumDate={new Date(form.datumPocetka || new Date())}
                onChange={(event, date) => date && handleTicketChange("vaziOd", date)}
              />

              <Text style={styles.label}>Važi do*</Text>
              <DateTimePicker
                value={editedTicket.vaziDo}
                mode="date"
                display="default"
                minimumDate={new Date(editedTicket.vaziOd || form.datumPocetka || new Date())}
                onChange={(event, date) => date && handleTicketChange("vaziDo", date)}
              />

              <Text style={styles.label}>Maksimalna količina*</Text>
              <TextInput
                style={styles.input}
                value={editedTicket.maxKolicina.toString()}
                onChangeText={(v) => handleTicketChange("maxKolicina", Number(v))}
                keyboardType="numeric"
                placeholder="Unesite količinu"
              />

              <View style={styles.modalButtonContainer}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={cancelTicketEdit}
                >
                  <Text style={styles.modalButtonText}>Otkaži</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.saveButton]}
                  onPress={saveTicketChanges}
                >
                  <Text style={styles.modalButtonText}>Sačuvaj</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {(isSubmitting || isGeocoding) && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#B8651B" />
          </View>
        )}

        <TouchableOpacity
          style={styles.submitBtn}
          onPress={handleSubmit}
          disabled={isSubmitting || isGeocoding}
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
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContainer: {
    width: "90%",
    backgroundColor: "white",
    borderRadius: 10,
    padding: 20,
    maxHeight: "80%",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#333",
  },
  modalButtonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  modalButton: {
    padding: 12,
    borderRadius: 5,
    width: "48%",
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#ccc",
  },
  saveButton: {
    backgroundColor: "#B8651B",
  },
  modalButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
});

export default EditEventPage;