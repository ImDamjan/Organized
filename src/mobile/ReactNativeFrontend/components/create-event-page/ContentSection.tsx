import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Modal,
  ScrollView
} from "react-native";
import LocationPicker from "../util/LocationPicker";
import Slider from '@react-native-community/slider';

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

export type SadrzajItem = {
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

const COLORS = [
  '#B8651B', '#FF5733', '#33FF57', '#3357FF', '#F033FF',
  '#33FFF5', '#FF33A8', '#8A33FF', '#FFC733', '#33FFBD'
];

// Uniformna boja placeholdera (kao u ostatku app-a)
const PLACEHOLDER_COLOR = "#8A8A8A";

const ContentSection: React.FC<ContentSectionProps> = ({
  sadrzaj,
  setSadrzaj,
  onDeleteSadrzaj,
  eventLocation,
}) => {
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [currentColorIndex, setCurrentColorIndex] = useState<number | null>(null);

  // ——— MUTATORI ———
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
      stavke: [{ imeStavke: "", kolicinaStavke: "" }],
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

  const removeStavka = (sIndex: number, standIndex: number, stavkaIndex: number) => {
    const copy = [...sadrzaj];
    copy[sIndex].stand[standIndex].stavke.splice(stavkaIndex, 1);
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
    // Čišćenje unosa za količinu: samo cifre
    const cleaned = key === "kolicinaStavke" ? value.replace(/[^\d]/g, "") : value;
    copy[sIndex].stand[standIndex].stavke[stavkaIndex][key] = cleaned;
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
                placeholder="Tip sadržaja* (npr. Hrana)"
                value={s.tip}
                onChangeText={(v) => updateSadrzajTip(i, v)}
                style={styles.input}
                placeholderTextColor={PLACEHOLDER_COLOR}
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

          {/* Lista štandova */}
          {s.stand.map((stand, si) => (
            <View key={si} style={styles.standBox}>
              <TextInput
                placeholder="Naziv štanda*"
                value={stand.nazivStanda}
                onChangeText={(v) => updateStandNaziv(i, si, v)}
                style={styles.input}
                placeholderTextColor={PLACEHOLDER_COLOR}
              />
              <TextInput
                placeholder="Dobavljač*"
                value={stand.dobavljac}
                onChangeText={(v) => updateStandDobavljac(i, si, v)}
                style={styles.input}
                placeholderTextColor={PLACEHOLDER_COLOR}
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
              <Text style={{ marginBottom: 4 }}>Stavke:*</Text>
              {stand.stavke.map((stavka, svi) => (
                <View key={svi} style={styles.stavkaRow}>
                  <TextInput
                    placeholder="Ime stavke* (samo slova)"
                    value={stavka.imeStavke}
                    onChangeText={(v) => updateStavka(i, si, svi, "imeStavke", v)}
                    style={[styles.input, { flex: 1 }]}
                    placeholderTextColor={PLACEHOLDER_COLOR}
                  />
                  <TextInput
                    placeholder="Količina* (samo cifre)"
                    value={stavka.kolicinaStavke}
                    keyboardType="numeric"
                    onChangeText={(v) => updateStavka(i, si, svi, "kolicinaStavke", v)}
                    style={[styles.input, { width: 100 }]}
                    placeholderTextColor={PLACEHOLDER_COLOR}
                  />
                  {stand.stavke.length > 1 && (
                    <TouchableOpacity
                      onPress={() => removeStavka(i, si, svi)}
                      style={styles.removeStavkaButton}
                      hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                    >
                      <Text style={styles.removeStavkaText}>×</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))}
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <TouchableOpacity onPress={() => addStavka(i, si)}>
                  <Text style={{ color: "#B8651B", marginTop: 5 }}>
                    + Dodaj stavku
                  </Text>
                </TouchableOpacity>
                {s.stand.length > 1 && (
                  <TouchableOpacity onPress={() => {
                    const copy = [...sadrzaj];
                    copy[i].stand.splice(si, 1);
                    setSadrzaj(copy);
                  }}>
                    <Text style={{ color: "red", marginTop: 5 }}>
                      Ukloni štand
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))}

          {/* Uvek prikaži opciju da dodaš još jedan štand za ovaj sadržaj */}
          <TouchableOpacity
            onPress={() => addStand(i)}
            style={{ marginVertical: 6 }}
          >
            <Text style={{ color: "#B8651B", marginLeft: 12, fontFamily: "Rubik" }}>
              + Dodaj štand
            </Text>
          </TouchableOpacity>
        </View>
      ))}

      {/* Color picker modal */}
      <Modal
        visible={showColorPicker}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowColorPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Odaberite boju</Text>
            <ScrollView contentContainerStyle={styles.colorGrid}>
              {COLORS.map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[styles.colorOption, { backgroundColor: color }]}
                  onPress={() => {
                    if (currentColorIndex !== null) {
                      updateSadrzajColor(currentColorIndex, color);
                      setShowColorPicker(false);
                    }
                  }}
                />
              ))}
            </ScrollView>
            <View style={styles.sliderContainer}>
              <Text style={styles.sliderLabel}>Intenzitet:</Text>
              <Slider
                style={{ width: '100%', height: 40 }}
                minimumValue={0}
                maximumValue={1}
                step={0.1}
                value={1}
                minimumTrackTintColor="#B8651B"
                maximumTrackTintColor="#000000"
                onValueChange={(value) => {
                  if (currentColorIndex !== null) {
                    const currentColor = sadrzaj[currentColorIndex].color || "#B8651B";
                    const alpha = Math.floor(value * 255).toString(16).padStart(2, '0');
                    // #RRGGBB + AA (React Native podržava #RRGGBBAA)
                    const newColor =
                      currentColor.length === 7
                        ? `${currentColor}${alpha}`
                        : `${currentColor.slice(0, 7)}${alpha}`;
                    updateSadrzajColor(currentColorIndex, newColor);
                  }
                }}
              />
            </View>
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
    alignItems: 'center'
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
    marginBottom: 30,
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
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center'
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 15
  },
  colorOption: {
    width: 50,
    height: 50,
    margin: 5,
    borderRadius: 5
  },
  sliderContainer: {
    width: '100%',
    marginBottom: 15
  },
  sliderLabel: {
    marginBottom: 5,
    fontFamily: 'Rubik'
  },
  colorPickerButton: {
    backgroundColor: '#B8651B',
    padding: 12,
    borderRadius: 5,
    alignItems: 'center',
  },
  colorPickerButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  removeStavkaButton: {
    backgroundColor: 'transparent',
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 10,
    marginLeft: -4
  },
  removeStavkaText: {
    color: '#B10606',
    fontSize: 20,
    lineHeight: 20,
    fontWeight: 'bold'
  }
});

export default ContentSection;
