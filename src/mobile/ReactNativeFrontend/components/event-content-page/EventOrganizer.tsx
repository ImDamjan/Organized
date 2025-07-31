import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";

interface EventOrganizerProps {
  name: string;
  image?: any;
  circleColor?: string;
  circleSize?: number;
}

const EventOrganizer: React.FC<EventOrganizerProps> = ({
  name,
  image,
  circleColor = "#ccc", 
  circleSize = 40,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {image ? (
          <Image source={image} style={styles.image} />
        ) : (
          <View 
            style={[
              styles.circle,
              { 
                backgroundColor: circleColor,
                width: circleSize,
                height: circleSize,
                marginRight: 5
                
              }
            ]} 
          />
        )}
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
  },
  title: {
    fontSize: 14,
    color: "#B8651B",
    fontFamily: "Rubik-Medium",
    marginBottom: 8,
  },
  content: {
    flexDirection: "row",
    alignItems: "center", 
  },
  image: {
    width: 40,
    height: 40,
    borderRadius: 30,
    marginRight: 10,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center', 
  },
  name: {
    fontSize: 14,
    fontFamily: "Rubik",
    color: "#333",
    marginLeft: 8, 
  },
  circle: {
    borderRadius: 50,
    justifyContent: 'center', 
    alignItems: 'center', 
  },
});

export default EventOrganizer;