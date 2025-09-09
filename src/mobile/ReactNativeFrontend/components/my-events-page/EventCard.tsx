import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  GestureResponderEvent,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { RootStackParamList } from "../../navigation/types";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { API_URL } from "../../config";
import api from "../../api/axios";

export type EventCardProps = {
  event: {
    id: string;
    title: string;
    dateTime: string;
    status: string;
    views: number;
    image?: string;
  };
  /** Poziva se nakon uspešnog brisanja da roditelj ukloni stavku iz liste */
  onDeleted?: (eventId: string) => void;
};

const EventCard: React.FC<EventCardProps> = ({ event, onDeleted }) => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [deleting, setDeleting] = useState(false);

  const handleEdit = () => {
    navigation.navigate("EditEvent", { eventId: event.id });
  };

  const handleOpen = () => {
    navigation.navigate("EventContent", { eventId: event.id });
  };

  const confirmDelete = () => {
    Alert.alert(
      "Brisanje događaja",
      `Da li sigurno želiš da obrišeš “${event.title}”?`,
      [
        { text: "Otkaži", style: "cancel" },
        { text: "Obriši", style: "destructive", onPress: doDelete },
      ]
    );
  };

  const stop = (e: GestureResponderEvent) => e.stopPropagation();

  const doDelete = async () => {
    try {
      setDeleting(true);
      await api.delete(`/Events/${event.id}`);
      if (onDeleted) onDeleted(event.id);
      else Alert.alert("Uspeh", "Događaj je obrisan.");
    } catch (e: any) {
      Alert.alert("Greška", e?.response?.data?.message || "Brisanje nije uspelo.");
    } finally {
      setDeleting(false);
    }
  };

  const statusColor = event.status === "Aktivan" ? "#2e7d32" : "#c62828";

  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.85} onPress={handleOpen}>
      {event.image ? (
        <Image
          source={{ uri: `${API_URL}/${event.image}` }}
          style={styles.image}
          resizeMode="cover"
        />
      ) : null}

      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{event.title.toUpperCase()}</Text>
        <Text style={styles.date}>{event.dateTime}</Text>
        <Text style={[styles.status, { color: statusColor }]}>{event.status}</Text>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            onPress={(e) => { stop(e); handleEdit(); }}
            activeOpacity={0.8}
            style={[styles.actionBtn, styles.editBtn]}
          >
            <Text style={styles.actionText}>Uredi</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={(e) => { stop(e); confirmDelete(); }}
            activeOpacity={0.8}
            disabled={deleting}
            style={[styles.actionBtn, styles.deleteBtn, deleting && { opacity: 0.6 }]}
          >
            {deleting
              ? <ActivityIndicator size="small" color="#fff" />
              : <Text style={styles.actionText}>Obriši</Text>}
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    position: "relative",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    backgroundColor: "#fff",
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  title: {
    fontFamily: "Rubik-Medium",
    color: "#333333",
    fontSize: 16,
    marginBottom: 4,
  },
  date: {
    fontSize: 13,
    fontFamily: "Rubik-Light",
    color: "#333333",
  },
  status: {
    fontSize: 13,
    fontFamily: "Rubik",
    marginTop: 2,
    marginBottom: 8,
  },
  views: {
    fontSize: 12,
    fontFamily: "Rubik-Light",
    color: "#333333",
    marginTop: 2,
  },

  // akcije
  actionsRow: {
    marginTop: 6,
    flexDirection: "row",
    gap: 10,
    justifyContent: "flex-end",
  },
  actionBtn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    minWidth: 96,
    alignItems: "center",
  },
  editBtn: { backgroundColor: "#B8651B" },
  deleteBtn: { backgroundColor: "#333" },
  actionText: { color: "#fff", fontFamily: "Rubik-Medium" },
});

export default EventCard;
