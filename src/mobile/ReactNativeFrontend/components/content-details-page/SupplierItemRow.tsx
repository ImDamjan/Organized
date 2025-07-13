import React from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
} from "react-native";

type Props = {
  itemName: string;
  quantity: string;
  onChangeName: (value: string) => void;
  onChangeQuantity: (value: string) => void;
  onDelete: () => void;
};

const SupplierItemRow = ({
  itemName,
  quantity,
  onChangeName,
  onChangeQuantity,
  onDelete,
}: Props) => {
  return (
    <View style={styles.itemRow}>
      <TextInput
        placeholder="Naziv stavke"
        value={itemName}
        onChangeText={onChangeName}
        style={[styles.itemInput, { flex: 2 }]}
      />
      <TextInput
        placeholder="Količina"
        value={quantity}
        onChangeText={onChangeQuantity}
        keyboardType="numeric"
        style={[styles.itemInput, { flex: 1, marginLeft: 8 }]}
      />
      <TouchableOpacity onPress={onDelete} style={styles.deleteButtonSmall}>
        <Text style={styles.deleteButtonText}>—</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  itemInput: {
    fontFamily: "Rubik",
    fontSize: 14,
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    backgroundColor: "#fff",
  },
  deleteButtonSmall: {
    marginLeft: 13,
    marginRight: 1,
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  deleteButtonText: {
    fontSize: 20,
    color: "#aa",
    fontFamily: "Rubik-Medium",
  },
});

export default SupplierItemRow;
