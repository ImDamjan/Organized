import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/types";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Landing">;

function Main() {
  const navigation = useNavigation<NavigationProp>();

  return (
    <View style={styles.hero}>
      <Text style={styles.title}>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit
      </Text>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate("Register")}
        >
          <Text style={styles.primaryButtonText}>Započni</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>Saznaj više →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: "center",
    marginTop: 150,
  },
  title: {
    fontSize: 30,
    fontFamily: 'Rubik-Semibold',
    letterSpacing: -1,
    textAlign: "center",
    lineHeight: 40,
    marginBottom: 40,
    color: '#333333'
  },
  subtitle: {
    fontSize: 20,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 24,
  },
  buttonContainer: {
    flexDirection: "row",
    gap: 10,
  },
  primaryButton: {
    alignItems: "center",
    width: 145,
    backgroundColor: "#B8651B",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 5,
  },
  primaryButtonText: {
    fontSize: 14,
    color: "white",
    fontWeight: "600",
  },
  secondaryButton: {
    alignItems: "center",
    width: 145,
    backgroundColor: "#fff",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 5,
  },
  secondaryButtonText: {
    fontSize: 14,
    color: "#000",
    fontWeight: "600",
  },
});

export default Main;
