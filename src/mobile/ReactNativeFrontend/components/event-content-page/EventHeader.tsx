import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";

type EventHeaderProps = {
  event: {
    id: string;
    name: string;
    image: string;
    maxAttendees: number;
    registeredAttendees: number;
    startDate: string;
    endDate: string;
    city: string;
    country: string;
    gallery: string[];
  };
};

const EventHeader = ({ event }: EventHeaderProps) => {
  // Formatiranje datuma ako je potrebno
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('sr-RS', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric'
    });
  };

  // Računanje preostalih mesta
  const remainingSpots = event.maxAttendees - event.registeredAttendees;

  return (
    <View>
      <Image 
        source={{ uri: event.image }} 
        style={styles.image} 
        onError={(e) => console.log("Failed to load image", e.nativeEvent.error)}
      />
      
      <View style={styles.calendarCombo}>
        <Image 
          source={require("../../assets/images/calendar-rewind.png")} 
          style={styles.calendar} 
        />
        <Text style={styles.date}>
          {formatDate(event.startDate)} - {formatDate(event.endDate)}
        </Text>
      </View>
      
      <Text style={styles.title}>{event.name}</Text>
      
      <View style={styles.attendanceBlock}>
        <Text style={styles.attendance}>
          BROJ PRIJAVLJENIH: <Text style={styles.bold}>{event.registeredAttendees}</Text>
        </Text>
        <Text style={styles.capacity}>
          PREOSTALO MESTA: <Text style={styles.bold}>{remainingSpots}</Text>
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  image: {
    width: "100%",
    height: 220,
    borderRadius: 5,
    marginTop: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#aaa"
  },
  date: {
    fontSize: 14,
    color: "#B8651B",
    fontFamily: "Rubik",
  },
  calendarCombo: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  calendar: {
    width: 18,
    height: 18,
    marginLeft: 2,
    marginRight: 6,
  },
  title: {
    fontSize: 24,
    fontFamily: "Rubik-Bold",
    marginTop: 12,
    marginBottom: 5,
    color: "#333333",
    textTransform: 'uppercase',
  },
  attendanceBlock: {
    marginTop: 5,
    marginBottom: -10,
    flexDirection: "row",
  },
  attendance: {
    fontFamily: 'Rubik-Light',
    fontSize: 12,
    color: "#333333",
    marginLeft: 2,
  },
  bold: {
    fontFamily: 'Rubik',
    color: "#B8651B",
  },
  capacity: {
    fontFamily: 'Rubik-Light',
    fontSize: 12,
    color: "#333333",
    marginLeft: 10,
    marginBottom: 10,
  },
});

export default EventHeader;