import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";

export type EventCardProps = {
  event: {
    id: string;
    title: string;
    dateTime: string;
    status: string;
    views: number;
    image?: string; // dodato za sliku
  };
};

const EventCard: React.FC<EventCardProps> = ({ event }) => {
  return (
    <View style={styles.card}>
      {event.image ? (
        <Image
          source={{ uri: `http://192.168.1.5:5081/${event.image}` }} 
          style={styles.image}
          resizeMode="cover"
        />
      ) : null}
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{event.title.toUpperCase()}</Text>
        <Text style={styles.date}>{event.dateTime}</Text>
        <Text
          style={[
            styles.status,
            { color: event.status === "Aktivan" ? "green" : "red" },
          ]}
        >
          {event.status}
        </Text>
        <Text style={styles.views}>{event.views} pregleda</Text>
      </View>
      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>Uredi</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    position: "relative",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    backgroundColor: "#fff",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    alignItems: "center", // da poravna vertikalno sliku i tekst
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 10,
  },
  title: {
    fontFamily: "Rubik-Medium",
    color: "#333333",
    fontSize: 16,
    marginBottom: 4,
    
  },
  date: {
    fontSize: 13,
    fontFamily: "Rubik-Light",
    color: "#333333",
  },
  status: {
    fontSize: 13,
    fontFamily: "Rubik",
    marginTop: 2,
  },
  views: {
    fontSize: 12,
    fontFamily: "Rubik-Light",
    color: "#333333",
    marginTop: 2,
  },
  button: {
    position: "absolute",
    backgroundColor: "#B8651B",
    paddingVertical: 8,
    paddingHorizontal: 40,
    justifyContent: "center",
    borderRadius: 4,
    bottom: 12,
    right: 12,
  },
  buttonText: {
    color: "#fff",
    fontFamily: "Rubik",
  },
});

export default EventCard;