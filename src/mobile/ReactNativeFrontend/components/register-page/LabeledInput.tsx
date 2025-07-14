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
  containerStyle?: object;
  onSubmitEditing?: () => void;
};

function LabeledInput({ label, value, onChangeText, keyboardType, secureTextEntry, containerStyle, onSubmitEditing }: Props) {
  return (
    <View style={[styles.inputGroup,containerStyle]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        secureTextEntry = {secureTextEntry}
        onSubmitEditing={onSubmitEditing}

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
    fontFamily: "Rubik",
    borderWidth: 1,
    borderColor: "#888",
    padding: 12,
    borderRadius: 6,
  },
});

export default LabeledInput;
