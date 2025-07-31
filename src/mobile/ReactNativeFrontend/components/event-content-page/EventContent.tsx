import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface EventContentProps {
  sadrzaji: Array<{
    tip: string;
    color: string;
    stand: Array<{
      dobavljac: string;
      stavke: Array<{
        imeStavke: string;
        kolicinaStavke: string;
      }>;
    }>;
  }>;
}

const EventContent: React.FC<EventContentProps> = ({ sadrzaji }) => {
  if (!sadrzaji || sadrzaji.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sadržaj</Text>
      <View style={styles.contentContainer}>
        {sadrzaji.map((sadrzaj, index) => (
          <View key={index} style={[styles.tag, { borderColor: "#333333" }]}>
            <Text style={styles.tagText}>{sadrzaj.tip}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 30,
  },
  title: {
    fontSize: 20,
    fontFamily: "Rubik-Semibold",
    marginBottom: 20,
    color: "#333",
    textAlign: "center"
  },
  contentContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  tag: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 22,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    fontFamily: "Rubik",
    fontSize: 15,
  },
});

export default EventContent;