import React from "react";
import { View, Text, StyleSheet } from "react-native";
import CustomCheckbox from "./CustomCheckbox";

interface Props {
  selectedRole: string;
  onChange: (role: string) => void;
}

function RolePicker({ selectedRole, onChange }: Props) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.checkboxes}>
        <CustomCheckbox
          label="Posetilac"
          selected={selectedRole === "posetilac"}
          onPress={() => onChange("posetilac")}
        />
        <CustomCheckbox
          label="Organizator"
          selected={selectedRole === "organizator"}
          onPress={() => onChange("organizator")}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 20,
  },
  checkboxes: {
    flexDirection: "row",
  },
});

export default RolePicker;
