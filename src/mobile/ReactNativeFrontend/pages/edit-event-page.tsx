import React, { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
  TextInput,
  Alert,
  ActivityIndicator,
  Platform,
  useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { RouteProp, useRoute, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import Markdown from "react-native-markdown-display";
import * as FileSystem from "expo-file-system";

import TicketList from "../components/create-event-page/TicketList";
import ScheduleList from "../components/create-event-page/ScheduleList";
import ContentSection from "../components/create-event-page/ContentSection";
import LocationSearch from "../components/util/LocationSearch";
import StaticMapView from "../components/util/StaticMapView";
import PhotoPicker from "../components/create-event-page/PhotoPicker";

import { RootStackParamList } from "../navigation/types";
import { API_URL } from "../config";
import api from "../api/axios";
import categories from "../data/searchCategories.json";
import AsyncStorage from "@react-native-async-storage/async-storage";

const PLACEHOLDER_COLOR = "#8A8A8A";

type EditEventRoute = RouteProp<RootStackParamList, "EditEvent">;
type Navigation = NativeStackNavigationProp<RootStackParamList, "EditEvent">;

type TicketType = {
  naziv: string;
  cena: number;
  opis: string;
  vaziOd: Date;
  vaziDo: Date;
  maxKolicina: number;
};

type ScheduleRow = { datum: Date; vreme: Date; aktivnost: string };

type SadrzajItem = {
  tip: string;
  color: string;
  stand: {
    nazivStanda: string;
    dobavljac: string;
    lokacija: { lat: number; lng: number };
    stavke: { imeStavke: string; kolicinaStavke: string }[];
  }[];
};

type EventGetDto = {
  id: string;
  name: string;
  eventImage: string;
  opis: string;
  kategorije: string[];
  raspored: Array<{ datum: string; vreme: string; aktivnost: string }>;
  adresa: Array<{ label: string; koordinateAdrese: { lat: number; lng: number } }>;
  owner?: { name?: string; profilePicture?: string };
  galerija: string[];
  maxPosetilaca: number;
  brojPrijavljenih: number;
  grad: string;
  drzava: string;
  datumPocetka: string;
  datumZavrsetka: string;
  sadrzaj: SadrzajItem[];
  karte?: Array<{
    id: string;
    naziv: string;
    cena: number;
    opis: string;
    maxKolicina: number;
    trenutnoRezervisano: number;
    vaziOd: string;
    vaziDo: string;
    eventId: string;
  }>;
};

// ——— formatiranje za raspored (čuvanje) ———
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

// ——— parsiranje rasporeda iz API-ja (za prikaz) ———
const parseScheduleItemToDates = (datum: string, vreme: string) => {
  let hours = 0,
    minutes = 0;
  if (vreme?.includes("T")) {
    const timePart = vreme.split("T")[1] || "";
    const [h, m] = timePart.split(":");
    hours = Number(h || 0);
    minutes = Number(m || 0);
  } else if (vreme) {
    const [h, m] = vreme.split(/[:.]/);
    hours = Number(h || 0);
    minutes = Number(m || 0);
  }
  const dateOnly = new Date(datum);
  const timeOnly = new Date();
  timeOnly.setHours(hours, minutes, 0, 0);
  return { dateOnly, timeOnly };
};

// ——— URL helper ———
const toAbsolute = (path?: string | null) => {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
};
const extFromUrl = (url: string) => {
  try {
    const clean = url.split("?")[0].split("#")[0];
    const dot = clean.lastIndexOf(".");
    return dot !== -1 ? clean.slice(dot).toLowerCase() : ".jpg";
  } catch {
    return ".jpg";
  }
};
const mimeFromExt = (ext: string) => {
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  if (ext === ".gif") return "image/gif";
  if (ext === ".heic") return "image/heic";
  return "image/jpeg";
};

// ========== VALIDACIJE (kao na Create) ==========
const RE_SAMO_SLOVA = /^[\p{L}\s]+$/u; // tip, ime stavke
const RE_NAZIV_ILI_DOBAVLJAC = /^[\p{L}\p{N}\s.,\-_\/&()#+!?:;'"@%]*$/u; // naziv štanda/dobavljač
const RE_SAMO_CIFRE = /^\d+$/; // količina (samo cifre)

type SadrzajVM = SadrzajItem;

function validateSadrzajForSubmit(
  sadrzaj: SadrzajVM[]
): { ok: true } | { ok: false; message: string } {
  if (!sadrzaj || sadrzaj.length === 0) {
    return { ok: false, message: "Molimo dodajte barem jedan sadržaj." };
  }

  for (let si = 0; si < sadrzaj.length; si++) {
    const item = sadrzaj[si];

    if (!item.tip || !item.tip.trim()) {
      return { ok: false, message: `Polje "Tip sadržaja" je obavezno (sadržaj #${si + 1}).` };
    }
    if (!RE_SAMO_SLOVA.test(item.tip.trim())) {
      return { ok: false, message: `U polju "Tip sadržaja" dozvoljena su samo slova (sadržaj #${si + 1}).` };
    }

    if (!item.color) {
      return { ok: false, message: `Molimo odaberite boju za sadržaj #${si + 1}.` };
    }

    if (!item.stand || item.stand.length === 0) {
      return { ok: false, message: `Dodajte barem jedan štand za sadržaj: ${item.tip || "(bez naziva)"}.` };
    }

    for (let ti = 0; ti < item.stand.length; ti++) {
      const stand = item.stand[ti];

      if (!stand.nazivStanda || !stand.nazivStanda.trim()) {
        return { ok: false, message: `Polje "Naziv štanda" je obavezno (sadržaj #${si + 1}, štand #${ti + 1}).` };
      }
      if (!RE_NAZIV_ILI_DOBAVLJAC.test(stand.nazivStanda.trim())) {
        return {
          ok: false,
          message: `U "Naziv štanda" su dozvoljeni slova, brojevi i standardni znakovi (sadržaj #${si + 1}, štand #${ti + 1}).`,
        };
      }

      if (!stand.dobavljac || !stand.dobavljac.trim()) {
        return { ok: false, message: `Polje "Dobavljač" je obavezno (sadržaj #${si + 1}, štand #${ti + 1}).` };
      }
      if (!RE_NAZIV_ILI_DOBAVLJAC.test(stand.dobavljac.trim())) {
        return {
          ok: false,
          message: `U "Dobavljač" su dozvoljeni slova, brojevi i standardni znakovi (sadržaj #${si + 1}, štand #${ti + 1}).`,
        };
      }

      if (!stand.lokacija || (stand.lokacija.lat === 0 && stand.lokacija.lng === 0)) {
        return {
          ok: false,
          message: `Molimo odaberite validnu lokaciju na mapi za štand (sadržaj #${si + 1}, štand #${ti + 1}).`,
        };
      }

      if (!stand.stavke || stand.stavke.length === 0) {
        return {
          ok: false,
          message: `Dodajte barem jednu stavku za štand "${stand.nazivStanda}" (sadržaj #${si + 1}, štand #${ti + 1}).`,
        };
      }

      for (let k = 0; k < stand.stavke.length; k++) {
        const st = stand.stavke[k];

        if (!st.imeStavke || !st.imeStavke.trim()) {
          return {
            ok: false,
            message: `Polje "Ime stavke" je obavezno (sadržaj #${si + 1}, štand #${ti + 1}, stavka #${k + 1}).`,
          };
        }
        if (!RE_SAMO_SLOVA.test(st.imeStavke.trim())) {
          return {
            ok: false,
            message: `U polju "Ime stavke" dozvoljena su samo slova (sadržaj #${si + 1}, štand #${ti + 1}, stavka #${k + 1}).`,
          };
        }

        if (!st.kolicinaStavke || !st.kolicinaStavke.trim()) {
          return {
            ok: false,
            message: `Polje "Količina" je obavezno (sadržaj #${si + 1}, štand #${ti + 1}, stavka #${k + 1}).`,
          };
        }
        if (!RE_SAMO_CIFRE.test(st.kolicinaStavke.trim())) {
          return {
            ok: false,
            message: `Polje "Količina" mora sadržati samo cifre (sadržaj #${si + 1}, štand #${ti + 1}, stavka #${k + 1}).`,
          };
        }
      }
    }
  }
  return { ok: true };
}

const EditEventPage: React.FC = () => {
  const route = useRoute<EditEventRoute>();
  const navigation = useNavigation<Navigation>();
  const { eventId } = route.params;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [mapInteracting, setMapInteracting] = useState(false);
  const [locationInteracting, setLocationInteracting] = useState(false);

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

  const [kategorijaInput, setKategorijaInput] = useState("");
  const [kategorijeList, setKategorijeList] = useState<string[]>([]);

  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [tempStartDate, setTempStartDate] = useState(new Date());
  const [tempEndDate, setTempEndDate] = useState(new Date());

  const [schedule, setSchedule] = useState<ScheduleRow[]>([]);
  const [karte, setKarte] = useState<TicketType[]>([]);
  const [sadrzaj, setSadrzaj] = useState<SadrzajItem[]>([]);

  // [IMG] postojeća slika i eventualno nova koju korisnik izabere
  const [eventImageUrl, setEventImageUrl] = useState<string | null>(null);
  const [imageUri, setImageUri] = useState<string>("");

  // >>> Inverzni Picker kao na Create stranici
  const scheme = useColorScheme();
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
  // <<<

  const handleChange = (key: string, value: string | null) => {
    setForm((prev) => ({ ...prev, [key]: value ?? "" }));
  };

  const addKategorija = (kategorija: string) => {
    if (kategorija && !kategorijeList.includes(kategorija)) {
      setKategorijeList((prev) => [...prev, kategorija]);
    }
  };

  const removeSadrzaj = (index: number) =>
    setSadrzaj((prev) => prev.filter((_, i) => i !== index));

  const handleCancel = () => navigation.goBack();

  const onLocationFound = (loc: { address: string; lat: number; lng: number; city: string }) => {
    if (!validateAddress(loc.address)) {
      Alert.alert("Neispravan format adrese", "Molimo unesite adresu u formatu: 'Ulica, Grad'");
      return;
    }
    setForm((prev) => ({
      ...prev,
      adresa: loc.address,
      grad: loc.city,
      koordinate: { lat: loc.lat, lng: loc.lng },
    }));
  };

  const validateAddress = (address: string): boolean => {
    const parts = address.split(",");
    if (parts.length < 2) return false;
    const street = parts[0].trim();
    const city = parts[1].trim();
    return !!street && !!city;
  };

  // ——— učitavanje događaja ———
  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get<EventGetDto>(`/Events/${eventId}`);
        const ev = res.data;

        const firstAddr = ev.adresa?.[0];

        setForm({
          naziv: ev.name || "",
          opis: ev.opis || "",
          datumPocetka: ev.datumPocetka || "",
          datumZavrsetka: ev.datumZavrsetka || "",
          adresa: firstAddr?.label || "",
          grad: ev.grad || "",
          drzava: ev.drzava || "Srbija",
          organizator: (ev as any).organizator || ev.owner?.name || "",
          koordinate: firstAddr?.koordinateAdrese || { lat: 0, lng: 0 },
        });

        setKategorijeList(ev.kategorije || []);

        const sch: ScheduleRow[] = (ev.raspored || []).map((row) => {
          const { dateOnly, timeOnly } = parseScheduleItemToDates(row.datum, row.vreme);
          return { datum: dateOnly, vreme: timeOnly, aktivnost: row.aktivnost || "" };
        });
        setSchedule(sch);

        setSadrzaj((ev.sadrzaj || []) as SadrzajItem[]);

        const kt: TicketType[] = (ev.karte || []).map((t) => ({
          naziv: t.naziv,
          cena: Number(t.cena) || 0,
          opis: t.opis || "",
          vaziOd: t.vaziOd ? new Date(t.vaziOd) : new Date(),
          vaziDo: t.vaziDo ? new Date(t.vaziDo) : new Date(),
          maxKolicina: Number(t.maxKolicina) || 0,
        }));
        setKarte(kt);

        if (ev.datumPocetka) setTempStartDate(new Date(ev.datumPocetka));
        if (ev.datumZavrsetka) setTempEndDate(new Date(ev.datumZavrsetka));

        const abs = toAbsolute(ev.eventImage || (ev as any).image || null);
        setEventImageUrl(abs);
      } catch (e: any) {
        console.error("Greška pri učitavanju događaja:", e?.message || e);
        Alert.alert("Greška", "Neuspešno učitavanje događaja.");
        navigation.goBack();
      }
    };
    load();
  }, [eventId, navigation]);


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



  const handleSubmit = async () => {
    if (isSubmitting || isGeocoding) return;
    setIsSubmitting(true);

    try {
      // --- Validacije glavne forme (obavezna polja) ---
      const requiredFields = [
        { field: form.naziv, message: "Molimo unesite naziv događaja." },
        { field: form.organizator, message: "Molimo unesite organizatora događaja." },
        { field: form.opis, message: "Molimo unesite opis događaja." },
        { field: form.datumPocetka, message: "Molimo postavite datum početka događaja." },
        { field: form.datumZavrsetka, message: "Molimo postavite datum završetka događaja." },
        { field: form.adresa, message: "Molimo unesite adresu događaja." },
        { field: form.grad, message: "Molimo unesite grad događaja." },
        { field: form.drzava, message: "Molimo unesite državu događaja." },
      ];
      const missingField = requiredFields.find((i) => !i.field);
      if (missingField) {
        Alert.alert("Greška", missingField.message);
        setIsSubmitting(false);
        return;
      }

      const titleLen = (form.naziv || "").trim().length;
      if (titleLen < 3 || titleLen > 50) {
        Alert.alert("Greška", "Naziv događaja mora imati između 3 i 50 karaktera.");
        setIsSubmitting(false);
        return;
      }

      if (!form.koordinate || (form.koordinate.lat === 0 && form.koordinate.lng === 0)) {
        Alert.alert("Greška", "Molimo potvrdite lokaciju pomoću pretrage adrese.");
        setIsSubmitting(false);
        return;
      }

      if (!Array.isArray(karte) || karte.length === 0) {
        Alert.alert("Greška", "Molimo dodajte barem jednu vrstu karte.");
        setIsSubmitting(false);
        return;
      }

      // --- Validacije sadržaja (regex + obavezna polja) ---
      if (!Array.isArray(sadrzaj) || sadrzaj.length === 0) {
        Alert.alert("Greška", "Molimo dodajte barem jedan sadržaj.");
        setIsSubmitting(false);
        return;
      }
      const val = validateSadrzajForSubmit(sadrzaj as any);
      if (!val.ok) {
        Alert.alert("Greška", val.message);
        setIsSubmitting(false);
        return;
      }

      // --- Priprema payload-a ---
      const rasporedZaSlanje = (schedule || []).map((item) => ({
        datum: formatYMD(item.datum),
        vreme: formatHM(item.vreme),
        aktivnost: item.aktivnost,
      }));

      const karteZaSlanje = (karte || []).map((k) => ({
        naziv: k.naziv,
        cena: k.cena,
        opis: k.opis,
        vaziOd: k.vaziOd.toISOString(),
        vaziDo: k.vaziDo.toISOString(),
        maxKolicina: k.maxKolicina,
      }));

      const sadrzajArray = (sadrzaj || []).map((item) => ({
        tip: item.tip,
        color: item.color,
        stand: (item.stand || []).map((stand) => ({
          nazivStanda: stand.nazivStanda,
          dobavljac: stand.dobavljac,
          lokacija: stand.lokacija,
          stavke: (stand.stavke || []).map((stavka) => ({
            imeStavke: stavka.imeStavke,
            kolicinaStavke: stavka.kolicinaStavke,
          })),
        })),
      }));

      const maxPosetilaca = (karte || []).reduce((sum, t) => sum + (t.maxKolicina || 0), 0);

      const finalPayload = {
        name: (form.naziv || "").trim(),
        organizator: (form.organizator || "").trim(),
        maxPosetilaca,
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

      const jsonStr = JSON.stringify(finalPayload);
      const formData = new FormData();

      // [IMG] — nova iz pickera ili postojeća (download + append)
      try {
        if (imageUri) {
          const rawExt = (imageUri.split("?")[0].split(".").pop() || "jpg").toLowerCase();
          const ext = rawExt === "jpeg" ? "jpg" : rawExt;
          const type = ext === "jpg" ? "image/jpeg" : ext === "heic" ? "image/heic" : `image/${ext}`;
          formData.append("Image", { uri: imageUri, name: `cover.${ext}`, type } as any);
        } else if (eventImageUrl) {
          const ext = extFromUrl(eventImageUrl);
          const type = mimeFromExt(ext);
          const name = `cover${ext}`;
          const dest = FileSystem.cacheDirectory + name;
          const dl = await FileSystem.downloadAsync(eventImageUrl, dest);
          formData.append("Image", { uri: dl.uri, name, type } as any);
        }
      } catch (imgErr: any) {
        console.log("[EditEvent][IMG] error while preparing Image:", imgErr?.message || imgErr);
      }

      // Uvek EventData JSON
      formData.append("EventData", jsonStr);

      const base = (api as any)?.defaults?.baseURL || (typeof API_URL === "string" ? API_URL : "");
      const endpoint = `/Events/${eventId}`;

      const token =
        (await AsyncStorage.getItem("jwt")) ||
        (await AsyncStorage.getItem("token")) ||
        (await AsyncStorage.getItem("access_token")) ||
        undefined;

      const headers: Record<string, string> = { Accept: "application/json" };
      if (token) headers.Authorization = `Bearer ${token}`;

      try {
        await api.put(endpoint, formData, { headers });
        Alert.alert("Uspeh", "Događaj je uspešno izmenjen.");
        navigation.goBack();
        return;
      } catch (axErr: any) {
        const isNetworkErr =
          !axErr?.response || String(axErr?.message || "").toLowerCase().includes("network error");
        if (isNetworkErr) {
          const fullUrl = `${base}${endpoint}`;
          const resp = await fetch(fullUrl, {
            method: "PUT",
            headers: headers as any,
            body: formData as any,
          });
          const text = await resp.text();
          if (!resp.ok) throw new Error(`Fetch HTTP ${resp.status}: ${text}`);
          Alert.alert("Uspeh", "Događaj je uspešno izmenjen.");
          navigation.goBack();
          return;
        }
        throw axErr;
      }
    } catch (err: any) {
      Alert.alert("Greška", err?.message || "Došlo je do greške");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("sr-RS");
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView
        style={styles.container}
        scrollEnabled={!(mapInteracting || locationInteracting)}
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled
      >
        <Text style={styles.heading}>Uredite događaj</Text>

        <PhotoPicker imageUri={imageUri || eventImageUrl || ""} onPickImage={setImageUri} />

        {/* Naziv */}
        <Text style={styles.label}>Naziv događaja*</Text>
        <TextInput
          style={styles.input}
          value={form.naziv}
          onChangeText={(v) => handleChange("naziv", v)}
          placeholder="Unesite naziv"
          placeholderTextColor={PLACEHOLDER_COLOR}
          maxLength={50}
        />

        {/* Organizator */}
        <Text style={styles.label}>Organizator događaja*</Text>
        <TextInput
          style={styles.input}
          value={form.organizator}
          onChangeText={(v) => handleChange("organizator", v)}
          placeholder="Unesite organizatora događaja"
          placeholderTextColor={PLACEHOLDER_COLOR}
        />

        {/* Opis */}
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

        {/* Datumi */}
        <Text style={styles.label}>Datum početka*</Text>
        <TouchableOpacity style={styles.dateInput} onPress={() => setShowStartDatePicker(true)}>
          <Text style={!form.datumPocetka ? styles.placeholderText : {}}>
            {form.datumPocetka ? formatDate(form.datumPocetka) : "Izaberite datum početka"}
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
        <TouchableOpacity style={styles.dateInput} onPress={() => setShowEndDatePicker(true)}>
          <Text style={!form.datumZavrsetka ? styles.placeholderText : {}}>
            {form.datumZavrsetka ? formatDate(form.datumZavrsetka) : "Izaberite datum završetka"}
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

        {/* Lokacija */}
        <Text style={styles.label}>Adresa*</Text>
        <LocationSearch
          value={form.adresa}
          onChangeText={(text) => handleChange("adresa", text)}
          onLocationFound={onLocationFound}
          onInteractChange={setLocationInteracting}
        />

        {form.koordinate.lat !== 0 && form.koordinate.lng !== 0 && (
          <View style={{ height: 200, marginVertical: 10 }}>
            <StaticMapView
              center={{ lat: form.koordinate.lat, lng: form.koordinate.lng }}
              markers={[
                { lat: form.koordinate.lat, lng: form.koordinate.lng, color: "#B8651B", title: "Glavna lokacija" },
              ]}
              zoom={15}
              onInteractChange={setMapInteracting}
            />
          </View>
        )}

        {/* Grad/Država (read-only) */}
        <Text style={styles.label}>Grad*</Text>
        <TextInput
          style={[styles.input, { backgroundColor: "#f0f0f0", color: "#666" }]}
          value={form.grad}
          editable={false}
          placeholder={isGeocoding ? "Pronalazim grad..." : "Grad će biti automatski određen"}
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

        {/* Kategorije (inverzni Picker — identičan Create stranici) */}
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
              key={`${kategorija}-${index}`}
              style={styles.kategorijaBadge}
              onPress={() =>
                Alert.alert("Ukloni kategoriju", `Da li želite da uklonite kategoriju "${kategorija}"?`, [
                  { text: "Otkaži", style: "cancel" },
                  {
                    text: "Ukloni",
                    style: "destructive",
                    onPress: () => setKategorijeList((prev) => prev.filter((_, i) => i !== index)),
                  },
                ])
              }
            >
              <Text style={styles.kategorijaText}>{kategorija}</Text>
            </TouchableOpacity>
          ))}
        </View>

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

        {(isSubmitting || isGeocoding) && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#B8651B" />
          </View>
        )}

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={isSubmitting || isGeocoding}>
          <Text style={styles.submitBtnText}>{isSubmitting ? "Čuvanje..." : "Sačuvaj"}</Text>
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
  heading: { fontSize: 28, fontFamily: "Rubik-Semibold", color: "#333333", marginVertical: 24, textAlign: "left" },
  input: {
    borderWidth: 1, borderColor: "#aaa", borderRadius: 6, padding: 10, marginBottom: 12, fontFamily: "Rubik",
  },
  dateInput: {
    borderWidth: 1, borderColor: "#aaa", borderRadius: 6, padding: 10, marginBottom: 12, justifyContent: "center", height: 40,
  },
  placeholderText: { color: PLACEHOLDER_COLOR },
  invalidInput: { borderColor: "#ff0000", backgroundColor: "#fff0f0" },
  errorText: { color: "#ff0000", fontSize: 12, marginTop: -8, marginBottom: 12 },
  kategorijeContainer: { flexDirection: "row", flexWrap: "wrap", marginTop: 5 },
  kategorijaBadge: {
    backgroundColor: "#fff", paddingHorizontal: 15, paddingVertical: 6, borderRadius: 5, borderWidth: 1,
    borderColor: "#B8651B", marginRight: 8, marginBottom: 8,
  },
  kategorijaText: { color: "#B8651B", fontSize: 14, fontFamily: "Rubik" },
  submitBtn: {
    backgroundColor: "#B8651B", paddingVertical: 14, borderRadius: 10, alignItems: "center", marginTop: 30, marginBottom: 10,
  },
  submitBtnText: { color: "#fff", fontWeight: "bold", fontSize: 16, fontFamily: "Rubik-Medium" },
  loadingContainer: {
    position: "absolute", left: 0, right: 0, top: 0, bottom: 0, alignItems: "center", justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.7)", zIndex: 1000,
  },
  // Picker — isto kao na Create (kontejner renderujemo uz "inv" override)
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 6,
    marginBottom: 12,
    overflow: "hidden",
    backgroundColor: "#fff",
  },
  picker: { height: Platform.OS === "android" ? 52 : 50, width: "100%" },
  pickerItem: { fontSize: 14 },
  pickerPlaceholder: { color: PLACEHOLDER_COLOR, fontSize: 15 },
  cancelBtn: { backgroundColor: "#333333", paddingVertical: 14, borderRadius: 10, alignItems: "center", marginBottom: 40 },
  cancelBtnText: { color: "#fff", fontWeight: "bold", fontSize: 16, fontFamily: "Rubik" },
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
  code_inline: { backgroundColor: "#f2f2f2", borderRadius: 4, paddingHorizontal: 4 },
} as const;

export default EditEventPage;
