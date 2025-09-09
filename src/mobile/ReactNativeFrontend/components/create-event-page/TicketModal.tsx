import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Modal,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Alert,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";

interface TicketType {
  naziv: string;
  cena: number;
  opis: string;
  vaziOd: Date;
  vaziDo: Date;
  maxKolicina: number;
}

interface TicketModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (ticket: TicketType) => void;
  eventStart: Date;
  eventEnd: Date;
  initialTicket?: TicketType | null;
}

const PLACEHOLDER_COLOR = "#8A8A8A";

const TicketModal = ({
  visible,
  onClose,
  onSave,
  eventStart,
  eventEnd,
  initialTicket = null,
}: TicketModalProps) => {
  const [naziv, setNaziv] = useState("");
  const [cena, setCena] = useState("");
  const [opis, setOpis] = useState("");
  const [vaziOd, setVaziOd] = useState<Date>(eventStart);
  const [vaziDo, setVaziDo] = useState<Date>(eventEnd);
  const [maxKolicina, setMaxKolicina] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [showVaziOdPicker, setShowVaziOdPicker] = useState(false);
  const [showVaziDoPicker, setShowVaziDoPicker] = useState(false);

  useEffect(() => {
    if (initialTicket) {
      setNaziv(initialTicket.naziv);
      setCena(initialTicket.cena.toString());
      setOpis(initialTicket.opis);
      setVaziOd(new Date(initialTicket.vaziOd));
      setVaziDo(new Date(initialTicket.vaziDo));
      setMaxKolicina(initialTicket.maxKolicina.toString());
    } else {
      resetForm();
    }
  }, [initialTicket, visible]);

  const resetForm = () => {
    setNaziv("");
    setCena("");
    setOpis("");
    setVaziOd(eventStart);
    setVaziDo(eventEnd);
    setMaxKolicina("");
  };

  const formatDateForDisplay = (date: Date) => {
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}.${month}.${year}.`;
  };

  // --- helperi za bezbedno parsiranje brojeva ---
  const parsePrice = (val: string) => {
    const normalized = val.replace(",", ".");
    const n = Number(normalized);
    return Number.isFinite(n) ? n : NaN;
  };
  const parseQty = (val: string) => {
    const n = Number(val);
    return Number.isInteger(n) ? n : NaN;
  };

  const handleSave = () => {
    if (isSaving) return;
    setIsSaving(true);

    if (!naziv || !cena || !opis || !maxKolicina) {
      Alert.alert("Greška", "Molimo popunite sva obavezna polja");
      setIsSaving(false);
      return;
    }

    const cenaNum = parsePrice(cena);
    const kolicinaNum = parseQty(maxKolicina);

    if (Number.isNaN(cenaNum)) {
      Alert.alert("Greška", "Cena mora biti broj (npr. 0, 100 ili 199.99).");
      setIsSaving(false);
      return;
    }
    if (cenaNum < 0) {
      Alert.alert("Greška", "Cena ne može biti negativna.");
      setIsSaving(false);
      return;
    }

    if (Number.isNaN(kolicinaNum)) {
      Alert.alert("Greška", "Količina mora biti ceo broj (0 ili veći).");
      setIsSaving(false);
      return;
    }
    if (kolicinaNum < 0) {
      Alert.alert("Greška", "Količina ne može biti negativna.");
      setIsSaving(false);
      return;
    }

    if (vaziDo < vaziOd) {
      Alert.alert("Greška", "Datum završetka mora biti nakon datuma početka");
      setIsSaving(false);
      return;
    }

    onSave({
      naziv,
      cena: cenaNum,
      opis,
      vaziOd,
      vaziDo,
      maxKolicina: kolicinaNum,
    });

    if (!initialTicket) {
      resetForm();
    }

    setIsSaving(false);
    onClose();
  };

  const onVaziOdChange = (event: any, selectedDate?: Date) => {
    setShowVaziOdPicker(Platform.OS === "ios");
    if (selectedDate) {
      setVaziOd(selectedDate);
      if (vaziDo < selectedDate) {
        const newEndDate = new Date(selectedDate);
        newEndDate.setDate(newEndDate.getDate() + 1);
        setVaziDo(newEndDate);
      }
    }
  };

  const onVaziDoChange = (event: any, selectedDate?: Date) => {
    setShowVaziDoPicker(Platform.OS === "ios");
    if (selectedDate) {
      setVaziDo(selectedDate);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalBackground}>
        <View style={styles.modalContent}>
          <Text style={styles.title}>
            {initialTicket ? "Izmena karte" : "Kreiranje karte"}
          </Text>

          <Text style={styles.label}>Naziv*</Text>
          <TextInput
            style={styles.input}
            value={naziv}
            onChangeText={setNaziv}
            placeholder="Unesite naziv"
            placeholderTextColor={PLACEHOLDER_COLOR}
          />

          <Text style={styles.label}>Cena (RSD)*</Text>
          <TextInput
            style={styles.input}
            value={cena}
            onChangeText={setCena}
            keyboardType="numeric"
            placeholder="Unesite cenu"
            placeholderTextColor={PLACEHOLDER_COLOR}
          />

          <Text style={styles.label}>Opis*</Text>
          <TextInput
            style={[styles.input, styles.multilineInput]}
            value={opis}
            onChangeText={setOpis}
            multiline
            placeholder="Unesite opis"
            placeholderTextColor={PLACEHOLDER_COLOR}
          />

          <View style={styles.rowContainer}>
            <View style={styles.halfInputContainer}>
              <Text style={styles.label}>Važi od*</Text>
              <TouchableOpacity
                style={styles.dateInput}
                onPress={() => setShowVaziOdPicker(true)}
              >
                <Text>{formatDateForDisplay(vaziOd)}</Text>
              </TouchableOpacity>
              {(showVaziOdPicker || Platform.OS === "ios") && (
                <DateTimePicker
                  value={vaziOd}
                  mode="date"
                  display="default"
                  onChange={onVaziOdChange}
                  minimumDate={eventStart}
                  maximumDate={eventEnd}
                />
              )}
            </View>

            <View style={styles.halfInputContainer}>
              <Text style={styles.label}>Važi do*</Text>
              <TouchableOpacity
                style={styles.dateInput}
                onPress={() => setShowVaziDoPicker(true)}
              >
                <Text>{formatDateForDisplay(vaziDo)}</Text>
              </TouchableOpacity>
              {(showVaziDoPicker || Platform.OS === "ios") && (
                <DateTimePicker
                  value={vaziDo}
                  mode="date"
                  display="default"
                  onChange={onVaziDoChange}
                  minimumDate={vaziOd}
                  maximumDate={eventEnd}
                />
              )}
            </View>
          </View>

          <Text style={styles.label}>Maksimalno karata*</Text>
          <TextInput
            style={styles.input}
            value={maxKolicina}
            onChangeText={setMaxKolicina}
            keyboardType="numeric"
            placeholder="Unesite količinu"
            placeholderTextColor={PLACEHOLDER_COLOR}
          />

          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.buttonCancel} onPress={onClose}>
              <Text style={styles.buttonText}>Otkaži</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.buttonConfirm, isSaving && styles.buttonDisabled]}
              onPress={handleSave}
              disabled={isSaving}
            >
              <Text style={styles.buttonText}>
                {isSaving ? "Čuvanje..." : "Sačuvaj"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalBackground: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    backgroundColor: "white",
    marginHorizontal: 20,
    borderRadius: 10,
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    padding: 10,
    marginBottom: 15,
  },
  multilineInput: {
    textAlignVertical: "top",
    height: 80,
    minHeight: 40,
  },
  dateInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    padding: 10,
    marginBottom: 15,
    justifyContent: "center",
  },
  label: {
    marginBottom: 5,
    fontWeight: "600",
  },
  rowContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  halfInputContainer: {
    flex: 0.48,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  buttonConfirm: {
    backgroundColor: "#B8651B",
    padding: 12,
    borderRadius: 5,
    alignItems: "center",
    flex: 1,
    marginLeft: 10,
  },
  buttonCancel: {
    backgroundColor: "#333333",
    padding: 12,
    borderRadius: 5,
    alignItems: "center",
    flex: 1,
    marginRight: 10,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "white",
    fontWeight: "600",
  },
});

export default TicketModal;
