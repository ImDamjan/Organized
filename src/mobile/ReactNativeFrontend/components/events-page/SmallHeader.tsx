import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";

function SmallHeader() {
  return (
    <View style={styles.header}>
      <Image
        source={require("../../assets/images/app-logo.png")}
        style={styles.logoApp}
      />
      <Text style={styles.logo}>ORGANIZED</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 30,
    marginBottom: 0,
    marginLeft: -20,
    paddingHorizontal: 20,
  },
  logoApp: {
    width: 46,
    height: 34,
    marginRight: 8,
  },
  logo: {
    fontSize: 18,
    color: "#333333",
    fontFamily: "Rubik",
  },
});

export default SmallHeader;