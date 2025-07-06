import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";

const EventHeader = ({ event }: any) => {
  return (
    <View>
      <Image source={event.image} style={styles.image} />
      <View style={styles.calendarCombo}>
  <Image source={require("../../assets/images/calendar-rewind.png")} style={styles.calendar} />
  <Text style={styles.date}>
    {event.date} 
  </Text>
</View>
      <Text style={styles.title}>{event.title}</Text>
      <View style={styles.attendanceBlock}>
  <Text style={styles.attendance}>
    BROJ PRIJAVLJENIH: <Text style={styles.bold}>{event.attendeesCount}</Text>
  </Text>
  <Text style={styles.capacity}>
    PREOSTALO MESTA: <Text style={styles.bold}>{event.capacity}</Text>
  </Text>
</View>
    </View>
  );
};

const styles = StyleSheet.create({
  image: {
    width: "100%",
    height: 180,
    borderRadius: 5,
    marginTop: 12,
    marginBottom: 12,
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
    marginVertical: 12,
    color: "#333333",
  },
  attendanceBlock: {
    marginTop: 5,
    flexDirection: "row",
  },
  attendance: {
    fontFamily: 'Rubik-Light',
    fontSize: 12,
    color: "#333333",
    marginLeft: 2,
    marginBottom: 10,

    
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