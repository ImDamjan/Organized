import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";

type RasporedAktivnost = {
  datum: string;
  vreme: string;
  aktivnost: string;
};

type Props = {
  schedule: RasporedAktivnost[];
  setSchedule: React.Dispatch<React.SetStateAction<RasporedAktivnost[]>>;
};

const ScheduleList = ({ schedule, setSchedule }: Props) => {
  const [datum, setDatum] = useState("");
  const [vreme, setVreme] = useState("");
  const [aktivnost, setAktivnost] = useState("");

  const handleAdd = () => {
    if (!datum || !vreme || !aktivnost) {
      Alert.alert("Greška", "Molimo popunite sva polja.");
      return;
    }

    setSchedule((prev) => [
      ...prev,
      { datum, vreme, aktivnost },
    ]);

    setDatum("");
    setVreme("");
    setAktivnost("");
  };

  const handleDelete = (index: number) => {
    Alert.alert("Brisanje", "Da li želite da obrišete ovu aktivnost?", [
      { text: "Otkaži", style: "cancel" },
      {
        text: "Obriši",
        style: "destructive",
        onPress: () => {
          const updated = [...schedule];
          updated.splice(index, 1);
          setSchedule(updated);
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Raspored aktivnosti</Text>

      {schedule.map((item, index) => (
        <TouchableOpacity
  key={index}
  style={styles.itemRow}
  onPress={() => handleDelete(index)}
  activeOpacity={0.7}
>
  <Text style={styles.itemText}>
    {item.datum} • {item.vreme} • {item.aktivnost}
  </Text>
</TouchableOpacity>
      ))}

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Datum (YYYY-MM-DD)"
          value={datum}
          onChangeText={setDatum}
        />
        <TextInput
          style={styles.input}
          placeholder="Vreme (HH:mm)"
          value={vreme}
          onChangeText={setVreme}
        />
        <TextInput
          style={styles.input}
          placeholder="Aktivnost"
          value={aktivnost}
          onChangeText={setAktivnost}
        />
      </View>

      <TouchableOpacity style={styles.addButton} onPress={handleAdd}>
        <Text style={styles.addButtonText}>Dodaj aktivnost</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
    marginBottom: 40,
    borderWidth: 1,
    borderRadius: 10,
    padding: 20,
    borderColor: "#ccc"
  },
  title: {
    color: "#333333",
    fontSize: 20,
    fontFamily: "Rubik-Semibold",
    marginBottom: 10,
    textAlign: "center",
  },
  itemRow: {
    flexDirection: "row",
  marginBottom: 8,
  backgroundColor: "#F2F2F2",
  padding: 8,
  borderRadius: 6,
  alignItems: "center",
  position: "relative",
  },
  itemText: {
    fontFamily: "Rubik",
  fontSize: 14,
  paddingRight: 25,
    
  },
  deleteText: {
    position: "absolute",
  fontFamily: "Rubik-Medium",
  fontSize: 16,
  color: "#B10606",
  paddingHorizontal: 10,
  },
  inputRow: {
    gap: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 6,
    padding: 10,
    marginBottom: 8,
    fontFamily: "Rubik",
  },
  addButton: {
    backgroundColor: "#B8651B",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  addButtonText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Rubik-Medium",
  },
});

export default ScheduleList;