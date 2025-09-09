import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  useColorScheme,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import categories from "../../data/searchCategories.json";
import cities from "../../data/serbianCities.json";

export type FiltersShape = {
  category: string;
  location: string;
  startDate: Date | null;
  endDate: Date | null;
};

type FilterModalProps = {
  visible: boolean;
  onClose: () => void;
  initialFilters: FiltersShape;
  onApplyFilters: (filters: FiltersShape) => void;
};

const PLACEHOLDER_COLOR = "#8A8A8A";
const TEXT_COLOR = "#333333";

// unifikovane vrednosti koje koristimo i za Picker i za "datum" placeholdere
const PICKER_FONT_SIZE = 16;
const PICKER_LINE_HEIGHT = 20;

const FilterModal = ({ visible, onClose, initialFilters, onApplyFilters }: FilterModalProps) => {
  const [category, setCategory] = useState(initialFilters.category);
  const [location, setLocation] = useState(initialFilters.location);
  const [startDate, setStartDate] = useState<Date | null>(initialFilters.startDate);
  const [endDate, setEndDate] = useState<Date | null>(initialFilters.endDate);

  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  useEffect(() => {
    if (visible) {
      setCategory(initialFilters.category);
      setLocation(initialFilters.location);
      setStartDate(initialFilters.startDate);
      setEndDate(initialFilters.endDate);
    }
  }, [visible, initialFilters]);

  const handleConfirm = () => {
    if (startDate && endDate && endDate < startDate) return;
    onApplyFilters({ category, location, startDate, endDate });
    onClose();
  };

  const handleReset = () => {
    const cleared: FiltersShape = { category: "", location: "", startDate: null, endDate: null };
    setCategory(""); setLocation(""); setStartDate(null); setEndDate(null);
    onApplyFilters(cleared);
    onClose();
  };

  const fmt = (d: Date) => d.toLocaleDateString("sr-RS");

  // >>> DODATO: inverzne boje prema sistemskoj temi (za oba Pickera)
  const scheme = useColorScheme(); // 'light' | 'dark' | null
  const isDark = scheme === "dark";
  const inv = {
    text: isDark ? "#111111" : "#FFFFFF",
    placeholder: isDark ? "#444444" : "#DDDDDD",
    containerBg: isDark ? "#FFFFFF" : "#111111",
    border: isDark ? "#CCCCCC" : "#555555",
    icon: isDark ? "#111111" : "#FFFFFF",
    itemFontSize: PICKER_FONT_SIZE,
    itemLineHeight: PICKER_LINE_HEIGHT,
    pickerHeight: Platform.OS === "android" ? 52 : 50,
  };
  // <<< KRAJ dodatka

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Izaberi filtere</Text>

          <Text style={styles.label}>Kategorija</Text>
          <View style={[
            styles.pickerContainer,
            { backgroundColor: inv.containerBg, borderColor: inv.border }
          ]}>
            <Picker
              selectedValue={category}
              onValueChange={(value) => setCategory(value)}
              style={[styles.picker, { height: inv.pickerHeight, backgroundColor: inv.containerBg }]}
              itemStyle={{ fontSize: inv.itemFontSize, lineHeight: inv.itemLineHeight }}
              mode="dropdown"
              dropdownIconColor={inv.icon}                 // ikonica uvek vidljiva
              dropdownIconRippleColor="#DDD"
              prompt="Kategorija"
            >
              <Picker.Item label="Sve kategorije" value="" color={inv.placeholder} />
              {categories.map((cat, i) => (
                <Picker.Item key={i} label={cat} value={cat} color={inv.text} />
              ))}
            </Picker>
          </View>

          <Text style={styles.label}>Grad</Text>
          <View style={[
            styles.pickerContainer,
            { backgroundColor: inv.containerBg, borderColor: inv.border }
          ]}>
            <Picker
              selectedValue={location}
              onValueChange={(value) => setLocation(value)}
              style={[styles.picker, { height: inv.pickerHeight, backgroundColor: inv.containerBg }]}
              itemStyle={{ fontSize: inv.itemFontSize, lineHeight: inv.itemLineHeight }}
              mode="dropdown"
              dropdownIconColor={inv.icon}
              dropdownIconRippleColor="#DDD"
              prompt="Grad"
            >
              <Picker.Item label="Svi gradovi" value="" color={inv.placeholder} />
              {cities.map((city, i) => (
                <Picker.Item key={i} label={city} value={city} color={inv.text} />
              ))}
            </Picker>
          </View>

          <Text style={styles.label}>Datum</Text>

          <TouchableOpacity onPress={() => setShowStartPicker(true)} style={styles.dateButton}>
            <Text
              style={!startDate ? styles.placeholderText : styles.dateText}
              numberOfLines={1}
            >
              {startDate ? fmt(startDate) : "Izaberi početni datum..."}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setShowEndPicker(true)} style={styles.dateButton}>
            <Text
              style={!endDate ? styles.placeholderText : styles.dateText}
              numberOfLines={1}
            >
              {endDate ? fmt(endDate) : "Izaberi krajnji datum..."}
            </Text>
          </TouchableOpacity>

          {showStartPicker && (
            <DateTimePicker
              value={startDate || new Date()}
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              minimumDate={new Date()}
              onChange={(event, selectedDate) => {
                setShowStartPicker(Platform.OS === "ios");
                if (selectedDate) {
                  setStartDate(selectedDate);
                  if (endDate && endDate < selectedDate) setEndDate(null);
                }
              }}
            />
          )}

          {showEndPicker && (
            <DateTimePicker
              value={endDate || (startDate || new Date())}
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              minimumDate={startDate || new Date()}
              onChange={(event, selectedDate) => {
                setShowEndPicker(Platform.OS === "ios");
                if (selectedDate) setEndDate(selectedDate);
              }}
            />
          )}

          {startDate && endDate && endDate < startDate && (
            <Text style={styles.rangeError}>Krajnji datum ne može biti pre početnog.</Text>
          )}

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[
                styles.smallButtonPrimary,
                (startDate && endDate && endDate < startDate) && { opacity: 0.5 },
              ]}
              onPress={handleConfirm}
              disabled={!!(startDate && endDate && endDate < startDate)}
            >
              <Text style={styles.buttonText}>Primeni</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.smallButtonOutline} onPress={handleReset}>
              <Text style={styles.resetText}>Resetuj</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "center", backgroundColor: "rgba(0,0,0,0.3)" },
  modal: { margin: 20, backgroundColor: "#fff", padding: 24, borderRadius: 10 },
  title: { fontSize: 18, fontFamily: "Rubik-Medium", marginBottom: 16, color: "#333" },
  pickerContainer: {
    borderWidth: 1, borderColor: "#ccc", borderRadius: 8, marginBottom: 12,
    paddingVertical: Platform.OS === "android" ? 2 : 0,
    backgroundColor: "#fff", // kontejner je uvek beo (override-ujemo inline za inverziju)
  },
  picker: { height: Platform.OS === "android" ? 52 : 50, backgroundColor: "#fff" },
  pickerItem: { fontSize: PICKER_FONT_SIZE, lineHeight: PICKER_LINE_HEIGHT }, // isto kao datum placeholder
  closeButton: { position: "absolute", top: 10, right: 20, zIndex: 10, padding: 5 },
  closeButtonText: { fontSize: 24, color: "#333333" },
  label: { marginTop: 10, marginBottom: 6, fontFamily: "Rubik-Medium", fontSize: 14, color: "#333" },
  smallHint: { fontSize: 12, color: "#666", marginLeft: 2, marginBottom: 4, fontFamily: "Rubik-Regular" },
  dateButton: {
    paddingVertical: 14, paddingHorizontal: 12, borderWidth: 1, borderColor: "#ccc",
    borderRadius: 8, marginBottom: 14, backgroundColor: "#fff",
  },
  dateText: {
    fontSize: PICKER_FONT_SIZE,
    lineHeight: PICKER_LINE_HEIGHT,
    color: "#333",
    fontFamily: "Rubik",
  },
  placeholderText: {
    color: PLACEHOLDER_COLOR,
    fontSize: PICKER_FONT_SIZE,
    lineHeight: PICKER_LINE_HEIGHT,
    fontFamily: "Rubik",
  },
  rangeError: { color: "#cc0000", marginTop: 6, fontSize: 12, fontFamily: "Rubik" },
  buttonText: { color: "#fff", fontFamily: "Rubik-Medium", fontSize: 15 },
  resetText: { color: "#B8651B", fontFamily: "Rubik-Medium", fontSize: 15 },
  buttonRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 20, gap: 10 },
  smallButtonPrimary: { flex: 1, backgroundColor: "#B8651B", paddingVertical: 12, alignItems: "center", borderRadius: 8 },
  smallButtonOutline: { flex: 1, paddingVertical: 12, alignItems: "center", borderRadius: 8, borderWidth: 1, borderColor: "#B8651B" },
});

export default FilterModal;
