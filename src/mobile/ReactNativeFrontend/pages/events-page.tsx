import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  SafeAreaView,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  Image,
} from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";
import api from "../api/axios";
import { API_URL } from "../config";
import SmallHeader from "../components/events-page/SmallHeader";
import SearchBar from "../components/events-page/SearchBar";
import FilterModal, { FiltersShape } from "../components/events-page/FilterModal";
import EventCard from "../components/events-page/EventCard";
import Navbar from "../components/util/Navbar";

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
  ownerId?: string | null;
  owner?: { id?: string; userId?: string } | null;
};

const EventsPage = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [searchText, setSearchText] = useState("");
  const [filterModalVisible, setFilterModalVisible] = useState(false);

  // persist filtera (ostaju dok ne klikneš Resetuj)
  const [filters, setFilters] = useState<FiltersShape>({
    category: "",
    location: "",
    startDate: null,
    endDate: null,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cacheBust, setCacheBust] = useState<number>(Date.now());

  // helpers
  const toImageFriendly = (url: string) => {
    if (!url) return "";
    if (
      /^https:\/\//i.test(url) &&
      /(?:localhost|127\.0\.0\.1|10\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.)/i.test(url)
    ) {
      return url.replace(/^https:\/\//i, "http://");
    }
    return url;
  };

  const toAbsolute = (path?: string) => {
    if (!path) return "";
    if (/^https?:\/\//i.test(path)) return toImageFriendly(path);
    const normalized = path.replace(/^\/+/, "");
    return toImageFriendly(`${API_URL}/${normalized}`);
  };

  const endOfDayNotPassed = (iso: string) => {
    if (!iso) return false;
    const d = new Date(iso);
    d.setHours(23, 59, 59, 999);
    return d.getTime() >= Date.now();
  };

  // fetch
  const fetchData = useCallback(async () => {
    try {
      setError(null);
      const res = await api.get<Event[]>("/events");
      let all = res.data || [];
      // samo nezavršeni
      all = all.filter(e => endOfDayNotPassed(e.datumZavrsetka));
      setEvents(all);
      setFilteredEvents(all);
      setCacheBust(Date.now());
    } catch {
      setError("Došlo je do greške pri učitavanju događaja");
      setEvents([]);
      setFilteredEvents([]);
    }
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await fetchData();
      setLoading(false);
    })();
  }, [fetchData]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        if (active) {
          setRefreshing(true);
          await fetchData();
          setRefreshing(false);
        }
      })();
      return () => { active = false; };
    }, [fetchData])
  );

  // opseg helperi
  const startOfDay = (d: Date) => { const x = new Date(d); x.setHours(0,0,0,0); return x; };
  const endOfDay = (d: Date) => { const x = new Date(d); x.setHours(23,59,59,999); return x; };

  // lokalni filteri
  const handleSearch = useCallback(() => {
    let filtered = [...events];

    if (searchText.trim()) {
      filtered = filtered.filter((event) =>
        (event.name || "").toLowerCase().includes(searchText.toLowerCase())
      );
    }

    if (filters.category) {
      filtered = filtered.filter((event) =>
        (event.kategorije || []).includes(filters.category)
      );
    }

    if (filters.location) {
      filtered = filtered.filter((event) =>
        (event.grad || "").toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    // opseg datuma — presek intervala
    if (filters.startDate || filters.endDate) {
      const rangeStart = filters.startDate ? startOfDay(filters.startDate) : null;
      const rangeEnd   = filters.endDate   ? endOfDay(filters.endDate)     : null;

      filtered = filtered.filter((event) => {
        const evStart = new Date(event.datumPocetka);
        const evEnd   = new Date(event.datumZavrsetka || event.datumPocetka);
        const afterStart = rangeStart ? evEnd >= rangeStart : true;
        const beforeEnd  = rangeEnd   ? evStart <= rangeEnd : true;
        return afterStart && beforeEnd;
      });
    }

    setFilteredEvents(filtered);
  }, [events, searchText, filters]);

  useEffect(() => {
    handleSearch();
  }, [searchText, filters, events, handleSearch]);

  const formatDate = (dateString: string) =>
    new Intl.DateTimeFormat("sr-Latn-RS", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(dateString));

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  }, [fetchData]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.paddedContainer}>
        <SmallHeader />

        {/* SearchBar sa “inline” filter dugmetom desno */}
        <View style={styles.searchWrap}>
          <SearchBar
            searchText={searchText}
            setSearchText={setSearchText}
            onSearch={handleSearch}
          />
          <TouchableOpacity
            style={styles.inlineFilterBtn}
            onPress={() => setFilterModalVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="Otvori filtere"
            hitSlop={{ top: 6, right: 6, bottom: 6, left: 6 }}
          >
            <Image
              source={require("../assets/images/filter.png")} // ← zameni svojom putanjom
              style={styles.filterIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      </View>

      <FilterModal
        visible={filterModalVisible}
        onClose={() => setFilterModalVisible(false)}
        initialFilters={filters}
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
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#B8651B"]} />
          }
          renderItem={({ item }) => (
            <View style={styles.paddedContainer}>
              <EventCard
                onPress={() => navigation.navigate("EventContent", { eventId: item.id })}
                date={formatDate(item.datumPocetka)}
                title={item.name}
                attendeesCount={item.brojPrijavljenih || 0}
                location={`${item.grad}, ${item.drzava}`}
                description={item.opis || "Nema opisa"}
                tags={item.kategorije || []}
                image={{ uri: toAbsolute(item.image) }}
                eventId={item.id}
                cacheBust={cacheBust}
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
  container: { flex: 1, backgroundColor: "#FAF4EF" },
  paddedContainer: { paddingHorizontal: 16 },
  contentContainer: { paddingBottom: 80 },
  navbar: { position: "absolute", bottom: 0, left: 0, right: 0 },
  loaderContainer: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 16 },
  errorText: { color: "#FF0000", fontSize: 16 },
  noResults: { fontSize: 16, color: "#666" },

  
  searchWrap: {
    position: "relative",
    marginBottom: 8,
  },
  
  inlineFilterBtn: {
    position: "absolute",
    right: 10,   
    top: 0,
    bottom: 0,
    width: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  filterIcon: {
    width: 22,
    height: 22,
  },
});

export default EventsPage;
