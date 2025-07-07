import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface EventCategoriesProps {
  categories: string[];
}

const EventCategories: React.FC<EventCategoriesProps> = ({ categories }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Sadržaj</Text>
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
    marginTop: 16,
    marginLeft: 6,
    marginBottom: 30,
  },
  label: {
    fontSize: 20,
    fontFamily: "Rubik-Medium",
    color: "#333333",
    marginBottom: 14,
  },
  categoriesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  category: {
    
    flexGrow: 1,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#333333',
    borderRadius: 5,
    marginRight: 8,
    marginBottom: 8,
  },
  categoryText: {
    textAlign: 'center',
    fontFamily: "Rubik",
    color: "#333333",
    fontSize: 16,
  },
});

export default EventCategories;