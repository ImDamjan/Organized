import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/types"; 

const CreateEventButton = () => {

  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <TouchableOpacity 
      style={styles.button}
      onPress={() => navigation.navigate("CreateEvent")}
    >
      <Text style={styles.text}>Kreiraj događaj</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    marginTop: 20,
    marginBottom: -40,
    backgroundColor: "#B8651B",
    paddingVertical: 14,
    alignItems: "center",
    borderRadius: 8,
  },
  text: {
    color: "#fff",
    fontFamily: "Rubik-Medium",
    fontSize: 16,
  },
});

export default CreateEventButton;