import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface ScheduleItem {
  time: string;
  label: string;
}

interface EventScheduleProps {
  schedule: ScheduleItem[];
}

const EventSchedule: React.FC<EventScheduleProps> = ({ schedule }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Raspored događaja</Text>
      {schedule.map((item, index) => (
        <View key={index} style={styles.row}>
  <Text style={styles.time}>{item.time}</Text>
  <Text style={styles.dot}>•</Text>
  <Text style={styles.labelText}>{item.label}</Text>
</View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 6,
    borderRadius: 10,
    marginVertical: 12,
  },
  label: {
    
    fontSize: 20,
    fontFamily: "Rubik-Medium",
    color: "#333333",
    marginBottom: 20,
  },
  row: {
    flexDirection: "row",
    marginBottom: 6,
  },
  dot: {
  color: "#333333",
  marginHorizontal: 6,
  fontSize: 16,
}, 
  time: {
    fontFamily: "Rubik-Bold",
    color: "#333333",
  },
  labelText: {
    fontFamily: "Rubik-Light",
    color: "#333",
    flexShrink: 1,
  },
});

export default EventSchedule;