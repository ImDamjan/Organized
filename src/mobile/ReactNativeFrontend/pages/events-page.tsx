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
import SmallHeader from "../components/events-page/SmallHeader";
import SearchBar from "../components/events-page/SearchBar";
import FilterModal from "../components/events-page/FilterModal";
import EventCard from "../components/events-page/EventCard";
import FilterButton from "../components/events-page/FilterButton";
import Navbar from "../components/util/Navbar";

type Event = {
  id: string;
  _id?: string;
  name: string;
  opis: string;
  grad: string;
  drzava: string;
  datumPocetka: string;
  datumZavrsetka: string; // Added end date field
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
      // Filter out events that have already ended
      const currentDate = new Date();
      const upcomingEvents = (response.data || []).filter(event => {
        const endDate = new Date(event.datumZavrsetka);
        return endDate >= currentDate;
      });
      setEvents(upcomingEvents);
      setFilteredEvents(upcomingEvents);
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
      <View style={styles.paddedContainer}>
        <SmallHeader />
        <SearchBar
          searchText={searchText}
          setSearchText={setSearchText}
          onSearch={handleSearch}
        />
        <FilterButton onPress={() => setFilterModalVisible(true)} />
      </View>

      <FilterModal
        visible={filterModalVisible}
        onClose={() => setFilterModalVisible(false)}
        onApplyFilters={setFilters}
      />

      {loading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#B8651B" />
        </View>
      ) : error ? (
        <View style={styles.loaderContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : filteredEvents.length === 0 ? (
        <View style={styles.loaderContainer}>
          <Text style={styles.noResults}>Nema rezultata za prikaz.</Text>
        </View>
      ) : (
        <FlatList
          data={filteredEvents}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={styles.paddedContainer}>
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
            </View>
          )}
        />
      )}
      <Navbar  />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAF4EF",
  },
  paddedContainer: {
    paddingHorizontal: 16, 
  },
  contentContainer: {
    paddingBottom: 80, 
  },
  navbar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16, 
  },
  errorText: {
    color: "#FF0000",
    fontSize: 16,
  },
  noResults: {
    fontSize: 16,
    color: "#666",
  },
});

export default EventsPage;