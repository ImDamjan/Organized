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
  soldOut?: boolean; // NOVO
};

const EventHeader = ({ event, soldOut }: EventHeaderProps) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("sr-RS", {
      day: "numeric",
      month: "numeric",
      year: "numeric",
    });
  };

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
          BROJ PRIJAVLJENIH:{" "}
          <Text style={styles.bold}>{event.registeredAttendees}</Text>
        </Text>

        {/* Umesto "PREOSTALO MESTA" prikazujemo "Rasprodato" ako je soldOut */}
        {soldOut ? (
          <View style={styles.soldOutBadge}>
            <Text style={styles.soldOutText}>Rasprodato</Text>
          </View>
        ) : null}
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
    borderColor: "#aaa",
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
    textTransform: "uppercase",
  },
  attendanceBlock: {
    marginTop: 5,
    marginBottom: -10,
    flexDirection: "row",
    alignItems: "center",
  },
  attendance: {
    fontFamily: "Rubik-Light",
    fontSize: 12,
    color: "#333333",
    marginLeft: 2,
  },
  bold: {
    fontFamily: "Rubik",
    color: "#B8651B",
  },
  // NOVO: badge za rasprodato
  soldOutBadge: {
    marginLeft: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: "#FFD6D6",
    borderWidth: 1,
    borderColor: "#FFB3B3",
  },
  soldOutText: {
    color: "#B10606",
    fontFamily: "Rubik-Medium",
    fontSize: 12,
  },
});

export default EventHeader;
