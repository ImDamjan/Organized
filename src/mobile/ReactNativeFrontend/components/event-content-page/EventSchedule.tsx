import React, { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Picker } from "@react-native-picker/picker";

interface ScheduleItem {
  date: string;
  time: string;
  activity: string;
}

interface EventScheduleProps {
  schedule: ScheduleItem[];
}

const EventSchedule: React.FC<EventScheduleProps> = ({ schedule }) => {
  const srpskiDani = ["Nedelja", "Ponedeljak", "Utorak", "Sreda", "Četvrtak", "Petak", "Subota"];
  const srpskiMeseci = [
    "januar",
    "februar",
    "mart",
    "april",
    "maj",
    "jun",
    "jul",
    "avgust",
    "septembar",
    "oktobar",
    "novembar",
    "decembar",
  ];
  const [selectedDateIndex, setSelectedDateIndex] = useState(0);

  const formatTime = (timeString: string) => {
    if (!timeString) return "";

    // 1) ISO: "YYYY-MM-DDTHH:mm"
    if (timeString.includes("T")) {
      const timePart = timeString.split("T")[1];
      const [hours, minutes] = timePart.split(":");
      return `${(hours || "00").padStart(2, "0")}.${(minutes || "00").padStart(2, "0")}`;
    }

    // 2) "HH:MM" ili "HH.MM"
    const timeParts = timeString.split(/[:.]/);
    if (timeParts.length >= 2) {
      const hours = (timeParts[0] || "00").padStart(2, "0");
      const minutes = (timeParts[1] || "00").padStart(2, "0");
      return `${hours}.${minutes}`;
    }

    // 3) fallback
    return timeString;
  };

  const groupAndSortSchedule = () => {
    const grouped: { [key: string]: ScheduleItem[] } = {};

    schedule.forEach((item) => {
      const dateKey = item.date.split("T")[0];
      if (!grouped[dateKey]) grouped[dateKey] = [];
      grouped[dateKey].push(item);
    });

    const sortedDates = Object.keys(grouped).sort(
      (a, b) => new Date(a).getTime() - new Date(b).getTime()
    );

    sortedDates.forEach((date) => {
      grouped[date].sort((a, b) => {
        const timeA = convertTimeToMinutes(formatTime(a.time));
        const timeB = convertTimeToMinutes(formatTime(b.time));
        return timeA - timeB;
      });
    });

    return { grouped, sortedDates };
  };

  const convertTimeToMinutes = (timeStr: string): number => {
    const [h, m] = (timeStr || "").split(".").map((n) => Number(n));
    const hours = Number.isFinite(h) ? h : 0;
    const mins = Number.isFinite(m) ? m : 0;
    return hours * 60 + mins;
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      const dan = srpskiDani[date.getDay()];
      const danUMesecu = date.getDate();
      const mesec = srpskiMeseci[date.getMonth()];
      return `${dan}, ${danUMesecu}. ${mesec}`;
    } catch (e) {
      console.error("Greška pri formatiranju datuma:", dateString, e);
      return dateString;
    }
  };

  const { grouped, sortedDates } = groupAndSortSchedule();

  if (!schedule || schedule.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.sectionTitle}>Raspored događaja</Text>
        <Text style={styles.noEventsText}>Trenutno nema rasporeda za ovaj događaj</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Raspored događaja</Text>

      <View style={styles.pickerContainer}>
        {/* Unutrašnji wrap za levu marginu teksta */}
        <View style={styles.pickerInner}>
          <Picker
            selectedValue={selectedDateIndex}
            onValueChange={(itemValue) => setSelectedDateIndex(itemValue)}
            style={styles.picker}
            dropdownIconColor="white"
          >
            {sortedDates.map((date, index) => {
              const dayNo = index + 1;
              const label = `${dayNo}. dan - ${formatDate(date)}`; // numeracija dana
              return (
                <Picker.Item
                  key={date}
                  label={label}
                  value={index}
                  style={{ fontFamily: "Rubik", fontSize: 15 }}
                />
              );
            })}
          </Picker>
        </View>
      </View>

      <View style={styles.dateSection}>
        {grouped[sortedDates[selectedDateIndex]]?.map((item, index) => (
          <View key={`${sortedDates[selectedDateIndex]}-${index}`} style={styles.activityRow}>
            <Text style={styles.time}>{formatTime(item.time)}</Text>
            <View style={styles.separatorContainer}>
              <View style={styles.separatorDot} />
            </View>
            <Text style={styles.activity}>{item.activity}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 10,
    marginTop: 12,
    backgroundColor: "#FAF4EF",
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: "Rubik-Semibold",
    color: "#333333",
    marginBottom: 20,
    textAlign: "center",
  },
  noEventsText: {
    textAlign: "center",
    fontFamily: "Rubik-Regular",
    color: "#666",
    marginTop: 10,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#B8651B",
    borderRadius: 5,
    marginBottom: 20,
    backgroundColor: "#B8651B",
    overflow: "hidden",
  },
  
  pickerInner: {
    paddingLeft: 12,
    paddingRight: 8, 
  },
  picker: {
    height: 50,
    width: "100%",
    color: "white",
  },
  dateSection: {
    marginBottom: 20,
  },
  activityRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    paddingLeft: 8,
  },
  time: {
    width: 60,
    fontFamily: "Rubik-Medium",
    color: "#333333",
    fontSize: 14,
    textAlign: "right",
    lineHeight: 20,
  },
  separatorContainer: {
    width: 20,
    alignItems: "center",
    justifyContent: "center",
    height: 20,
  },
  separatorDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#333333",
    marginLeft: 6,
  },
  activity: {
    flex: 1,
    fontFamily: "Rubik-Regular",
    color: "#333333",
    fontSize: 14,
    paddingLeft: 8,
    lineHeight: 20,
  },
});

export default EventSchedule;
