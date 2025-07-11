import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";

type Props = {
  tickets: { name: string; price: string }[];
  onDelete: (index: number) => void;
  onAdd: () => void;
};

const TicketList = ({ tickets, onDelete, onAdd }: Props) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Cenovnik karata</Text>

      {tickets.map((ticket, index) => (
        <View key={index} style={styles.ticketBox}>
          <Image
            source={require("../../assets/images/ticket-icon.png")}
            style={styles.icon}
            resizeMode="contain"
          />
          <Text style={styles.ticketName}>{ticket.name}</Text>
          <Text style={styles.ticketPrice}>{ticket.price} $</Text>
          <TouchableOpacity onPress={() => onDelete(index)}>
            <Image
              source={require("../../assets/images/delete-icon.png")} 
              style={styles.deleteIcon}
              
            />
          </TouchableOpacity>
        </View>
      ))}

      <TouchableOpacity style={styles.addButton} onPress={onAdd}>
        <Text style={styles.addButtonText}>＋</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: -10,
    alignItems: "center",
  },
  title: {
    fontSize: 20,
    fontFamily: "Rubik-Semibold",
    marginBottom: 20,
    color: "#333333",
  },
  ticketBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 12,
    width: "100%",
    justifyContent: "space-between",
  },
  icon: {
    
    width: 24,
    height: 24,
    marginRight: 10,
  },
  ticketName: {
    flex: 1,
    fontFamily: "Rubik",
    fontSize: 14,
    color: "#333333",
    marginTop: 2
  },
  ticketPrice: {
    fontFamily: "Rubik-Light",
    fontSize: 14 ,
    marginRight: 8,
    marginTop: 2
  },
  deleteIcon: {
    width: 24,
    height: 24,
  },
  addButton: {
    borderWidth: 1,
    borderColor: "#B8651B",
    backgroundColor: "#fff",
    borderRadius: 4,
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  addButtonText: {
    fontSize: 22,
    color: "#B8651B",
    fontWeight: "bold",
  },
});

export default TicketList;