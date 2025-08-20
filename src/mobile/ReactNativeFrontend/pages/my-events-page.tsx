import React, { useState, useEffect } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  SafeAreaView,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView,
  Modal,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";
import SearchBar from "../components/my-events-page/SearchBar";
import EventCard from "../components/my-events-page/EventCard";
import CreateEventButton from "../components/my-events-page/CreateEventButton";
import AsyncStorage from "@react-native-async-storage/async-storage";
import EventsCalendar from "../components/my-events-page/EventsCalendar";
import api from "../api/axios";
import { API_URL } from "../config";

export type ApiEvent = {
  eventId: string;
  eventName: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  registeredCount: number;
};

export type FormattedEvent = {
  id: string;
  title: string;
  dateTime: string;
  status: string;
  views: number;
  type: "organized" | "registered";
};

const MyEventsPage = () => {
  const [isCalendarVisible, setIsCalendarVisible] = useState(false);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [search, setSearch] = useState("");
  const [events, setEvents] = useState<FormattedEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedTab, setSelectedTab] = useState<"organized" | "registered">("organized");

  const formatEvents = (items: any[], type: "organized" | "registered"): FormattedEvent[] => {
    return (items || []).map((ev) => {
      const endDate = new Date(ev.endDate || ev.datumZavrsetka || ev.end_date || ev.kraj);
      const now = new Date();
      return {
        id: String(ev.eventId ?? ev.id),
        title: String(ev.eventName ?? ev.name ?? ev.naziv ?? "Bez naziva"),
        dateTime: isNaN(endDate.getTime())
          ? ""
          : endDate.toLocaleDateString("sr-RS"),
        status: isNaN(endDate.getTime()) ? "-" : now > endDate ? "Istekao" : "Aktivan",
        views: Number(ev.registeredCount ?? ev.brojPrijavljenih ?? 0),
        type,
      };
    });
  };

  const fetchMyEvents = async () => {
    try {
      setLoading(true);
      setError("");

      const jwt = await AsyncStorage.getItem("jwt");
      console.log("[MyEvents] API_URL =", API_URL);
      console.log("[MyEvents] jwt length:", jwt ? jwt.length : 0);

      if (!jwt) {
        console.log("[MyEvents] nema JWT → Login");
        navigation.navigate("Login");
        return;
      }

     
      const res = await api.get("/events/my-events");
      console.log("[MyEvents] /events/my-events keys:", Object.keys(res?.data || {}));

      const organized = Array.isArray(res?.data?.organized) ? res.data.organized : [];
      const registered = Array.isArray(res?.data?.registered) ? res.data.registered : [];
      console.log("[MyEvents] organized:", organized.length, "registered:", registered.length);

      const all = [...formatEvents(organized, "organized"), ...formatEvents(registered, "registered")];
      setEvents(all);
    } catch (e: any) {
      const status = e?.response?.status;
      const msg = e?.message || "";
      console.log("[MyEvents] error:", status || msg, e?.response?.data);

      if (status === 401) {
        await AsyncStorage.removeItem("jwt");
        navigation.navigate("Login");
        return;
      }

      // Network Error / ostalo
      setError("Došlo je do greške pri učitavanju. Pokušaj ponovo.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyEvents();
  }, []);

  const filteredEvents = events
    .filter((e) => (selectedTab === "organized" ? e.type === "organized" : e.type === "registered"))
    .filter((e) => e.title.toLowerCase().includes(search.toLowerCase()));

  if (loading) {
    return (
      <SafeAreaView style={styles.wrapper}>
        <View style={styles.container}>
          <ActivityIndicator size="large" color="#B8651B" />
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.wrapper}>
        <View style={styles.container}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchMyEvents}>
            <Text style={styles.retryButtonText}>Pokušaj ponovo</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.wrapper}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.heading}>Moji događaji</Text>
          <TouchableOpacity style={styles.calendarButton} onPress={() => setIsCalendarVisible(true)}>
            <Text style={styles.calendarButtonText}>Kalendar</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.toggleContainer}>
          <TouchableOpacity
            style={[styles.toggleButton, selectedTab === "organized" && styles.activeToggle]}
            onPress={() => setSelectedTab("organized")}
          >
            <Text style={selectedTab === "organized" ? styles.activeToggleText : styles.toggleText}>Organizovani</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleButton, selectedTab === "registered" && styles.activeToggle]}
            onPress={() => setSelectedTab("registered")}
          >
            <Text style={selectedTab === "registered" ? styles.activeToggleText : styles.toggleText}>Prijavljeni</Text>
          </TouchableOpacity>
        </View>

        <SearchBar value={search} onChangeText={setSearch} />

        <FlatList
          data={filteredEvents}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <EventCard event={item} />}
          contentContainerStyle={{ gap: 12 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              {selectedTab === "organized" ? "Nemate organizovanih događaja" : "Niste prijavljeni ni na jedan događaj"}
            </Text>
          }
        />

        <Modal visible={isCalendarVisible} animationType="slide">
          <ScrollView contentContainerStyle={styles.modalContainer}>
            <TouchableOpacity style={styles.closeButton} onPress={() => setIsCalendarVisible(false)}>
              <Text style={styles.closeButtonText}>×</Text>
            </TouchableOpacity>
            <EventsCalendar events={events} />
          </ScrollView>
        </Modal>

        <CreateEventButton />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: "#fff" },
  container: { padding: 20, flex: 1, backgroundColor: "#fff" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  heading: { fontSize: 22, fontFamily: "Rubik-Semibold", color: "#333333" },
  toggleContainer: { flexDirection: "row", backgroundColor: "#E8D9C8", borderRadius: 8, overflow: "hidden", marginBottom: 16 },
  toggleButton: { flex: 1, paddingVertical: 12, alignItems: "center" },
  activeToggle: { backgroundColor: "#B8651B" },
  toggleText: { fontFamily: "Rubik-Medium", color: "#5D4037" },
  activeToggleText: { color: "#FFFFFF" },
  errorText: { color: "red", textAlign: "center", marginTop: 20, fontSize: 16 },
  emptyText: { textAlign: "center", marginTop: 20, color: "#666", fontSize: 16 },
  retryButton: { backgroundColor: "#B8651B", padding: 12, borderRadius: 8, alignSelf: "center", marginTop: 16 },
  retryButtonText: { color: "#FFFFFF", fontFamily: "Rubik-Medium" },
  calendarButton: { backgroundColor: "#E8D9C8", paddingVertical: 8, paddingHorizontal: 16, borderRadius: 10 },
  calendarButtonText: { color: "#5D4037", fontFamily: "Rubik-Medium" },
  modalContainer: { flex: 1, backgroundColor: "#FAF4EF", paddingTop: 50 },
  closeButton: {
    position: "absolute",
    top: 16,
    right: 16,
    zIndex: 1,
    backgroundColor: "#B8651B",
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: { color: "white", fontSize: 24, lineHeight: 24 },
});

export default MyEventsPage;
