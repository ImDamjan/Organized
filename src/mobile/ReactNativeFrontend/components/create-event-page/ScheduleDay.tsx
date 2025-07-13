import React, { useState } from "react";
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList } from "react-native";

type Props = {
  dayNumber: number;
};

const ScheduleDay = ({ dayNumber }: Props) => {
  const [expanded, setExpanded] = useState(true);
  const [time, setTime] = useState("");
  const [activity, setActivity] = useState("");
  const [items, setItems] = useState<{ time: string; activity: string }[]>([]);

  const addItem = () => {
    if (time && activity) {
      setItems([...items, { time, activity }]);
      setTime("");
      setActivity("");
    }
  };

  return (
    <View style={styles.dayContainer}>
      <TouchableOpacity
        style={styles.header}
        onPress={() => setExpanded(!expanded)}
      >
        <Text style={styles.headerText}>DAN {dayNumber}</Text>
        <Text style={styles.arrow}>{expanded ? "▲" : "▼"}</Text>
      </TouchableOpacity>

      {expanded && (
        <View style={styles.content}>
          {items.map((item, index) => (
            <Text key={index} style={styles.item}>
              {item.time} • {item.activity}
            </Text>
          ))}

          <View style={styles.inputRow}>
            <TextInput
              placeholder="Vreme..."
              style={styles.input}
              value={time}
              onChangeText={setTime}
            />
            <TextInput
              placeholder="Aktivnost..."
              style={styles.input}
              value={activity}
              onChangeText={setActivity}
            />
            <TouchableOpacity style={styles.addBtn} onPress={addItem}>
              <Text style={styles.addBtnText}>＋</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  dayContainer: {
    marginBottom: 20,
    backgroundColor: "#FCE8D8",
    borderRadius: 12,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#E1751A",
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  headerText: {
    fontSize: 16,
    color: "#fff",
    fontFamily: "Rubik-Medium",
  },
  arrow: {
    color: "#fff",
    fontSize: 18,
  },
  content: {
    padding: 16,
    paddingTop: 8,
  },
  item: {
    fontFamily: "Rubik",
    fontSize: 14,
    marginBottom: 6,
    color: "#333",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 4,
    padding: 12,
    marginRight: 6,
    fontFamily: "Rubik",
    fontSize: 13,
  },
  addBtn: {
    backgroundColor: "#B8651B",
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  addBtnText: {
    color: "#fff",
    fontSize: 18,
  },
});

export default ScheduleDay;