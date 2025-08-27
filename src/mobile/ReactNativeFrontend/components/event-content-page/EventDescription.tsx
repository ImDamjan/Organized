import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Markdown from "react-native-markdown-display";

interface EventDescriptionProps {
  description: string;
}

const EventDescription = ({ description }: EventDescriptionProps) => {
  return (
    <View style={styles.container}>
      {/* Markdown render opisa */}
      <Markdown style={mdStyles}>
        {description?.trim() || "_Nema opisa._"}
      </Markdown>

      {/* Završna poruka */}
      <Text style={styles.seeYou}>Vidimo se!</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
    paddingHorizontal: 4,
  },
  text: {
    fontSize: 14,
    color: "#444",
    lineHeight: 22,
    marginBottom: 12,
    fontFamily: "Rubik",
  },
  seeYou: {
    fontSize: 14,
    color: "#222",
    fontFamily: "Rubik-Medium",
    marginTop: 8,
  },
});

/** Stilovi za Markdown tako da vizuelno prati postojeći dizajn */
const mdStyles = {
  body: { fontFamily: "Rubik", fontSize: 14, color: "#444", lineHeight: 22 },
  text: { fontFamily: "Rubik" },
  strong: { fontFamily: "Rubik-Medium" },
  em: { fontStyle: "italic" },
  paragraph: { marginTop: 0, marginBottom: 12 },
  bullet_list: { marginBottom: 12, paddingLeft: 16 },
  ordered_list: { marginBottom: 12, paddingLeft: 16 },
  list_item: { marginBottom: 4 },
  code_inline: { backgroundColor: "#f2f2f2", borderRadius: 4, paddingHorizontal: 4 },
} as const;

export default EventDescription;
