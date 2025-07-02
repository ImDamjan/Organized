import React from "react";
import { View, TextInput, StyleSheet, TouchableOpacity, Text } from "react-native";

type SearchBarProps = {
  searchText: string;
  setSearchText: (text: string) => void;
  onSearch: () => void;
};

const SearchBar = ({ searchText, setSearchText, onSearch }: SearchBarProps) => {
  return (
    <View style={styles.wrapper}>
      <TextInput
        placeholder="Pretraži željeni događaj…"
        style={styles.input}
        value={searchText}
        onChangeText={setSearchText}
      />
      <TouchableOpacity style={styles.button} onPress={onSearch}>
        <Text style={styles.buttonText}>Pretraži</Text>
      </TouchableOpacity>
    </View>
  );
};
const styles = StyleSheet.create({
  wrapper: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    marginBottom:12,
    
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 24,
    paddingLeft: 20,
    paddingRight: 90,
    paddingVertical: 0,
    backgroundColor: "#fff",
    fontFamily: "Rubik",
    textAlignVertical : 'center',
    height: 44,
    
  },
  button: {
    position: 'absolute',
    top: 5,
    right: 5,
    bottom: 5,
    backgroundColor: "#B8651B",
    paddingHorizontal: 16,
    paddingVertical: 5,
    justifyContent: "center",
    borderRadius: 24
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
  },
});

export default SearchBar;