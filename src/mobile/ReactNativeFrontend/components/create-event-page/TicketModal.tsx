import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  Modal,
  StyleSheet,
  TouchableOpacity,
} from "react-native";

interface TicketModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (ticket: {
    naziv: string;
    cena: number;
    opis: string;
    vaziOd: string;
    vaziDo: string;
    maxKolicina: number;
  }) => void;
}

const TicketModal = ({ visible, onClose, onSave }: TicketModalProps) => {
  const [naziv, setNaziv] = useState("");
  const [cena, setCena] = useState("");
  const [opis, setOpis] = useState("");
  const [vaziOd, setVaziOd] = useState("");
  const [vaziDo, setVaziDo] = useState("");
  const [maxKolicina, setMaxKolicina] = useState("");

  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    if (isSaving) return;
    setIsSaving(true);
    onSave({
      naziv,
      cena: parseFloat(cena),
      opis,
      vaziOd: new Date(vaziOd).toISOString(),
      vaziDo: new Date(vaziDo).toISOString(),
      maxKolicina: parseInt(maxKolicina),
    });
    onClose();
    setNaziv("");
    setCena("");
    setOpis("");
    setVaziOd("");
    setVaziDo("");
    setMaxKolicina("");
  };

  return (
    <Modal visible={visible} animationType="slide" style={styles.modal}>
      <View style={styles.modalBackground}>
        <View style={styles.modalContent}>
          <Text style={styles.title}>Kreiranje karte</Text>

          <Text style={styles.label}>Naziv</Text>
          <TextInput
            style={styles.input}
            value={naziv}
            onChangeText={setNaziv}
          />

          <Text style={styles.label}>Cena</Text>
          <TextInput
            style={styles.input}
            value={cena}
            onChangeText={setCena}
            keyboardType="numeric"
          />

          <Text style={styles.label}>Opis</Text>
          <TextInput style={styles.input} value={opis} onChangeText={setOpis} />

          <View style={styles.rowContainer}>
            <View style={styles.halfInputContainer}>
              <Text style={styles.label}>Početak važenja</Text>
              <TextInput
                style={styles.input}
                value={vaziOd}
                onChangeText={setVaziOd}
              />
            </View>

            <View style={[styles.halfInputContainer, { marginLeft: 10 }]}>
              <Text style={styles.label}>Kraj važenja</Text>
              <TextInput
                style={styles.input}
                value={vaziDo}
                onChangeText={setVaziDo}
              />
            </View>
          </View>

          <Text style={styles.label}>Maksimalno karata</Text>
          <TextInput
            style={styles.input}
            value={maxKolicina}
            onChangeText={setMaxKolicina}
            keyboardType="numeric"
          />

          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.buttonConfirm} onPress={handleSave}>
              <Text style={styles.buttonText}>Sačuvaj</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.buttonCancel, { marginLeft: 10 }]}
              onPress={onClose}
            >
              <Text style={styles.buttonText}>Otkaži</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modal: {
    marginHorizontal: 20,
  },
  modalBackground: {
    flex: 1,
    justifyContent: "center",
    marginHorizontal: 10,
  },
  modalContent: {
    flex: 1,
    padding: 20,
    marginHorizontal: 10,
  },
  title: {
    fontSize: 28,
    fontFamily: "Rubik-Semibold",
    color: "#333333",
    marginVertical: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    padding: 10,
    marginBottom: 15,
  },
  label: {
    marginBottom: 5,
    fontFamily: "Rubik",
  },
  rowContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  halfInputContainer: {
    flex: 1,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },

  buttonConfirm: {
    flex: 1,
    backgroundColor: "#B8651B",
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: "center",
  },
  buttonCancel: {
    flex: 1,
    backgroundColor: "#333333",
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
});

export default TicketModal;
