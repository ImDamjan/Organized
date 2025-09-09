import React, { useState } from "react";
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
  Platform,
  useColorScheme,
} from "react-native";
import api from "../api/axios";
import { API_URL } from "../config";
import AsyncStorage from "@react-native-async-storage/async-storage";
import PhotoPicker from "../components/create-event-page/PhotoPicker";
import TicketList from "../components/create-event-page/TicketList";
import ScheduleList from "../components/create-event-page/ScheduleList";
import { SafeAreaView } from "react-native-safe-area-context";
import ContentSection from "../components/create-event-page/ContentSection";
import { useNavigation } from "@react-navigation/native";
import { RootStackParamList } from "../navigation/types";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import DateTimePicker from "@react-native-community/datetimepicker";
import categories from "../data/searchCategories.json";
import { Picker } from "@react-native-picker/picker";
import LocationSearch from "../components/util/LocationSearch";
import StaticMapView from "../components/util/StaticMapView";
import { toLatin } from "../utils/transliteration";
import Markdown from "react-native-markdown-display";

// Uniformna boja placeholdera (fiksna, ne zavisi od teme)
const PLACEHOLDER_COLOR = "#8A8A8A";

/* =========================
   VALIDACIJA SADRŽAJA
   ========================= */
// samo slova (uklj. dijakritike) i razmaci
const RE_SAMO_SLOVA = /^[\p{L}\s]+$/u;
// slova, brojevi, razmaci i uobičajeni znakovi (escape-ovana kosa crta)
const RE_NAZIV_ILI_DOBAVLJAC = /^[\p{L}\p{N}\s.,\-_\/&()#+!?:;'"@%]*$/u;
// samo cifre (ceo broj >= 0)
const RE_SAMO_CIFRE = /^\d+$/;

type SadrzajVM = {
  tip: string;
  color: string;
  stand: {
    nazivStanda: string;
    dobavljac: string;
    lokacija: { lat: number; lng: number };
    stavke: { imeStavke: string; kolicinaStavke: string }[];
  }[];
};

function validateSadrzajForSubmit(
  sadrzaj: SadrzajVM[]
): { ok: true } | { ok: false; message: string } {
  if (!sadrzaj) {
    return { ok: false, message: "Molimo dodajte barem jedan sadržaj." };
  }

  // helperi
  const isEmptyStr = (s?: string) => !s || !s.trim();
  const lokacijaIsZero = (lok?: { lat: number; lng: number }) =>
    !lok || (lok.lat === 0 && lok.lng === 0);

  const stavkaTouched = (st?: { imeStavke: string; kolicinaStavke: string }) =>
    !!(st && (!isEmptyStr(st.imeStavke) || !isEmptyStr(st.kolicinaStavke)));

  const standTouched = (stand: SadrzajVM["stand"][number]) => {
    // Ako je štand uopšte prisutan u listi, smatramo da je "započet".
    // Dodatno, gledamo i polja za svaki slučaj.
    if (stand == null) return false;
    if (!isEmptyStr(stand.nazivStanda)) return true;
    if (!isEmptyStr(stand.dobavljac)) return true;
    if (!lokacijaIsZero(stand.lokacija)) return true;
    if (stand.stavke && stand.stavke.length > 0) return true;
    return false;
  };

  let imaValidnoPopunjenSadrzaj = false;

  for (let si = 0; si < sadrzaj.length; si++) {
    const item = sadrzaj[si];
    const tipSet = !isEmptyStr(item.tip);
    const imaStandova = !!item.stand && item.stand.length > 0;
    const imaBoju = !isEmptyStr(item.color);

    // potpuno prazan red (nema tipa, boje ni štandova) — ignorišemo
    if (!tipSet && !imaStandova && !imaBoju) continue;

    // ako ima štandova ili boje, a nema tipa → tražimo tip
    if (!tipSet && (imaStandova || imaBoju)) {
      return { ok: false, message: `Unesite "Tip sadržaja" (sadržaj #${si + 1}).` };
    }

    // odavde: TIP JE POSTAVLJEN → bar jedan štand obavezno
    if (tipSet) {
      if (!imaStandova) {
        return {
          ok: false,
          message: `Dodajte barem jedan štand (sadržaj #${si + 1}).`,
        };
      }
    }

    // imamo tip → ovaj sadržaj računamo kao "popunjen" (pod uslovom da prođe štand validacija)
    imaValidnoPopunjenSadrzaj = true;

    // štandovi: ako je ijedan "započet", mora sve da bude popunjeno + validno
    for (let ti = 0; ti < item.stand.length; ti++) {
      const stand = item.stand[ti];

      if (!standTouched(stand)) {
        // Ako iz nekog razloga "prazan" štand postoji (teorijski), tražimo da se popuni ili ukloni.
        return {
          ok: false,
          message: `Popunite ili uklonite prazan štand (sadržaj #${si + 1}, štand #${ti + 1}).`,
        };
      }

      // naziv štanda
      if (isEmptyStr(stand.nazivStanda)) {
        return {
          ok: false,
          message: `Polje "Naziv štanda" je obavezno (sadržaj #${si + 1}, štand #${ti + 1}).`,
        };
      }
      if (!RE_NAZIV_ILI_DOBAVLJAC.test(stand.nazivStanda!.trim())) {
        return {
          ok: false,
          message: `U "Naziv štanda" su dozvoljeni slova, brojevi i standardni znakovi (sadržaj #${si + 1}, štand #${ti + 1}).`,
        };
      }

      // dobavljač
      if (isEmptyStr(stand.dobavljac)) {
        return {
          ok: false,
          message: `Polje "Dobavljač" je obavezno (sadržaj #${si + 1}, štand #${ti + 1}).`,
        };
      }
      if (!RE_NAZIV_ILI_DOBAVLJAC.test(stand.dobavljac!.trim())) {
        return {
          ok: false,
          message: `U "Dobavljač" su dozvoljeni slova, brojevi i standardni znakovi (sadržaj #${si + 1}, štand #${ti + 1}).`,
        };
      }

      // lokacija
      if (lokacijaIsZero(stand.lokacija)) {
        return {
          ok: false,
          message: `Odaberite lokaciju na mapi (sadržaj #${si + 1}, štand #${ti + 1}).`,
        };
      }

      // stavke: bar jedna, i svaka kompletna
      if (!stand.stavke || stand.stavke.length === 0) {
        return {
          ok: false,
          message: `Dodajte barem jednu stavku (sadržaj #${si + 1}, štand #${ti + 1}).`,
        };
      }

      for (let k = 0; k < stand.stavke.length; k++) {
        const st = stand.stavke[k];
        const touched = stavkaTouched(st);

        if (!touched) {
          return {
            ok: false,
            message: `Popunite ili uklonite praznu stavku (sadržaj #${si + 1}, štand #${ti + 1}, stavka #${k + 1}).`,
          };
        }

        if (isEmptyStr(st.imeStavke)) {
          return {
            ok: false,
            message: `Polje "Ime stavke" je obavezno (sadržaj #${si + 1}, štand #${ti + 1}, stavka #${k + 1}).`,
          };
        }
        if (!RE_SAMO_SLOVA.test(st.imeStavke!.trim())) {
          return {
            ok: false,
            message: `U "Ime stavke" dozvoljena su samo slova (sadržaj #${si + 1}, štand #${ti + 1}, stavka #${k + 1}).`,
          };
        }

        if (isEmptyStr(st.kolicinaStavke)) {
          return {
            ok: false,
            message: `Polje "Količina" je obavezno (sadržaj #${si + 1}, štand #${ti + 1}, stavka #${k + 1}).`,
          };
        }
        if (!RE_SAMO_CIFRE.test(st.kolicinaStavke!.trim())) {
          return {
            ok: false,
            message: `Polje "Količina" mora sadržati samo cifre (sadržaj #${si + 1}, štand #${ti + 1}, stavka #${k + 1}).`,
          };
        }
      }
    }
  }

  // ako ni jedan sadržaj sa unetim tipom ne postoji
  if (!imaValidnoPopunjenSadrzaj) {
    return { ok: false, message: "Molimo dodajte i popunite barem jedan sadržaj." };
  }

  return { ok: true };
}


const CreateEventPage = () => {
  const [imageUri, setImageUri] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [mapInteracting, setMapInteracting] = useState(false);
  const [locationInteracting, setLocationInteracting] = useState(false); // NEW

  const [form, setForm] = useState({
    naziv: "",
    opis: "",
    datumPocetka: "",
    datumZavrsetka: "",
    adresa: "",
    grad: "",
    drzava: "Srbija",
    organizator: "",
    koordinate: { lat: 0, lng: 0 },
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

  const [editTicketModalVisible, setEditTicketModalVisible] = useState(false);
  const [currentTicketIndex, setCurrentTicketIndex] = useState<number | null>(
    null
  );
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

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("sr-RS");
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("sr-RS", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handlePickImage = (uri: string) => setImageUri(uri);

  const handleChange = (key: string, value: string | null) => {
    setForm((prev) => ({ ...prev, [key]: value ?? "" }));
  };

  const handleLocationFound = async (location: {
    address: string;
    lat: number;
    lng: number;
    city: string;
  }) => {
    if (!validateAddress(location.address)) {
      Alert.alert(
        "Neispravan format adrese",
        "Molimo unesite adresu u formatu: 'Ulica, Grad'"
      );
      return;
    }
    setForm((prev) => ({
      ...prev,
      adresa: location.address,
      grad: location.city,
      koordinate: { lat: location.lat, lng: location.lng },
    }));
  };

  const addKategorija = (kategorija: string) => {
    if (kategorija && !kategorijeList.includes(kategorija)) {
      setKategorijeList([...kategorijeList, kategorija]);
    }
  };

  const addSadrzaj = () =>
    setSadrzaj([...sadrzaj, { tip: "", color: "", stand: [] }]);
  const removeSadrzaj = (index: number) =>
    setSadrzaj((prev) => prev.filter((_, i) => i !== index));
  const handleCancel = () => navigation.goBack();
  const openEditTicketModal = (index: number) => {
    setCurrentTicketIndex(index);
    setEditedTicket(karte[index]);
    setEditTicketModalVisible(true);
  };
  const handleTicketChange = (field: keyof TicketType, value: any) =>
    setEditedTicket((prev) => ({ ...prev, [field]: value }));

  const saveTicketChanges = () => {
    if (
      !editedTicket.naziv ||
      !editedTicket.opis ||
      isNaN(editedTicket.cena) ||
      isNaN(editedTicket.maxKolicina) ||
      !editedTicket.vaziOd ||
      !editedTicket.vaziDo
    ) {
      Alert.alert("Greška", "Molimo popunite sva obavezna polja");
      return;
    }
    if (currentTicketIndex !== null) {
      const updated = [...karte];
      updated[currentTicketIndex] = editedTicket;
      setKarte(updated);
    }
    setEditTicketModalVisible(false);
  };
  const cancelTicketEdit = () => setEditTicketModalVisible(false);

  const formatYMD = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  const formatHM = (d: Date) => {
    const h = String(d.getHours()).padStart(2, "0");
    const m = String(d.getMinutes()).padStart(2, "0");
    return `${h}:${m}`;
  };

  const handleSubmit = async () => {
    if (isSubmitting || isGeocoding) return;
    setIsSubmitting(true);

    // ——— Glavna forma: obavezna polja ———
    const requiredFields = [
      { field: imageUri, message: "Molimo odaberite glavnu sliku događaja." },
      { field: form.naziv, message: "Molimo unesite naziv događaja." },
      {
        field: form.organizator,
        message: "Molimo unesite organizatora događaja.",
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

    // ——— Dodatne provere ———
    const titleLen = form.naziv.trim().length;
    if (titleLen < 3 || titleLen > 50) {
      Alert.alert(
        "Greška",
        "Naziv događaja mora imati između 3 i 50 karaktera."
      );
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

    // ——— Sadržaj/štandovi/stavke: obavezno + regex ———
    if (sadrzaj.length === 0) {
      Alert.alert("Greška", "Molimo dodajte barem jedan sadržaj");
      setIsSubmitting(false);
      return;
    }
    const val = validateSadrzajForSubmit(sadrzaj as any);
    if (!val.ok) {
      Alert.alert("Greška", val.message);
      setIsSubmitting(false);
      return;
    }

    try {
      const rasporedZaSlanje = schedule.map((item) => ({
        datum: formatYMD(item.datum),
        vreme: formatHM(item.vreme),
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

      const maxPosetilaca = karte.reduce((sum, t) => sum + t.maxKolicina, 0);

      const finalPayload = {
        name: form.naziv,
        organizator: form.organizator,
        maxPosetilaca: maxPosetilaca,
        adresa: [
          {
            label: form.adresa,
            koordinateAdrese: form.koordinate,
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

      const formData = new FormData();
      const fileType = imageUri.split(".").pop()?.toLowerCase() || "jpg";
      formData.append("Image", {
        uri: imageUri,
        name: `photo.${fileType}`,
        type: `image/${fileType === "jpg" ? "jpeg" : fileType}`,
      } as any);
      formData.append("EventData", JSON.stringify(finalPayload));

      await api.post("/Events", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      Alert.alert("Uspeh", "Događaj je uspešno kreiran!");
      navigation.reset({
        index: 0,
        routes: [{ name: "Events" }],
      });
    } catch (error: any) {
      console.error("Error creating event:", error);
      Alert.alert(
        "Greška",
        error.response?.data?.message || error.message || "Došlo je do greške"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const validateAddress = (address: string): boolean => {
    const parts = address.split(",");
    if (parts.length < 2) return false;
    const street = parts[0].trim();
    const city = parts[1].trim();
    return !!street && !!city;
  };

  // >>> DODATO: inverzne boje prema sistemskoj temi, Kategorije Picker
  const scheme = useColorScheme(); // 'light' | 'dark' | null
  const isDark = scheme === "dark";
  const inv = {
    text: isDark ? "#111111" : "#FFFFFF",
    placeholder: isDark ? "#444444" : "#DDDDDD",
    containerBg: isDark ? "#FFFFFF" : "#111111",
    border: isDark ? "#CCCCCC" : "#555555",
    icon: isDark ? "#111111" : "#FFFFFF",
    itemFontSize: 16,
    itemLineHeight: 20,
    pickerHeight: Platform.OS === "android" ? 52 : 50,
  };
  // <<< KRAJ dodatka

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView
        style={styles.container}
        scrollEnabled={!(mapInteracting || locationInteracting)} // NEW
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled
      >
        <Text style={styles.heading}>Kreirajte događaj</Text>

        <Text style={styles.label}>Naziv događaja*</Text>
        <TextInput
          style={styles.input}
          value={form.naziv}
          onChangeText={(v) => handleChange("naziv", v)}
          placeholder="Unesite naziv"
          placeholderTextColor={PLACEHOLDER_COLOR}
          maxLength={50}
        />

        <Text style={styles.label}>Organizator događaja*</Text>
        <TextInput
          style={styles.input}
          value={form.organizator}
          onChangeText={(v) => handleChange("organizator", v)}
          placeholder="Unesite organizatora događaja"
          placeholderTextColor={PLACEHOLDER_COLOR}
        />

        <Text style={styles.label}>Opis*</Text>
        <TextInput
          style={[styles.input, { textAlignVertical: "top", height: 120 }]}
          multiline
          value={form.opis}
          onChangeText={(v) => handleChange("opis", v)}
          maxLength={2000}
          placeholder="Podržava **bold**, _italic_, liste, linkove i emotikone 🙂"
          placeholderTextColor={PLACEHOLDER_COLOR}
        />

        <View style={styles.mdPreviewBox}>
          <Text style={styles.mdPreviewLabel}>Pregled</Text>
          <Markdown style={mdPreviewStyles}>
            {form.opis?.trim() || "_Ovde će se pojaviti prikaz opisa..._"}
          </Markdown>
        </View>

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
          onInteractChange={setLocationInteracting} // NEW
        />

        {form.koordinate.lat !== 0 && form.koordinate.lng !== 0 && (
          <View style={{ height: 200, marginVertical: 10 }}>
            <StaticMapView
              center={{ lat: form.koordinate.lat, lng: form.koordinate.lng }}
              markers={[
                {
                  lat: form.koordinate.lat,
                  lng: form.koordinate.lng,
                  color: "#B8651B",
                  title: "Glavna lokacija",
                },
              ]}
              zoom={15}
              onInteractChange={setMapInteracting}
            />
          </View>
        )}

        <Text style={styles.label}>Grad*</Text>
        <TextInput
          style={[styles.input, { backgroundColor: "#f0f0f0", color: "#666" }]}
          value={form.grad}
          editable={false}
          placeholder={
            isGeocoding
              ? "Pronalazim grad..."
              : "Grad će biti automatski određen"
          }
          placeholderTextColor={PLACEHOLDER_COLOR}
        />

        <Text style={styles.label}>Država*</Text>
        <TextInput
          style={[styles.input, { backgroundColor: "#f0f0f0", color: "#666" }]}
          value={form.drzava}
          editable={false}
          placeholder="Srbija"
          placeholderTextColor={PLACEHOLDER_COLOR}
        />

        <Text style={styles.label}>Kategorije</Text>
        <View
          style={[
            styles.pickerContainer,
            { backgroundColor: inv.containerBg, borderColor: inv.border },
          ]}
        >
          <Picker
            selectedValue={kategorijaInput}
            onValueChange={(itemValue) => {
              setKategorijaInput(itemValue);
              if (itemValue) {
                addKategorija(itemValue);
                setKategorijaInput("");
              }
            }}
            style={[
              styles.picker,
              { height: inv.pickerHeight, backgroundColor: inv.containerBg },
            ]}
            itemStyle={{ fontSize: inv.itemFontSize, lineHeight: inv.itemLineHeight }}
            mode="dropdown"
            dropdownIconColor={inv.icon}
            dropdownIconRippleColor="#AAA"
            prompt="Dodaj kategoriju"
          >
            <Picker.Item label="Dodaj kategoriju" value="" color={inv.placeholder} />
            {categories
              .filter((category) => !kategorijeList.includes(category))
              .map((category, index) => (
                <Picker.Item key={index} label={category} value={category} color={inv.text} />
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
                      onPress: () =>
                        setKategorijeList((prev) =>
                          prev.filter((_, i) => i !== index)
                        ),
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
              eventLocation={
                form.koordinate.lat !== 0 ? form.koordinate : undefined
              }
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
          transparent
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
                placeholderTextColor={PLACEHOLDER_COLOR}
              />

              <Text style={styles.label}>Cena (RSD)*</Text>
              <TextInput
                style={styles.input}
                value={editedTicket.cena.toString()}
                onChangeText={(v) => handleTicketChange("cena", Number(v))}
                keyboardType="numeric"
                placeholder="Unesite cenu"
                placeholderTextColor={PLACEHOLDER_COLOR}
              />

              <Text style={styles.label}>Opis*</Text>
              <TextInput
                style={[styles.input, { height: 80, textAlignVertical: "top" }]}
                multiline
                value={editedTicket.opis}
                onChangeText={(v) => handleTicketChange("opis", v)}
                placeholder="Unesite opis"
                placeholderTextColor={PLACEHOLDER_COLOR}
              />

              <Text style={styles.label}>Važi od*</Text>
              <DateTimePicker
                value={editedTicket.vaziOd}
                mode="date"
                display="default"
                minimumDate={new Date(form.datumPocetka || new Date())}
                onChange={(event, date) =>
                  date && handleTicketChange("vaziOd", date)
                }
              />

              <Text style={styles.label}>Važi do*</Text>
              <DateTimePicker
                value={editedTicket.vaziDo}
                mode="date"
                display="default"
                minimumDate={
                  new Date(
                    editedTicket.vaziOd || form.datumPocetka || new Date()
                  )
                }
                onChange={(event, date) =>
                  date && handleTicketChange("vaziDo", date)
                }
              />

              <Text style={styles.label}>Maksimalna količina*</Text>
              <TextInput
                style={styles.input}
                value={editedTicket.maxKolicina.toString()}
                onChangeText={(v) =>
                  handleTicketChange("maxKolicina", Number(v))
                }
                keyboardType="numeric"
                placeholder="Unesite količinu"
                placeholderTextColor={PLACEHOLDER_COLOR}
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
            {isSubmitting ? "Čuvanje..." : "Sačuvaj"}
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
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  label: { fontWeight: "600", marginBottom: 6, fontFamily: "Rubik" },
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
  placeholderText: { color: PLACEHOLDER_COLOR },
  invalidInput: { borderColor: "#ff0000", backgroundColor: "#fff0f0" },
  errorText: {
    color: "#ff0000",
    fontSize: 12,
    marginTop: -8,
    marginBottom: 12,
  },
  kategorijeContainer: { flexDirection: "row", flexWrap: "wrap", marginTop: 5 },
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
  kategorijaText: { color: "#B8651B", fontSize: 14, fontFamily: "Rubik" },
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
    backgroundColor: "#fff", // kontejner uvek beo (override-ujemo ga in-line za inverziju)
  },
  picker: { height: Platform.OS === "android" ? 52 : 50, backgroundColor: "#fff" },
  pickerItem: { fontSize: 16, lineHeight: 20 }, // ne seče tekst
  pickerPlaceholder: { color: PLACEHOLDER_COLOR, fontSize: 15 },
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
  cancelButton: { backgroundColor: "#ccc" },
  saveButton: { backgroundColor: "#B8651B" },
  modalButtonText: { color: "white", fontWeight: "bold", fontSize: 16 },
  mdPreviewBox: {
    borderWidth: 1,
    borderColor: "#E8D9C5",
    borderRadius: 8,
    padding: 10,
    marginTop: -4,
    marginBottom: 12,
    backgroundColor: "#FAF4EF",
  },
  mdPreviewLabel: {
    fontFamily: "Rubik-Medium",
    color: "#666",
    fontSize: 12,
    marginBottom: 6,
  },
});

const mdPreviewStyles = {
  body: { fontFamily: "Rubik", fontSize: 13, color: "#333" },
  text: { fontFamily: "Rubik" },
  strong: { fontFamily: "Rubik-Semibold" },
  em: { fontStyle: "italic" },
  paragraph: { marginTop: 0, marginBottom: 6 },
  bullet_list: { marginBottom: 6, paddingLeft: 14 },
  ordered_list: { marginBottom: 6, paddingLeft: 14 },
  code_inline: {
    backgroundColor: "#f2f2f2",
    borderRadius: 4,
    paddingHorizontal: 4,
  },
} as const;

export default CreateEventPage;
