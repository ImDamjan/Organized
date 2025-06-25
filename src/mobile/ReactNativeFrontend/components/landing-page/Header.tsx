import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";

function Header() {
  return (
    <View style={styles.header}>
      <Image
        source={require("../../assets/images/app-logo.png")}
        style={styles.logoApp}
      ></Image>
      <Text style={styles.logo}>ORGANIZED</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    marginTop: 20,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    fontWeight: "bold",
    fontSize: 20,
    color: "#333333",
    marginBottom: 30
  },
  logoApp: {
    display: "flex",
    width: 60,
    height: 40,
    marginTop: 20,
    marginBottom: -5,
  },
});

export default Header;
