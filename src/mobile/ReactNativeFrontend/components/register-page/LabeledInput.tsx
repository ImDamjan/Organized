import React from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardTypeOptions,
  ViewStyle,
} from "react-native";

const PLACEHOLDER_COLOR = "#8A8A8A"; // fiksna, svetlija od #333

type Props = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  keyboardType?: KeyboardTypeOptions;
  secureTextEntry?: boolean;
  containerStyle?: ViewStyle;
  onSubmitEditing?: () => void;
  placeholder?: string;
  editable?: boolean;
  selectTextOnFocus?: boolean;
};

function LabeledInput({
  label,
  value,
  onChangeText,
  keyboardType,
  secureTextEntry,
  containerStyle,
  onSubmitEditing,
  placeholder,
  editable = true,
  selectTextOnFocus = true,
}: Props) {
  return (
    <View style={[styles.inputGroup, containerStyle]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, !editable && styles.inputDisabled]}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        onSubmitEditing={onSubmitEditing}
        placeholder={placeholder}
        placeholderTextColor={PLACEHOLDER_COLOR}
        editable={editable}
        selectTextOnFocus={selectTextOnFocus}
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
    color: "#333",
    backgroundColor: "#FFF",
  },
  inputDisabled: {
    backgroundColor: "#F5F5F5",
    borderColor: "#D2D2D2",
  },
});

export default LabeledInput;
