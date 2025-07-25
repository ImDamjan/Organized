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
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";
import axios from "axios";
import { API_URL } from "../config";

// Komponente
import SmallHeader from "../components/events-page/SmallHeader";
import SearchBar from "../components/events-page/SearchBar";
import FilterModal from "../components/events-page/FilterModal";
import EventCard from "../components/events-page/EventCard";
import FilterButton from "../components/events-page/FilterButton";

type Event = {
  id: string;
  _id?: string;
  name: string;
  opis: string;
  grad: string;
  drzava: string;
  datumPocetka: string;
  brojPrijavljenih: number;
  kategorije: string[];
  image: string;
};

const EventsPage = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [searchText, setSearchText] = useState("");
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState({
    category: "",
    location: "",
    date: null as Date | null,
  });

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const response = await axios.get<Event[]>(`${API_URL}/Events`);
      setEvents(response.data || []);
      setFilteredEvents(response.data || []);
    } catch (err) {
      console.error("Greška pri učitavanju:", err);
      setError("Došlo je do greške pri učitavanju događaja");
      setEvents([]);
      setFilteredEvents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleSearch = () => {
    let filtered = [...events];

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

  useEffect(() => {
    handleSearch();
  }, [searchText, filters, events]);

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat("sr-Latn-RS", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(dateString));
  };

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
        onApplyFilters={setFilters}
      />

      {loading ? (
        <ActivityIndicator size="large" color="#B8651B" style={styles.loader} />
      ) : error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : filteredEvents.length === 0 ? (
        <Text style={styles.noResults}>Nema rezultata za prikaz.</Text>
      ) : (
        <FlatList
          data={filteredEvents}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <EventCard
              onPress={() => {
                navigation.navigate("EventContent", { eventId: item.id });
              }}
              date={formatDate(item.datumPocetka)}
              title={item.name}
              attendeesCount={item.brojPrijavljenih || 0}
              location={`${item.grad}, ${item.drzava}`}
              description={item.opis || "Nema opisa"}
              tags={item.kategorije || []}
              image={{ uri: `${API_URL}/${item.image}` }}
              eventId={item.id}
            />
          )}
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
    backgroundColor: "#FAF4EF",
  },
  loader: {
    marginTop: 50,
  },
  errorText: {
    color: "#FF0000",
    textAlign: "center",
    marginTop: 50,
    fontSize: 16,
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