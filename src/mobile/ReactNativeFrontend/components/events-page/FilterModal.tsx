import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Platform,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import categories from '../../data/searchCategories.json';
import cities from '../../data/serbianCities.json';

type FilterModalProps = {
  visible: boolean;
  onClose: () => void;
  onApplyFilters: (filters: {
    category: string;
    location: string;
    date: Date | null;
  }) => void;
};

const FilterModal = ({
  visible,
  onClose,
  onApplyFilters,
}: FilterModalProps) => {
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    if (visible) {
      setCategory("");
      setLocation("");
      setDate(null);
    }
  }, [visible]);

  const handleConfirm = () => {
    onApplyFilters({ category, location, date });
    onClose();
  };

  const handleReset = () => {
    setCategory("");
    setLocation("");
    setDate(null);
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Izaberi filtere</Text>

          <Text style={styles.label}>Kategorija</Text>
          
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={category}
              onValueChange={(value) => setCategory(value)}
              style={styles.picker}
              itemStyle={styles.pickerItem}
            >
              <Picker.Item label="Sve kategorije" value="" />
              {categories.map((category, index) => (
                <Picker.Item key={index} label={category} value={category} />
              ))}
            </Picker>
          </View>
          

          <Text style={styles.label}>Grad</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={location}
              onValueChange={(value) => setLocation(value)}
              style={styles.picker}
              itemStyle={styles.pickerItem}
            >
              <Picker.Item label="Svi gradovi" value="" />
              {cities.map((city, index) => (
                <Picker.Item key={index} label={city} value={city} />
              ))}
            </Picker>
          </View>

          <Text style={styles.label}>Datum</Text>
          <TouchableOpacity
            onPress={() => setShowDatePicker(true)}
            style={styles.dateButton}
          >
            <Text style={!date ? styles.placeholderText : styles.dateText}>
              {date ? date.toLocaleDateString('sr-RS') : "Izaberi datum..."}
            </Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={date || new Date()}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              minimumDate={new Date()}
              onChange={(event, selectedDate) => {
                setShowDatePicker(Platform.OS === "ios");
                if (selectedDate) setDate(selectedDate);
              }}
            />
          )}

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={styles.smallButtonPrimary}
              onPress={handleConfirm}
            >
              <Text style={styles.buttonText}>Primeni</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.smallButtonOutline}
              onPress={handleReset}
            >
              <Text style={styles.resetText}>Resetuj</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  modal: {
    margin: 20,
    backgroundColor: "#fff",
    padding: 24,
    borderRadius: 10,
  },
  title: {
    fontSize: 18,
    fontFamily: "Rubik-Medium",
    marginBottom: 16,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    marginBottom: 10,
    overflow: 'hidden',
  },
  picker: {
    height: 50, 
  },
  pickerItem: {
    fontSize: 14, 
  },
  closeButton: {
    position: "absolute",
    top: 10,
    right: 20,
    zIndex: 10,
    padding: 5,
  },
  closeButtonText: {
    fontSize: 24,
    color: "#333333",
  },
  label: {
    marginTop: 10,
    marginBottom: 6, 
    fontFamily: "Rubik-Medium",
    fontSize: 14,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 8,
    borderRadius: 6,
    marginBottom: 10,
  },
  dateButton: {
    padding: 12,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    marginBottom: 16,
  },
  dateText: {
    fontSize: 16,
  },
  applyButton: {
    marginTop: 20,
    backgroundColor: "#B8651B",
    paddingVertical: 14,
    alignItems: "center",
    borderRadius: 8,
  },
  buttonText: {
    color: "#fff",
    fontFamily: "Rubik-Medium",
    fontSize: 15,
  },
  resetButton: {
    marginTop: 10,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#B8651B",
  },
  resetText: {
    color: "#B8651B",
    fontFamily: "Rubik-Medium",
    fontSize: 15,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
    gap: 10,
  },
  smallButtonPrimary: {
    flex: 1,
    backgroundColor: "#B8651B",
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 8,
  },
  smallButtonOutline: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#B8651B",
  },
  placeholderText: {
    color: "#999",
    fontSize: 16,
    fontFamily: "Rubik"
  },
});

export default FilterModal;