import React, { useState, useEffect } from "react";
import { View, FlatList, StyleSheet, Text, Alert } from "react-native";
import SearchBar from "../components/my-events-page/SearchBar";
import EventCard from "../components/my-events-page/EventCard";
import CreateEventButton from "../components/my-events-page/CreateEventButton";
import { SafeAreaView } from "react-native-safe-area-context";
import axios from "axios";
import { API_URL } from "../config";
import AsyncStorage from "@react-native-async-storage/async-storage";

type ApiEvent = {
  eventId: string;
  eventName: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  registeredCount: number;
};

const MyEventsPage = () => {
  const [search, setSearch] = useState("");
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMyEvents = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        throw new Error("Niste prijavljeni");
      }

      const verifyResponse = await axios.get(`${API_URL}/Users/verify-login`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (verifyResponse.data?.isPosetilac) {
        throw new Error("Samo organizatori mogu videti svoje događaje");
      }

      const response = await axios.get(`${API_URL}/Events/my-events`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.data || !Array.isArray(response.data)) {
        throw new Error("Neočekivani format podataka");
      }

      const formattedEvents = response.data.map((event: ApiEvent) => {
        const startDate = new Date(event.startDate);
        const endDate = new Date(event.endDate);
        const now = new Date();
        
        
        const formatDate = (date: Date) => {
          const day = date.getDate().toString().padStart(2, '0');
          const month = (date.getMonth() + 1).toString().padStart(2, '0');
          const year = date.getFullYear();
          return `${day}. ${month}. ${year}.`;
        };

        
        let status = "Aktivan";
        
        if (now > endDate) {
          status = "Istekao";
        }

        return {
          id: event.eventId,
          title: event.eventName,
          dateTime: formatDate(endDate),
          status: status,
          views: event.registeredCount || 0
        };
      });

      setEvents(formattedEvents);
      setError("");
    } catch (error: any) {
      console.error("[DEBUG] Error details:", {
        message: error.message,
        response: error.response?.data,
        stack: error.stack
      });
      setError(error.message || "Došlo je do greške");
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyEvents();
  }, []);

  const filteredEvents = events.filter((event) =>
    event.title.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.wrapper}>
        <View style={styles.container}>
          <Text>Učitavanje događaja...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.wrapper}>
        <View style={styles.container}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.wrapper}>
      <View style={styles.container}>
        <Text style={styles.heading}>Moji događaji</Text>
        <SearchBar value={search} onChangeText={setSearch} />
        <FlatList
          data={filteredEvents}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <EventCard event={item} />}
          contentContainerStyle={{ gap: 12 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Nema događaja za prikaz</Text>
          }
        />
        <CreateEventButton />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: "#fff"
  },
  container: {
    padding: 20,
    flex: 1,
    backgroundColor: "#fff",
  },
  heading: {
    fontSize: 22,
    fontFamily: "Rubik-Semibold",
    marginBottom: 16,
    color: "#333333",
  },
  errorText: {
    color: "red",
    textAlign: "center",
    marginTop: 20,
    fontSize: 16,
  },
  emptyText: {
    textAlign: "center",
    marginTop: 20,
    color: "#666",
    fontSize: 16,
  },
});

export default MyEventsPage;