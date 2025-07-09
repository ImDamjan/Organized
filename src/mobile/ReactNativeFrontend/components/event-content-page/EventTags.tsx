import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface EventTagsProps {
  tags: string[];
}

const EventTags: React.FC<EventTagsProps> = ({ tags }) => {
  return (
    <View style={styles.container}>
      {tags.map((tag, index) => (
        <View key={index} style={styles.tag}>
          <Text style={styles.tagText}>{tag}</Text>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginVertical: 10,
  },
  tag: {
    borderWidth: 0.8,
    borderRadius: 15,
    borderColor: '#B8651B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    fontFamily: "Rubik",
    color: "#B8651B",
    fontSize: 13,
  },
});

export default EventTags;