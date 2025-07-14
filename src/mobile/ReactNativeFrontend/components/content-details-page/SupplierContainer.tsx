import React from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
  Image,
} from "react-native";
import SupplierItemRow from "./SupplierItemRow";

type SupplierItem = {
  id: string;
  name: string;
  quantity: string;
};

type Supplier = {
  id: string;
  name: string;
  items: SupplierItem[];
};

type Props = {
  supplier: Supplier;
  onUpdateSupplierName: (id: string, name: string) => void;
  onAddItem: (supplierId: string) => void;
  onUpdateItem: (
    supplierId: string,
    itemId: string,
    field: "name" | "quantity",
    value: string
  ) => void;
  onDeleteItem: (supplierId: string, itemId: string) => void;
  onDeleteSupplier: (supplierId: string) => void;
};

const SupplierContainer = ({
  supplier,
  onUpdateSupplierName,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onDeleteSupplier,
}: Props) => {
  const confirmDeleteSupplier = () => {
    Alert.alert(
      "Brisanje dobavljača",
      "Da li si siguran da želiš da obrišeš ovog dobavljača?",
      [
        { text: "Otkaži", style: "cancel" },
        {
          text: "Obriši",
          style: "destructive",
          onPress: () => onDeleteSupplier(supplier.id),
        },
      ]
    );
  };

  return (
    <View style={styles.supplierContainer}>
      <View style={styles.supplierHeader}>
        <TextInput
          placeholder="Naziv dobavljača"
          value={supplier.name}
          onChangeText={(text) => onUpdateSupplierName(supplier.id, text)}
          style={styles.supplierNameInput}
        />
        <TouchableOpacity onPress={confirmDeleteSupplier}>
          <Image
            source={require("../../assets/images/delete-icon.png")}
            style={styles.deleteButton}
          />
        </TouchableOpacity>
      </View>

      {supplier.items.map((item) => (
        <SupplierItemRow
          key={item.id}
          itemName={item.name}
          quantity={item.quantity}
          onChangeName={(val) =>
            onUpdateItem(supplier.id, item.id, "name", val)
          }
          onChangeQuantity={(val) =>
            onUpdateItem(supplier.id, item.id, "quantity", val)
          }
          onDelete={() => {
            Alert.alert(
              "Brisanje stavke",
              "Da li si siguran da želiš da obrišeš ovu stavku?",
              [
                { text: "Otkaži", style: "cancel" },
                {
                  text: "Obriši",
                  style: "destructive",
                  onPress: () => onDeleteItem(supplier.id, item.id),
                },
              ]
            );
          }}
        />
      ))}

      <TouchableOpacity
        style={styles.addItemButton}
        onPress={() => onAddItem(supplier.id)}
      >
        <Text style={styles.addItemButtonText}>＋ Dodaj stavku</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  supplierContainer: {
    marginBottom: 24,
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#aaa",
  },
  supplierHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  supplierNameInput: {
    flex: 1,
    fontFamily: "Rubik",
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: "#fff",
  },
  deleteButton: {
    marginLeft: 12,
    width: 30,
    height: 30,
  },
  addItemButton: {
    marginTop: 8,
  },
  addItemButtonText: {
    color: "#B8651B",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  saveButton: {
    marginTop: 16,
    backgroundColor: "#4CAF50",
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: "center",
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});

export default SupplierContainer;
