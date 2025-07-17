import React, { useState,useEffect } from "react";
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

          <Text style={styles.title}>Izaberi filtere:</Text>

          <Text style={styles.label}>Kategorija</Text>
          
          <View style={styles.picker}>
            <Picker
            
            selectedValue={category}
            onValueChange={(value) => setCategory(value)}
          >
            <Picker.Item label="Sve" value="" />
            <Picker.Item label="Hrana" value="Hrana" />
            <Picker.Item label="Piće" value="Piće" />
            <Picker.Item label="Muzika" value="Muzika" />
            <Picker.Item label="Zabava" value="Zabava" />
            <Picker.Item label="Smeštaj" value="Smeštaj" />
            <Picker.Item label="Na otvorenom" value="Na otvorenom" />
            <Picker.Item label="Obrazovanje" value="Obrazovanje" />
          </Picker>

          </View>
          

          <Text style={styles.label}>Grad</Text>
          <TextInput
            value={location}
            onChangeText={setLocation}
            placeholder="Unesi grad..."
            style={styles.input}
          />

          <Text style={styles.label}>Datum</Text>
          <TouchableOpacity
            onPress={() => setShowDatePicker(true)}
            style={styles.dateButton}
          >
            <Text style={!date ? styles.placeholderText : undefined}>
  {date ? date.toDateString() : "Izaberi datum..."}
</Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={date || new Date()}
              mode="date"
              display="default"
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
  picker:{
    height: 40,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    justifyContent: "center"
  },
  closeButton: {
    position: "absolute",
    top: 10,
    right: 10,
    zIndex: 10,
    padding: 5,
  },
  closeButtonText: {
    fontSize: 24,
    color: "#333333",
  },
  label: {
    marginTop: 10,
    marginBottom: 10,
    fontWeight: "bold",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 8,
    borderRadius: 6,
    marginBottom: 10,
  },
  dateButton: {
    padding: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    marginBottom: 16,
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
    fontSize: 16,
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
    fontSize: 14,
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
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 8,
  },

  smallButtonOutline: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#B8651B",
  },
  placeholderText: {
  color: "#999",
},
});

export default FilterModal;
