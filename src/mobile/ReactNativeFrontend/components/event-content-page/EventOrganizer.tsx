import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";

interface EventOrganizerProps {
  name: string;
  image?: any;
}

const EventOrganizer: React.FC<EventOrganizerProps> = ({
  name,
  image,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {image && <Image source={image} style={styles.image} />}
        <View style={styles.textContainer}>
          <Text style={styles.name}>{name}</Text>
        
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    
    paddingHorizontal: 2,
    borderRadius: 10,
    marginVertical: 12,
  },
  title: {
    fontSize: 14,
    color: "#B8651B",
    fontFamily: "Rubik-Medium",
    marginBottom: 8,
  },
  content: {
    flexDirection: "row"
  },
  image: {
    width: 40,
    height: 40,
    borderRadius: 30,
    marginLeft: 5,
    marginRight: 10,
  },
  textContainer: {
    flex: 1,
  },
  name: {
    fontSize: 14,
    fontFamily: "Rubik",
    marginBottom: 4,
    color: "#333",
  },
  
});

export default EventOrganizer;