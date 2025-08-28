import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  SafeAreaView,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";
import api from "../api/axios";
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
  ownerId?: string | null;
  owner?: { id?: string; userId?: string } | null;
};

const EventsPage = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [searchText, setSearchText] = useState("");
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [filters, setFilters] = useState({ category: "", location: "", date: null as Date | null });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cacheBust, setCacheBust] = useState<number>(Date.now()); // koristi se da prisilimo osveženje slika

  // ——— helpers ———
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

  const normalize = (v?: string | null) => (v ?? "").trim().toLowerCase();

  const getOwnerId = (ev: Event) =>
    (ev.ownerId || ev.owner?.id || ev.owner?.userId || "") + "";

  // robustno izvuci id iz JWT payload-a (ASP.NET NameIdentifier i varijante)
  const getUserIdFromJwt = async (): Promise<string | null> => {
    const jwt = await AsyncStorage.getItem("jwt");
    if (!jwt) return null;
    const parts = jwt.split(".");
    if (parts.length < 2) return null;

    try {
      // Base64 decode (bez Buffer)
      const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split("")
          .map(c => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );
      const json = JSON.parse(jsonPayload);

      const candidates = [
        "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier",
        "nameid", "sub", "sid", "id", "userId", "userid", "UserId", "korisnikId",
      ];
      for (const k of candidates) {
        if (json[k]) return String(json[k]);
      }
      const dyn = Object.keys(json).find(k => /nameidentifier$/i.test(k));
      return dyn ? String(json[dyn]) : null;
    } catch (e) {
      console.log("[JWT decode error]", e);
      return null;
    }
  };

  // ——— fetch (izvučeno u funkciju da je zovemo i na focus i na pull-to-refresh) ———
  const fetchData = useCallback(async () => {
    try {
      setError(null);
      // 1) ID iz JWT-a (ako zatreba u budućim filtrima)
      const meIdRaw = (await getUserIdFromJwt()) || "";
      const meId = normalize(meIdRaw);
      // console.log("[Events] currentUserId (from JWT):", meIdRaw);

      // 2) Svi događaji
      const res = await api.get<Event[]>("/events");
      let all = res.data || [];

      // 3) Samo NEzavršeni
      all = all.filter(e => endOfDayNotPassed(e.datumZavrsetka));

      // 4) Drži sve (tvoj originalni kod nije zapravo filtrirao po owneru)
      setEvents(all);
      setFilteredEvents(all);

      // 5) bump cacheBust da slika sigurno povuče najnoviju verziju
      setCacheBust(Date.now());
    } catch (err: any) {
      setError("Došlo je do greške pri učitavanju događaja");
      setEvents([]);
      setFilteredEvents([]);
    }
  }, []);

  // inicijalni load
  useEffect(() => {
    (async () => {
      setLoading(true);
      await fetchData();
      setLoading(false);
    })();
  }, [fetchData]);

  // refetch svaki put kad se vratiš na ekran (npr. posle EditEventPage)
  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        if (active) {
          // ne prikazujemo global loader na focus da UI ne "treperi"
          setRefreshing(true);
          await fetchData();
          setRefreshing(false);
        }
      })();
      return () => { active = false; };
    }, [fetchData])
  );

  // pretraga/filtri lokalno na već učitane evente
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

    if (filters.date) {
      const filterDate = filters.date.toDateString();
      filtered = filtered.filter((event) => {
        const eventDate = new Date(event.datumPocetka).toDateString();
        return eventDate === filterDate;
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
});

export default EventsPage;
