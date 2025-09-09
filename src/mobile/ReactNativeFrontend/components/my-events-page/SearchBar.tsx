import React from "react";
import { View, TextInput, StyleSheet } from "react-native";

export type SearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
};

const PLACEHOLDER_COLOR = "#8A8A8A"; // uvek ista boja placeholdera

const SearchBar: React.FC<SearchBarProps> = ({ value, onChangeText }) => {
  return (
    <View style={styles.container}>
      <TextInput
        placeholder="Pretraži događaje..."
        value={value}
        onChangeText={onChangeText}
        style={styles.input}
        placeholderTextColor={PLACEHOLDER_COLOR}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  input: {
    marginTop: 1,
    marginLeft: 10,
    flex: 1,
    fontFamily: "Rubik",
    fontSize: 14,
    color: "#333", // uvek ista boja teksta
  },
});

export default SearchBar;
