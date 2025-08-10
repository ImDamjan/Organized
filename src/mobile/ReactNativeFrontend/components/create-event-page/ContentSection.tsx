import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  Modal
} from "react-native";
import LocationPicker from "../util/LocationPicker";
import ColorPicker from 'react-native-wheel-color-picker';
import { useState } from "react";

type Stavka = {
  imeStavke: string;
  kolicinaStavke: string;
};

type Stand = {
  nazivStanda: string;
  dobavljac: string;
  lokacija: { lat: number; lng: number };
  stavke: Stavka[];
};

type SadrzajItem = {
  tip: string;
  color: string;
  stand: Stand[];
};

type ContentSectionProps = {
  sadrzaj: SadrzajItem[];
  setSadrzaj: React.Dispatch<React.SetStateAction<SadrzajItem[]>>;
  onDeleteSadrzaj: (index: number) => void;
  eventLocation?: { lat: number; lng: number };
};

const ContentSection: React.FC<ContentSectionProps> = ({
  sadrzaj,
  setSadrzaj,
  onDeleteSadrzaj,
  eventLocation,
}) => {
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [currentColorIndex, setCurrentColorIndex] = useState<number | null>(null);

  const validateContent = () => {
    if (sadrzaj.length === 0) {
      Alert.alert("Greška", "Molimo dodajte barem jedan sadržaj");
      return false;
    }

    for (const item of sadrzaj) {
      if (!item.tip.trim()) {
        Alert.alert("Greška", "Molimo unesite tip za sve sadržaje");
        return false;
      }

      if (!item.color) {
        Alert.alert("Greška", "Molimo odaberite boju za sve sadržaje");
        return false;
      }

      if (item.stand.length === 0) {
        Alert.alert(
          "Greška",
          `Molimo dodajte barem jedan stand za sadržaj: ${
            item.tip || "Nepoznat tip"
          }`
        );
        return false;
      }

      for (const stand of item.stand) {
        if (!stand.nazivStanda.trim()) {
          Alert.alert("Greška", "Molimo unesite naziv za sve standove");
          return false;
        }

        if (!stand.dobavljac.trim()) {
          Alert.alert("Greška", "Molimo unesite dobavljača za sve standove");
          return false;
        }

        if (stand.lokacija.lat === 0 && stand.lokacija.lng === 0) {
          Alert.alert(
            "Greška",
            "Molimo unesite validnu lokaciju za sve standove"
          );
          return false;
        }

        if (stand.stavke.length === 0) {
          Alert.alert(
            "Greška",
            `Molimo dodajte barem jednu stavku za stand: ${
              stand.dobavljac || "Nepoznat dobavljač"
            }`
          );
          return false;
        }

        for (const stavka of stand.stavke) {
          if (!stavka.imeStavke.trim()) {
            Alert.alert("Greška", "Molimo unesite ime za sve stavke");
            return false;
          }
          if (!stavka.kolicinaStavke.trim()) {
            Alert.alert("Greška", "Molimo unesite količinu za sve stavke");
            return false;
          }
        }
      }
    }

    return true;
  };

  const addSadrzaj = () => {
    setSadrzaj([...sadrzaj, { tip: "", color: "#B8651B", stand: [] }]);
  };

  const updateSadrzajTip = (index: number, tip: string) => {
    const copy = [...sadrzaj];
    copy[index].tip = tip;
    setSadrzaj(copy);
  };

  const updateSadrzajColor = (index: number, color: string) => {
    const copy = [...sadrzaj];
    copy[index].color = color;
    setSadrzaj(copy);
  };

  const addStand = (index: number) => {
    const copy = [...sadrzaj];
    copy[index].stand.push({
      nazivStanda: "",
      dobavljac: "",
      lokacija: { lat: 0, lng: 0 },
      stavke: [],
    });
    setSadrzaj(copy);
  };

  const updateStandNaziv = (sIndex: number, standIndex: number, naziv: string) => {
    const copy = [...sadrzaj];
    copy[sIndex].stand[standIndex].nazivStanda = naziv;
    setSadrzaj(copy);
  };

  const updateStandDobavljac = (sIndex: number, standIndex: number, dobavljac: string) => {
    const copy = [...sadrzaj];
    copy[sIndex].stand[standIndex].dobavljac = dobavljac;
    setSadrzaj(copy);
  };

  const addStavka = (sIndex: number, standIndex: number) => {
    const copy = [...sadrzaj];
    copy[sIndex].stand[standIndex].stavke.push({
      imeStavke: "",
      kolicinaStavke: "",
    });
    setSadrzaj(copy);
  };

  const updateStavka = (
    sIndex: number,
    standIndex: number,
    stavkaIndex: number,
    key: "imeStavke" | "kolicinaStavke",
    value: string
  ) => {
    const copy = [...sadrzaj];
    copy[sIndex].stand[standIndex].stavke[stavkaIndex][key] = value;
    setSadrzaj(copy);
  };

  return (
    <View style={{ marginBottom: 40 }}>
      <Text style={styles.title}>Sadržaj</Text>

      {sadrzaj.map((s, i) => (
        <View key={i} style={styles.sadrzajBox}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <View style={{ flex: 1 }}>
              <TextInput
                placeholder="Tip sadržaja (npr. Hrana)"
                value={s.tip}
                onChangeText={(v) => updateSadrzajTip(i, v)}
                style={styles.input}
              />
            </View>
            <TouchableOpacity
              onPress={() => {
                setCurrentColorIndex(i);
                setShowColorPicker(true);
              }}
              style={[styles.colorPreview, { backgroundColor: s.color }]}
            />
            <TouchableOpacity
              onPress={() => onDeleteSadrzaj(i)}
              style={{ marginLeft: 12 }}
            >
              <Image
                source={require("../../assets/images/delete-icon.png")}
                style={styles.deleteIcon}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={() => addStand(i)}
            style={{ marginVertical: 6 }}
          >
            <Text style={{ color: "#B8651B", marginLeft: 12, fontFamily: "Rubik" }}>
              + Dodaj štand
            </Text>
          </TouchableOpacity>

          {s.stand.map((stand, si) => (
            <View key={si} style={styles.standBox}>
              <TextInput
                placeholder="Naziv štanda*"
                value={stand.nazivStanda}
                onChangeText={(v) => updateStandNaziv(i, si, v)}
                style={styles.input}
              />
              <TextInput
                placeholder="Dobavljač*"
                value={stand.dobavljac}
                onChangeText={(v) => updateStandDobavljac(i, si, v)}
                style={styles.input}
              />
              <LocationPicker
                initialLocation={
                  stand.lokacija.lat !== 0 ? stand.lokacija : undefined
                }
                eventLocation={eventLocation}
                markerColor={s.color}
                onLocationSelect={(location) => {
                  const copy = [...sadrzaj];
                  copy[i].stand[si].lokacija = location;
                  setSadrzaj(copy);
                }}
              />
              <Text style={{ marginBottom: 4 }}>Stavke:</Text>
              {stand.stavke.map((stavka, svi) => (
                <View key={svi} style={styles.stavkaRow}>
                  <TextInput
                    placeholder="Ime stavke*"
                    value={stavka.imeStavke}
                    onChangeText={(v) => updateStavka(i, si, svi, "imeStavke", v)}
                    style={[styles.input, { flex: 1 }]}
                  />
                  <TextInput
                    placeholder="Količina*"
                    value={stavka.kolicinaStavke}
                    keyboardType="numeric"
                    onChangeText={(v) => updateStavka(i, si, svi, "kolicinaStavke", v)}
                    style={[styles.input, { width: 80 }]}
                  />
                </View>
              ))}
              <TouchableOpacity onPress={() => addStavka(i, si)}>
                <Text style={{ color: "#B8651B", marginTop: 5, marginLeft: 10 }}>
                  + Dodaj stavku
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      ))}

      <Modal
        visible={showColorPicker}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowColorPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ColorPicker
              color={currentColorIndex !== null ? sadrzaj[currentColorIndex].color : '#B8651B'}
              onColorChangeComplete={(color) => {
                if (currentColorIndex !== null) {
                  updateSadrzajColor(currentColorIndex, color);
                }
              }}
              thumbSize={30}
              sliderSize={30}
              noSnap={true}
              row={false}
            />
            <TouchableOpacity
              style={styles.colorPickerButton}
              onPress={() => setShowColorPicker(false)}
            >
              <Text style={styles.colorPickerButtonText}>Zatvori</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <View style={{ alignItems: "center" }}>
        <TouchableOpacity onPress={addSadrzaj} style={styles.addButton}>
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  title: {
    color: "#333333",
    fontSize: 20,
    fontFamily: "Rubik-Semibold",
    marginBottom: 10,
    textAlign: "center",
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
  input: {
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 6,
    padding: 10,
    marginBottom: 12,
    fontFamily: "Rubik",
    flex: 1,
  },
  addButton: {
    borderWidth: 1,
    borderColor: "#B8651B",
    backgroundColor: "#fff",
    borderRadius: 4,
    width: 80,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  addButtonText: {
    fontSize: 22,
    color: "#B8651B",
    fontWeight: "bold",
  },
  deleteIcon: {
    width: 30,
    height: 30,
    marginTop: 2,
    marginRight: 2,
  },
  colorPreview: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#fff',
    marginLeft: 10,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    width: '90%',
    maxHeight: '80%',
  },
  colorPickerButton: {
    backgroundColor: '#B8651B',
    padding: 12,
    borderRadius: 5,
    alignItems: 'center',
    marginTop: 15,
  },
  colorPickerButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default ContentSection;