import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
} from "react-native";

type Props = {
  contentName: string;
};

const ContentDetailsSection = ({ contentName }: Props) => {
  const [supplier, setSupplier] = useState("");
  const [suppliers, setSuppliers] = useState<string[]>([]);

  const handleAddSupplier = () => {
    if (supplier.trim()) {
      setSuppliers((prev) => [...prev, supplier.trim()]);
      setSupplier("");
    }
  };

  const handleDelete = (index: number) => {
    Alert.alert(
      "Brisanje dobavljača",
      `Da li želiš da obrišeš "${suppliers[index]}"?`,
      [
        { text: "Otkaži", style: "cancel" },
        {
          text: "Obriši",
          style: "destructive",
          onPress: () => {
            setSuppliers((prev) => prev.filter((_, i) => i !== index));
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Dobavljači za: {contentName}</Text>

      {suppliers.map((s, index) => (
        <View key={index} style={styles.itemBox}>
          <Text style={styles.itemText}>{s}</Text>
          <TouchableOpacity onPress={() => handleDelete(index)}>
            <Text style={styles.deleteIcon}>🗑️</Text>
          </TouchableOpacity>
        </View>
      ))}

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Unesi ime dobavljača"
          value={supplier}
          onChangeText={setSupplier}
        />
        <TouchableOpacity style={styles.addBtn} onPress={handleAddSupplier}>
          <Text style={styles.addText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#fff",
    flex: 1,
  },
  title: {
    fontFamily: "Rubik-Semibold",
    fontSize: 18,
    marginBottom: 16,
    color: "#333",
  },
  itemBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 12,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginBottom: 8,
  },
  itemText: {
    fontFamily: "Rubik",
    fontSize: 14,
  },
  deleteIcon: {
    fontSize: 18,
    color: "#D00",
  },
  inputRow: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    marginTop: 12,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 6,
    padding: 10,
    fontFamily: "Rubik",
  },
  addBtn: {
    backgroundColor: "#B8651B",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 6,
  },
  addText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});

export default ContentDetailsSection;
