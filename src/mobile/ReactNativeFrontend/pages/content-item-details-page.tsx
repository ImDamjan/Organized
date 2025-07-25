import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";
import SupplierContainer from "../components/content-details-page/SupplierContainer";
import { SafeAreaView } from "react-native-safe-area-context";
type Props = NativeStackScreenProps<RootStackParamList, "ContentItemDetails">;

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

const ContentItemDetailsPage = ({ route }: Props) => {
  const { itemName } = route.params;

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  const addSupplier = () => {
    const newSupplier: Supplier = {
      id: Date.now().toString(),
      name: "",
      items: [],
    };
    setSuppliers((prev) => [...prev, newSupplier]);
  };

  const updateSupplierName = (id: string, newName: string) => {
    setSuppliers((prev) =>
      prev.map((supplier) =>
        supplier.id === id ? { ...supplier, name: newName } : supplier
      )
    );
  };

  const addItemToSupplier = (supplierId: string) => {
    const newItem: SupplierItem = {
      id: Date.now().toString(),
      name: "",
      quantity: "",
    };
    setSuppliers((prev) =>
      prev.map((supplier) =>
        supplier.id === supplierId
          ? { ...supplier, items: [...supplier.items, newItem] }
          : supplier
      )
    );
  };

  const updateSupplierItem = (
    supplierId: string,
    itemId: string,
    field: "name" | "quantity",
    value: string
  ) => {
    setSuppliers((prev) =>
      prev.map((supplier) => {
        if (supplier.id !== supplierId) return supplier;
        return {
          ...supplier,
          items: supplier.items.map((item) =>
            item.id === itemId ? { ...item, [field]: value } : item
          ),
        };
      })
    );
  };

  const removeSupplier = (id: string) => {
    setSuppliers((prev) => prev.filter((s) => s.id !== id));
  };

  const removeSupplierItem = (supplierId: string, itemId: string) => {
    setSuppliers((prev) =>
      prev.map((supplier) => {
        if (supplier.id !== supplierId) return supplier;
        return {
          ...supplier,
          items: supplier.items.filter((item) => item.id !== itemId),
        };
      })
    );
  };

  return (
    <SafeAreaView style={styles.area}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View style={styles.headerContainer}>
          <Image
            source={require("../assets/images/page.png")}
            style={styles.iconPlaceholder}
          />
          <Text style={styles.itemNameText}>{itemName}</Text>
        </View>

        {suppliers.map((supplier) => (
          <SupplierContainer
            key={supplier.id}
            supplier={supplier}
            onUpdateSupplierName={updateSupplierName}
            onAddItem={addItemToSupplier}
            onUpdateItem={updateSupplierItem}
            onDeleteItem={removeSupplierItem}
            onDeleteSupplier={removeSupplier}
          />
        ))}
        <View style={styles.addSupplierButtonContainer}>
          <TouchableOpacity
            style={styles.addSupplierButton}
            onPress={addSupplier}
          >
            <Text style={styles.addSupplierButtonText}>＋</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  area: {
    flex: 1,
    backgroundColor: "#fff",
  },
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fff",
  },
  title: {
    fontFamily: "Rubik-Semibold",
    fontSize: 22,
    marginBottom: 20,
    color: "#333333",
  },
  addSupplierButtonContainer: {
    flexDirection: "row",
    justifyContent: "center",
  },
  addSupplierButton: {
    borderWidth: 1,
    borderColor: "#B8651B",
    backgroundColor: "#fff",
    borderRadius: 4,
    width: 80,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  addSupplierButtonText: {
    fontSize: 22,
    color: "#B8651B",
    fontWeight: "bold",
  },
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#333333",
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
    backgroundColor: "#fff",
  },
  iconPlaceholder: {
    width: 30,
    height: 30,
    borderRadius: 4,
    marginLeft: 2,
    marginRight: 10,
  },
  itemNameText: {
    fontFamily: "Rubik-Semibold",
    fontSize: 18,
    color: "#333",
  },
});

export default ContentItemDetailsPage;
