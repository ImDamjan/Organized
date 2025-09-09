import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
} from "react-native";

const PLACEHOLDER_COLOR = "#8A8A8A"; // fiksna, svetlija od #333

type Props = {
  value: string;
  onChangeText: (value: string) => void;
  label?: string;
  placeholder?: string;
};

function PasswordInput({
  value,
  onChangeText,
  label = "Lozinka",
  placeholder,
}: Props) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <View style={styles.inputGroup}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={styles.passwordContainer}>
        <TextInput
          style={styles.input}
          secureTextEntry={!showPassword}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={PLACEHOLDER_COLOR} // ⬅️ fiksna placeholder boja
        />
        <TouchableOpacity
          onPress={() => setShowPassword(!showPassword)}
          style={styles.eyeButton}
        >
          <Image
            source={
              showPassword
                ? require("../../assets/images/eye-o.png")
                : require("../../assets/images/eye-c.png")
            }
            style={styles.icon}
          />
        </TouchableOpacity>
      </View>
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
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#888",
    borderRadius: 6,
    paddingHorizontal: 10,
    backgroundColor: "#FFF",
  },
  input: {
    fontFamily: "Rubik",
    flex: 1,
    padding: 12,
    color: "#333",
  },
  icon: {
    width: 20,
    height: 20,
    tintColor: "#888",
  },
  eyeButton: {
    padding: 8,
    marginLeft: 4,
  },
});

export default PasswordInput;
