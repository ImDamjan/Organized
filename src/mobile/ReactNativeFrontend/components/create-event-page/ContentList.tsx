import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/types";



const ContentItemList = () => {
  const [items, setItems] = useState<string[]>([]);
  const [adding, setAdding] = useState(false);
  const [newItem, setNewItem] = useState("");

  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const handleAdd = () => {
    if (newItem.trim()) {
      setItems((prev) => [...prev, newItem.trim()]);
      setNewItem("");
      setAdding(false);
    }
  };

  const handleDelete = (index: number) => {
    Alert.alert(
      "Brisanje stavke",
      `Da li želiš da obrišeš "${items[index]}"?`,
      [
        { text: "Otkaži", style: "cancel" },
        {
          text: "Obriši",
          style: "destructive",
          onPress: () =>
            setItems((prev) => prev.filter((_, i) => i !== index)),
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sadržaj</Text>

     {items.map((item, index) => (
  <TouchableOpacity
    key={index}
    style={styles.itemBox}
    onPress={() => navigation.navigate("ContentItemDetails", { itemName: item })}
  >
    <Text style={styles.itemText}>{item}</Text>
    <TouchableOpacity onPress={() => handleDelete(index)}>
      <Image
        source={require("../../assets/images/delete-icon.png")}
        style={styles.deleteIcon}
      />
    </TouchableOpacity>
  </TouchableOpacity>
))}

      {adding ? (
        <View style={styles.addRow}>
          <TextInput
            style={styles.input}
            placeholder="Naziv stavke"
            value={newItem}
            onChangeText={setNewItem}
          />
          <TouchableOpacity style={styles.confirmBtn} onPress={handleAdd}>
            <Text style={styles.confirmText}>+</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity style={styles.addButton} onPress={() => setAdding(true)}>
          <Text style={styles.addButtonText}>＋</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 50,
    alignItems: "center",
  },
  title: {
    fontSize: 20,
    fontFamily: "Rubik-Semibold",
    marginBottom: 20,
    color: "#333",
  },
  itemBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 6,
    padding: 10,
    marginBottom: 10,
    width: "100%",
    justifyContent: "space-between",
  },
  itemText: {
    fontFamily: "Rubik",
    fontSize: 14,
    color: "#333",
  },
  deleteIcon: {
    width: 24,
    height: 24,
  },
  addRow: {
    flexDirection: "row",
    width: "100%",
    alignItems: "center",
    marginBottom: 10,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 6,
    padding: 10,
    fontFamily: "Rubik",
    marginRight: 8,
  },
  confirmBtn: {
    width: 40,
    backgroundColor: "#B8651B",
    padding: 10,
    borderRadius: 6,
    alignItems: "center"
  },
  confirmText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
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
});

export default ContentItemList;