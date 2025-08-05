import React from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardTypeOptions,
} from "react-native";

type Props = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  keyboardType?: KeyboardTypeOptions;
  secureTextEntry?: boolean;
};

function DescriptionInput({ label, value, onChangeText, keyboardType, secureTextEntry }: Props) {
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        secureTextEntry = {secureTextEntry}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  inputGroup: {
    marginBottom: 14,
  },
  label: {
    marginBottom: 6,
    fontSize: 14,
    fontFamily: "Rubik-Medium",
    color: "#333",
  },
  input: {
    height: 100,
    fontFamily: "Rubik",
    borderWidth: 1,
    borderColor: "#888",
    padding: 12,
    borderRadius: 6,
    textAlignVertical: "top"
  },
});

export default DescriptionInput;
