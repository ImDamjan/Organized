import React, { useState, useEffect } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  SafeAreaView,
  ActivityIndicator,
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
import AsyncStorage from "@react-native-async-storage/async-storage";

type Event = {
  id: string;
  name: string;
  opis: string;
  grad: string;
  drzava: string;
  datumPocetka: string;
  datumZavrsetka: string;
  brojPrijavljenih: number;
  kategorije: string[];
  image: string;
  ownerId: string;
};

const EventsPage = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [searchText, setSearchText] = useState("");
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [organizedEventsIds, setOrganizedEventsIds] = useState<string[]>([]);

  const [filters, setFilters] = useState({
    category: "",
    location: "",
    date: null as Date | null,
  });

  useEffect(() => {
  const fetchData = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('jwt');
      
      console.log('Počinjem učitavanje događaja...');
      console.log('Token:', token ? 'postoji' : 'nema tokena');

      // Paralelno dobavi sve događaje i događaje koje je korisnik organizovao
      const [allEventsResponse, myEventsResponse] = await Promise.all([
        axios.get<Event[]>(`${API_URL}/Events`),
        token ? axios.get(`${API_URL}/events/my-events`, {
          headers: { Authorization: `Bearer ${token}` }
        }).then(res => {
          console.log('Odgovor sa /events/my-events:', res.data);
          return res;
        }).catch(err => {
          console.error('Greška pri dobavljanju my-events:', err.response?.data || err.message);
          return { data: { organized: [] } };
        }) : { data: { organized: [] } }
      ]);

      console.log('Svi događaji:', allEventsResponse.data.length);
      
      const currentDate = new Date();
      let upcomingEvents = (allEventsResponse.data || []).filter(event => {
        const endDate = new Date(event.datumZavrsetka);
        return endDate >= currentDate;
      });

      console.log('Nadolazeći događaji (pre filtra):', upcomingEvents.length);

      // Proveri strukturu odgovora
      if (myEventsResponse?.data?.organized) {
        console.log('Organizovani događaji:', myEventsResponse.data.organized);
        
        // KLJUČNA IZMENA: Koristimo eventId umesto id
        const organizedIds = myEventsResponse.data.organized.map((e: any) => e.eventId);
        console.log('ID-jevi organizovanih događaja:', organizedIds);
        
        setOrganizedEventsIds(organizedIds);
        
        const preFilterCount = upcomingEvents.length;
        upcomingEvents = upcomingEvents.filter(event => {
          const shouldExclude = organizedIds.includes(event.id);
          if (shouldExclude) {
            console.log('Uklanjam događaj:', event.id, event.name);
          }
          return !shouldExclude;
        });
        
        console.log('Filtrirani događaji (posle):', upcomingEvents.length, 'od', preFilterCount);
      }

      setEvents(upcomingEvents);
      setFilteredEvents(upcomingEvents);
      
      console.log('Konačna lista događaja:', upcomingEvents.map(e => e.name));
    } catch (err) {
      console.error("Greška pri učitavanju:", err);
      setError("Došlo je do greške pri učitavanju događaja");
      setEvents([]);
      setFilteredEvents([]);
    } finally {
      setLoading(false);
    }
  };

  fetchData();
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
      <Navbar />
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