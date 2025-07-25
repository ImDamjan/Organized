import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface ScheduleItem {
  date: string;
  time: string;
  activity: string;
}

interface EventScheduleProps {
  schedule: ScheduleItem[];
}

const EventSchedule: React.FC<EventScheduleProps> = ({ schedule }) => {
  // Grupiši aktivnosti po datumima
  const groupByDate = () => {
    const grouped: {[key: string]: ScheduleItem[]} = {};
    
    schedule.forEach(item => {
      if (!grouped[item.date]) {
        grouped[item.date] = [];
      }
      grouped[item.date].push(item);
    });
    
    return grouped;
  };

  const groupedSchedule = groupByDate();

  // Formatiraj datum za prikaz (npr. "Petak, 12. Maj")
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long' 
    };
    return date.toLocaleDateString('sr-RS', options);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Raspored događaja</Text>
      
      {Object.entries(groupedSchedule).map(([date, activities]) => (
        <View key={date} style={styles.dateSection}>
          <Text style={styles.dateTitle}>{formatDate(date)}</Text>
          
          {activities.map((item, index) => (
            <View key={index} style={styles.activityRow}>
              <Text style={styles.time}>{item.time}</Text>
              <View style={styles.separator} />
              <Text style={styles.activity}>{item.activity}</Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 10,
    marginVertical: 12,
    backgroundColor: '#FAF4EF',
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: "Rubik-Medium",
    color: "#333333",
    marginBottom: 20,
  },
  dateSection: {
    marginBottom: 20,
  },
  dateTitle: {
    fontSize: 16,
    fontFamily: "Rubik-Medium",
    color: "#B8651B",
    marginBottom: 10,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    paddingLeft: 8,
  },
  time: {
    width: 60,
    fontFamily: "Rubik-Medium",
    color: "#333333",
    fontSize: 14,
  },
  separator: {
    width: 1,
    height: 16,
    backgroundColor: '#B8651B',
    marginHorizontal: 12,
  },
  activity: {
    flex: 1,
    fontFamily: "Rubik-Regular",
    color: "#333333",
    fontSize: 14,
  },
});

export default EventSchedule;