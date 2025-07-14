import React from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  Alert
} from "react-native";
import { useState, useEffect } from "react";
import DropDownPicker from "react-native-dropdown-picker";
type Props = {
  visible: boolean;
  onClose: () => void;
  onSave: (ticket: {
    name: string;
    price: string;
    currency: string;
    description: string;
    start: string;
    end: string;
  }) => void;
};

const TicketModal = ({ visible, onClose, onSave }: Props) => {
  const [name, setName] = React.useState("");
  const [price, setPrice] = React.useState("");
  const [start, setStart] = React.useState("");
  const [end, setEnd] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [currency, setCurrency] = React.useState("RSD");

  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("RSD");
  const [items, setItems] = useState([
    { label: "RSD", value: "RSD" },
    { label: "EUR", value: "EUR" },
    { label: "USD", value: "USD" },
  ]);

  useEffect(() => {
    if (visible) {
      setName("");
      setPrice("");
      setStart("");
      setEnd("");
      setDescription("");
    }
  }, [visible]);

  useEffect(() => {
    const handleBack = () => {
      if (visible) {
        onClose();
        return true;
      }
      return false;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      handleBack
    );

    return () => backHandler.remove();
  }, [visible, onClose]);

    const handleSave = () => {
  if (!name || !price || !currency || !description || !start || !end) {
    Alert.alert("Greška", "Popuni sva polja pre nego što sačuvaš kartu.");
    return;
  }
    else {
      onSave({ name, price, description, start, end, currency });
      setName("");
      setPrice("");
      setStart("");
      setEnd("");
      setDescription("");
      setCurrency("");
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.modal}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeText}>×</Text>
          </TouchableOpacity>

          <Text style={styles.label}>Naziv karte</Text>
          <TextInput style={styles.input} value={name} onChangeText={setName} />

          <View style={styles.row}>
            <View style={styles.halfInputContainer}>
              <Text style={styles.label}>Početak važenja</Text>
              <TextInput
                style={styles.input}
                value={start}
                onChangeText={setStart}
              />
            </View>
            <View style={styles.halfInputContainer}>
              <Text style={styles.label}>Završetak važenja</Text>
              <TextInput
                style={styles.input}
                value={end}
                onChangeText={setEnd}
              />
            </View>
          </View>

          <Text style={styles.label}>Opis karte</Text>
          <TextInput
            style={[styles.input, { height: 100 }]}
            multiline
            value={description}
            onChangeText={setDescription}
          />

          <View style={[styles.row, { alignItems: "center" }]}>
            <View style={{ flex: 7, marginRight: 10 }}>
              <Text style={styles.label}>Cena karte</Text>
              <TextInput
                style={styles.input}
                value={price}
                onChangeText={setPrice}
                keyboardType="number-pad"
              />
            </View>

            <View style={{ flex: 3 }}>
              <Text style={styles.val}>Valuta</Text>
              <DropDownPicker
                open={open}
                value={value}
                items={items}
                setOpen={setOpen}
                setValue={(val) => {
                  setValue(val);
                  setCurrency(val);
                }}
                setItems={setItems}
                style={{
                  borderColor: "#aaa",
                  paddingHorizontal: 8,
                }}
                dropDownContainerStyle={{
                  borderColor: "#aaa",
                }}
                listMode="MODAL"
                zIndex={1000}
              />
            </View>
          </View>

          <Text style={styles.postScript}>
            *Napisati "0" ukoliko je karta besplatna
          </Text>

          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveText}>Sačuvaj</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    width: "100%",
    backgroundColor: "#00000099",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 10,
  },
  closeButton: {
    alignSelf: "flex-end",
  },
  closeText: {
    fontSize: 26,
    color: "#000",
  },
  label: {
    fontFamily: "Rubik-Medium",
    fontSize: 14,
    marginTop: 10,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 6,
    padding: 10,
    fontFamily: "Rubik",
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-end",
  },
  halfInputContainer: {
    flex: 1,
  },
  dollar: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 10,
  },
  saveButton: {
    backgroundColor: "#B8651B",
    padding: 14,
    marginTop: 20,
    borderRadius: 6,
    alignItems: "center",
  },
  saveText: {
    color: "#fff",
    fontFamily: "Rubik-Medium",
    fontSize: 16,
  },
  postScript: {
    marginTop: -2,
    marginLeft: 5,
    fontFamily: "Rubik-Italic",
    fontSize: 13,
  },
  picker: {
    borderWidth: 1,
    borderColor: "#333333",
  },
  val: {
    fontFamily: "Rubik-Medium",
    fontSize: 14,
  },
});

export default TicketModal;
