import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image
} from "react-native";

type Props = {
  schedule: { day: number; activities: { time: string; activity: string }[] }[];
  setSchedule: React.Dispatch<
    React.SetStateAction<
      { day: number; activities: { time: string; activity: string }[] }[]
    >
  >;
};

const ScheduleList = ({ schedule, setSchedule }: Props) => {
  const [inputs, setInputs] = useState<
    { time: string; activity: string }[]
  >([]);

  const handleAddDay = () => {
    setSchedule((prev) => [
      ...prev,
      { day: prev.length + 1, activities: [] },
    ]);
    setInputs((prev) => [...prev, { time: "", activity: "" }]);
  };

  const handleAddActivity = (dayIndex: number) => {
    const { time, activity } = inputs[dayIndex];
    if (!time || !activity) return;

    const updatedSchedule = [...schedule];
    updatedSchedule[dayIndex].activities.push({ time, activity });

    const updatedInputs = [...inputs];
    updatedInputs[dayIndex] = { time: "", activity: "" };

    setSchedule(updatedSchedule);
    setInputs(updatedInputs);
  };

  const handleDeleteActivity = (dayIndex: number, activityIndex: number) => {
    Alert.alert("Brisanje aktivnosti", "Da li želiš da obrišeš ovu aktivnost?", [
      { text: "Otkaži", style: "cancel" },
      {
        text: "Obriši",
        style: "destructive",
        onPress: () => {
          const updated = [...schedule];
          updated[dayIndex].activities.splice(activityIndex, 1);
          setSchedule(updated);
        },
      },
    ]);
  };

  const handleDeleteDay = (dayIndex: number) => {
    Alert.alert("Brisanje dana", "Da li želiš da obrišeš ceo dan?", [
      { text: "Otkaži", style: "cancel" },
      {
        text: "Obriši",
        style: "destructive",
        onPress: () => {
          const updated = schedule.filter((_, i) => i !== dayIndex);
          setSchedule(updated.map((d, i) => ({ ...d, day: i + 1 })));
          setInputs(inputs.filter((_, i) => i !== dayIndex));
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>

      <Text style={styles.title}>Raspored aktivnosti </Text>
      {schedule.map((day, dayIndex) => (
        <View key={dayIndex} style={styles.dayBox}>
          <View style={styles.dayHeader}>
            <Text style={styles.dayTitle}>DAN {day.day}</Text>
            <TouchableOpacity onPress={() => handleDeleteDay(dayIndex)}>
              <Image source={require("../../assets/images/delete-icon.png")} style={styles.deleteIcon}/>
            </TouchableOpacity>
          </View>

          {day.activities.map((a, activityIndex) => (
            <View key={activityIndex} style={styles.activityRow}>
              <Text style={styles.activityText}>
                {a.time} • {a.activity}
              </Text>
              <TouchableOpacity
                onPress={() => handleDeleteActivity(dayIndex, activityIndex)}
              >
                <Text style={styles.deleteText}>x</Text>
              </TouchableOpacity>
            </View>
          ))}

          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="Vreme..."
              value={inputs[dayIndex]?.time || ""}
              onChangeText={(v) => {
                const updated = [...inputs];
                updated[dayIndex].time = v;
                setInputs(updated);
              }}
            />
            <TextInput
              style={styles.input}
              placeholder="Aktivnost..."
              value={inputs[dayIndex]?.activity || ""}
              onChangeText={(v) => {
                const updated = [...inputs];
                updated[dayIndex].activity = v;
                setInputs(updated);
              }}
            />
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => handleAddActivity(dayIndex)}
            >
              <Text style={styles.addButtonText}>＋</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      <View style={{ alignItems: "center" }}>
  <TouchableOpacity style={styles.addDayBtn} onPress={handleAddDay}>
    <Text style={styles.addDayText}>+</Text>
  </TouchableOpacity>
</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 50,
    gap: 20,
  },
  title: {
    fontSize: 20,
    fontFamily: "Rubik-Semibold",
    
    color: "#333333",
    textAlign: "center"
  },
  dayBox: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 12,
    padding: 14,
  },
  dayHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 8,
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 5,
    marginBottom: 15,
  },
  dayTitle: {
    marginTop: 2,
    color: "#333333",
    fontFamily: "Rubik-Bold",
    fontSize: 16,
  },
  deleteDay: {
    fontSize: 18,
    color: "#fff",
  },
  activityRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  activityText: {
    fontFamily: "Rubik",
    fontSize: 14,
    marginLeft: 10
  },
  deleteIcon: {
    width: 30,
    height: 30,
    color: "#B8651B",
  },
  inputRow: {
    flexDirection: "row",
    marginTop: 10,
    gap: 6,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#aaa",
    padding: 8,
    borderRadius: 6,
    fontFamily: "Rubik",
  },
  addButton: {
    backgroundColor: "#B8651B",
    padding: 10,
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  addButtonText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Rubik-Bold"
  },
  addDayBtn: {
    borderWidth: 1,
    borderColor: "#B8651B",
    backgroundColor: "#fff",
    borderRadius: 4,
    width: 80,
    height: 40,
    justifyContent: "center",
    alignItems: "center",

  },
  addDayText: {
    color: "#B8651B",
    fontFamily: "Rubik-Medium",
    fontSize: 16,
  },
  deleteText: {
    marginRight: 20,
    fontSize: 15,
    fontFamily: "Rubik-Medium",
    color: "#B10606",
  }
});

export default ScheduleList;