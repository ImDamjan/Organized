import React from "react";
import { View, Text, StyleSheet, Platform } from "react-native";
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
    includeFontPadding: true, // Android padding da se ne odseca
    paddingVertical: 1,       // mali buffer
    marginBottom: 12,
    fontFamily: "Rubik",
  },
  seeYou: {
    fontSize: 14,
    color: "#222",
    fontFamily: "Rubik-Medium",
    marginTop: 8,
    lineHeight: 20,
    includeFontPadding: true,
    paddingVertical: 1,
  },
});


const mdStyles = {
  body: {
    fontFamily: "Rubik",
    fontSize: 14,
    color: "#444",
    lineHeight: 22,
    includeFontPadding: true,
    paddingVertical: 1,
  },
  text: { fontFamily: "Rubik" },
  strong: { fontFamily: "Rubik-Medium" },
  em: { fontStyle: "italic" },
  paragraph: { marginTop: 0, marginBottom: 12, lineHeight: 22 },
  bullet_list: { marginBottom: 12, paddingLeft: 16 },
  ordered_list: { marginBottom: 12, paddingLeft: 16 },
  list_item: { marginBottom: 4, lineHeight: 22 },
  code_inline: {
    backgroundColor: "#f2f2f2",
    borderRadius: 4,
    paddingHorizontal: 4,
  },
} as const;

export default EventDescription;
