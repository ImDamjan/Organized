import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
  Alert,
} from "react-native";
import LabeledInput from "../components/register-page/LabeledInput";
import DescriptionInput from "../components/account-page/DescriptionInput";
import PhotoPicker from "../components/create-event-page/PhotoPicker";
import TicketList from "../components/create-event-page/TicketList";
import TicketModal from "../components/create-event-page/TicketModal";
import ContentItemList from "../components/create-event-page/ContentList";
import * as ImagePicker from "expo-image-picker";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import ScheduleList from "../components/create-event-page/ScheduleList";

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
    kategorije: "",
  });
  const [schedule, setSchedule] = useState<
    { day: number; activities: { time: string; activity: string }[] }[]
  >([]);

  const [kategorijeList, setKategorijeList] = useState<string[]>([]);

  const [karte, setKarte] = useState<
    { name: string; price: string; currency: string }[]
  >([]);
  const [isTicketModalVisible, setIsTicketModalVisible] = useState(false);

  const handleAddTicket = (ticket: {
    name: string;
    price: string;
    currency: string;
  }) => {
    setKarte([...karte, ticket]);
    setIsTicketModalVisible(false);
  };

  const handleDeleteTicket = (index: number) => {
    setKarte(karte.filter((_, i) => i !== index));
  };

  const handleChange = (key: string, value: string) => {
    setForm({ ...form, [key]: value });
  };

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleAddKategorija = () => {
    const trimmed = form.kategorije.trim();
    if (trimmed && !kategorijeList.includes(trimmed)) {
      setKategorijeList([...kategorijeList, trimmed]);
      handleChange("kategorije", "");
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.heading}>Kreiraj događaj</Text>

        <LabeledInput
          label="Naziv događaja"
          value={form.naziv}
          onChangeText={(v) => handleChange("naziv", v)}
        />
        <LabeledInput
          label="Broj posetilaca"
          value={form.brojPosetilaca}
          onChangeText={(v) => handleChange("brojPosetilaca", v)}
          keyboardType="number-pad"
        />

        <DescriptionInput
          label="Opis"
          value={form.opis}
          onChangeText={(v) => handleChange("opis", v)}
        />

        <View style={styles.rowInputs}>
          <LabeledInput
            label="Datum početka"
            value={form.datumPocetka}
            onChangeText={(v) => handleChange("datumPocetka", v)}
            containerStyle={{ flex: 1 }}
          />
          <LabeledInput
            label="Datum završetka"
            value={form.datumZavrsetka}
            onChangeText={(v) => handleChange("datumZavrsetka", v)}
            containerStyle={{ flex: 1 }}
          />
        </View>

        <LabeledInput
          label="Adresa"
          value={form.adresa}
          onChangeText={(v) => handleChange("adresa", v)}
        />

        <View style={styles.rowInputs}>
          <LabeledInput
            label="Grad"
            value={form.grad}
            onChangeText={(v) => handleChange("grad", v)}
            containerStyle={{ flex: 1 }}
          />
          <LabeledInput
            label="Država"
            value={form.drzava}
            onChangeText={(v) => handleChange("drzava", v)}
            containerStyle={{ flex: 1 }}
          />
        </View>

        <PhotoPicker imageUri={imageUri} onPickImage={handlePickImage} />

        <LabeledInput
          label="Kategorije"
          value={form.kategorije}
          onChangeText={(v) => handleChange("kategorije", v)}
          onSubmitEditing={handleAddKategorija}
        />

        <View style={styles.tagsContainer}>
          {kategorijeList.map((kategorija, index) => (
            <TouchableOpacity
              key={index}
              style={styles.tag}
              onPress={() => {
                Alert.alert(
                  "Brisanje kategorije",
                  `Da li si siguran da želiš da obrišeš kategoriju "${kategorija}"?`,
                  [
                    { text: "Otkaži", style: "cancel" },
                    {
                      text: "Obriši",
                      style: "destructive",
                      onPress: () =>
                        setKategorijeList((prev) =>
                          prev.filter((_, i) => i !== index)
                        ),
                    },
                  ]
                );
              }}
            >
              <Text style={styles.tagText}>{kategorija}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <ScheduleList schedule={schedule} setSchedule={setSchedule} />

        <ContentItemList></ContentItemList>

        <TicketList
          tickets={karte}
          onDelete={handleDeleteTicket}
          onAdd={() => setIsTicketModalVisible(true)}
        />

        <TouchableOpacity style={styles.submitButton}>
          <Text style={styles.submitText}>Završi i sačuvaj</Text>
        </TouchableOpacity>
      </ScrollView>
      <TicketModal
        visible={isTicketModalVisible}
        onClose={() => setIsTicketModalVisible(false)}
        onSave={handleAddTicket}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 26,
    backgroundColor: "#fff",
  },
  scrollContent: {
    paddingHorizontal: 26,
    paddingTop: 40,
  },
  heading: {
    fontFamily: "Rubik-Semibold",
    fontSize: 28,
    marginBottom: 20,
    color: "#333333",
  },
  rowInputs: {
    flexDirection: "row",
    gap: 15,
  },
  submitButton: {
    backgroundColor: "#B8651B",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 30,
  },
  submitText: {
    color: "#fff",
    fontFamily: "Rubik-Medium",
    fontSize: 16,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 2,
    marginBottom: 20,
  },

  tag: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#B8651B",
    borderRadius: 4,
  },

  tagText: {
    color: "#B8651B",
    fontFamily: "Rubik-Medium",
    fontSize: 13,
  },
});

export default CreateEventPage;
