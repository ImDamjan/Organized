import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from "react-native";

interface Props {
  title: string;
  items: string[];
  onDelete: (index: number) => void;
  onAdd: () => void;
}

const ItemList: React.FC<Props> = ({ title, items, onDelete, onAdd }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <FlatList
        data={items}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item, index }) => (
          <View style={styles.itemRow}>
            <Text style={styles.itemText}>{item}</Text>
            <TouchableOpacity onPress={() => onDelete(index)}>
              <Text style={styles.delete}>🗑️</Text>
            </TouchableOpacity>
          </View>
        )}
        scrollEnabled={false}
      />
      <TouchableOpacity style={styles.addButton} onPress={onAdd}>
        <Text style={styles.plus}>＋</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  title: {
    fontFamily: "Rubik-Semibold",
    fontSize: 16,
    marginBottom: 10,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 10,
    borderRadius: 6,
    marginBottom: 6,
  },
  itemText: {
    fontFamily: "Rubik",
  },
  delete: {
    fontSize: 16,
  },
  addButton: {
    alignSelf: "flex-start",
    backgroundColor: "#B8651B",
    padding: 6,
    borderRadius: 4,
    marginTop: 4,
  },
  plus: {
    color: "white",
    fontSize: 16,
  },
});

export default ItemList;