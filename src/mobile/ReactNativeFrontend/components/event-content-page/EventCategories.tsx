import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface EventCategoriesProps {
  categories: string[];
}

const EventCategories: React.FC<EventCategoriesProps> = ({ categories }) => {
  return (
    <View style={styles.container}>
      <View style={styles.categoriesContainer}>
        {categories.map((category, index) => (
          <View key={index} style={styles.category}>
            <Text style={styles.categoryText}>{category}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 5,
    marginBottom: 10,
  },
  categoriesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  category: {
    
    paddingVertical: 4,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#B8651B',
    borderRadius: 10,
    marginRight: 8,
    marginBottom: 8,
  },
  categoryText: {
    textAlign: 'center',
    fontFamily: "Rubik",
    color: "#B8651B",
    fontSize: 12,
  },
});

export default EventCategories;