import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
} from "react-native";
import TicketModal from "./TicketModal";

interface TicketType {
  naziv: string;
  cena: number;
  opis: string;
  vaziOd: Date;
  vaziDo: Date;
  maxKolicina: number;
}

interface TicketListProps {
  karte: TicketType[];
  setKarte: React.Dispatch<React.SetStateAction<TicketType[]>>;
  eventStart?: Date; 
  eventEnd?: Date;    
  isDateSet: boolean; 
}

const TicketList = ({ karte, setKarte, eventStart, eventEnd, isDateSet }: TicketListProps) => {
  const [modalVisible, setModalVisible] = useState(false);

  const handleAddTicket = (newTicket: TicketType) => {
    setKarte((prev) => [...prev, newTicket]);
  };

  const handleDeleteTicket = (index: number) => {
    setKarte((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddButtonPress = () => {
    if (!isDateSet) {
      Alert.alert(
        "Greška", 
        "Morate prvo postaviti datume početka i završetka događaja",
        [{ text: "OK" }]
      );
      return;
    }
    setModalVisible(true);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Spisak karata</Text>
      <FlatList
        data={karte}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item, index }) => (
          <View style={styles.ticketItem}>
            <View style={styles.row}>
              <Text style={styles.name}>{item.naziv}</Text>

              <Text style={styles.price}>{item.cena} RSD</Text>
            </View>

            <Text style={styles.description}>{item.opis}</Text>

            <View style={styles.row}>
              <Text style={styles.dateStart}>
                Važi od: {item.vaziOd.toISOString().split("T")[0]}
              </Text>
              <Text style={styles.dateEnd}>
                Važi do: {item.vaziDo.toISOString().split("T")[0]}
              </Text>
            </View>

            <Text style={styles.quantity}>
              Maksimalna količina: {item.maxKolicina}
            </Text>

            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() =>
                Alert.alert(
                  "Brisanje karte",
                  "Da li želite da zaista obrišete ovu kartu?",
                  [
                    { text: "Otkaži", style: "cancel" },
                    {
                      text: "Obriši",
                      style: "destructive",
                      onPress: () => handleDeleteTicket(index),
                    },
                  ]
                )
              }
            >
              <Image
                source={require("../../assets/images/delete-icon.png")}
                style={styles.image}
              />
            </TouchableOpacity>
          </View>
        )}
        scrollEnabled={false}
      />
      <View style={styles.cnt}>
        <TouchableOpacity
          onPress={handleAddButtonPress}
          style={styles.addButton}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      {isDateSet && (
        <TicketModal
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
          onSave={handleAddTicket}
          eventStart={eventStart!}
          eventEnd={eventEnd!}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {},
  title: {
    color: "#333333",
    fontSize: 20,
    fontFamily: "Rubik-Semibold",
    marginBottom: 13,
    textAlign: "center",
  },
  ticketItem: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 20,
    marginBottom: 10,
  },
  addButton: {
    marginBottom: 30,
    borderWidth: 1,
    borderColor: "#B8651B",
    backgroundColor: "#fff",
    borderRadius: 4,
    width: 80,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  addButtonText: {
    fontSize: 22,
    color: "#B8651B",
    fontWeight: "bold",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  name: {
    color: "#333333",
    fontFamily: "Rubik-Medium",
    fontSize: 16,
    flex: 1,
  },
  price: {
    fontFamily: "Rubik-Medium",
    color: "#B8651B",
    fontSize: 16,
  },
  description: {
    fontFamily: "Rubik-Italic",
    marginBottom: 10,
    color: "#555",
  },
  dateStart: {
    flex: 1,
    fontSize: 14,
    color: "#333333",
    textAlign: "left",
    marginBottom: 10,
  },
  dateEnd: {
    flex: 1,
    fontSize: 14,
    color: "#333333",
    textAlign: "right",
    marginBottom: 10,
  },
  quantity: {
    marginTop: 4,
    fontWeight: "500",
    color: "#333333",
  },
  cnt: {
    alignItems: "center",
    marginTop: 10,
  },
  deleteButton: {
    position: "absolute",
    bottom: 14,
    right: 14,
    width: 30,
    height: 30,
  },
  image: {
    width: 30,
    height: 30,
  },
});

export default TicketList;
