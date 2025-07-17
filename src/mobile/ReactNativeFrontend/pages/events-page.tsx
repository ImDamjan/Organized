import React, { useState, useEffect } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  SafeAreaView,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { format } from "date-fns";
import { sr } from "date-fns/locale";

import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";

import SmallHeader from "../components/events-page/SmallHeader";
import SearchBar from "../components/events-page/SearchBar";
import FilterModal from "../components/events-page/FilterModal";
import EventCard from "../components/events-page/EventCard";
import FilterButton from "../components/events-page/FilterButton";
import { Event } from "../types/EventType";
import axios from "axios";
import MapTest from "../components/create-event-page/MapTest";

const BASE_URL = "http://192.168.1.5:5081/"; 

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Events">;

const EventsPage = () => {
  const navigation = useNavigation<NavigationProp>();
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [searchText, setSearchText] = useState("");
  const [filterModalVisible, setFilterModalVisible] = useState(false);

  const [filters, setFilters] = useState<{
    category: string;
    location: string;
    date: Date | null;
  }>({ category: "", location: "", date: null });

  const [loading, setLoading] = useState(false);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const response = await axios.get<Event[]>(
        "http://192.168.1.5:5081/Events"
      );
      setEvents(response.data);
      setFilteredEvents(response.data);
    } catch (error) {
      console.error("Greška pri učitavanju događaja:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleSearch = () => {
    let filtered = events;

    if (searchText.trim()) {
      filtered = filtered.filter((event) =>
        event.name.toLowerCase().includes(searchText.toLowerCase())
      );
    }

    if (filters.category) {
      filtered = filtered.filter((event) =>
        event.kategorije.includes(filters.category)
      );
    }
    if (filters.location) {
      filtered = filtered.filter((event) =>
        event.grad.toLowerCase().includes(filters.location.toLowerCase())
      );
    }
    if (filters.date) {
      const filterDate = filters.date.toDateString();
      filtered = filtered.filter((event) => {
        const eventDate = new Date(event.datumPocetka).toDateString();
        return eventDate === filterDate;
      });
    }

    setFilteredEvents(filtered);
  };

  const handleApplyFilters = (newFilters: {
    category: string;
    location: string;
    date: Date | null;
  }) => {
    setFilters(newFilters);
  };

  useEffect(() => {
    handleSearch();
  }, [searchText, filters, events]);

  return (
    <SafeAreaView style={styles.container}>
      <SmallHeader />

      <SearchBar
        searchText={searchText}
        setSearchText={setSearchText}
        onSearch={handleSearch}
      />

      <FilterButton onPress={() => setFilterModalVisible(true)} />


      <FilterModal
        visible={filterModalVisible}
        onClose={() => setFilterModalVisible(false)}
        onApplyFilters={handleApplyFilters}
      />

      {loading ? (
        <ActivityIndicator size="large" color="#B8651B" />
      ) : filteredEvents.length === 0 ? (
        <Text style={styles.noResults}>Nema rezultata za prikaz.</Text>
      ) : (
        <FlatList
          data={filteredEvents}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const formattedDate = new Intl.DateTimeFormat("sr-Latn-RS", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            }).format(new Date(item.datumPocetka));

            return (
              <EventCard
                onPress={() => {
                  navigation.navigate("EventContent", { event: item.id });
                }}
                date={formattedDate}
                title={item.name}
                attendeesCount={item.brojPrijavljenih}
                location={`${item.grad}, ${item.drzava}`}
                description={item.opis}
                tags={item.kategorije}
                image={{ uri: BASE_URL + item.image }}
              />
            );
          }}
        />
      )}



      <View style={styles.buttonContainer}>
  <TouchableOpacity
    style={styles.createButton}
    onPress={() => navigation.navigate("CreateEvent")}
  >
    <Text style={styles.createButtonText}>Kreiraj događaj</Text>
  </TouchableOpacity>
</View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingVertical: 20,
    paddingHorizontal: 20,
    backgroundColor: "#FAF4EF"
  },
  noResults: {
    textAlign: "center",
    marginTop: 50,
    fontSize: 16,
    color: "#666",
  },
  createButton: {
  backgroundColor: "#B8651B",
  paddingVertical: 16,
  paddingHorizontal: 24,
  borderRadius: 8,
  alignItems: "center",
  justifyContent: "center",
  marginTop: 10,
},
createButtonText: {
  color: "#fff",
  fontFamily: "Rubik-Medium",
  fontSize: 16,
},
buttonContainer: {
  position: "absolute",
  bottom: 20,
  left: 20,
  right: 20,
},
});

export default EventsPage;
