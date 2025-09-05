// src/pages/MyEventsPage.tsx
import React, { useState, useEffect, useMemo } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView,
  Modal,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";
import SearchBar from "../components/my-events-page/SearchBar";
import EventCard from "../components/my-events-page/EventCard";
import CreateEventButton from "../components/my-events-page/CreateEventButton";
import AsyncStorage from "@react-native-async-storage/async-storage";
import EventsCalendar from "../components/my-events-page/EventsCalendar";
import api from "../api/axios";
import { jwtDecode } from "jwt-decode";

/** ——— tipovi ——— */
export type FormattedEvent = {
  id: string;
  title: string;
  dateTime: string;
  status: string;
  views: number;
  type: "organized" | "registered";
};

type TicketRow = {
  id: string;        // ticket.Id (kupljena karta)
  typeName: string;  // TicketType.Naziv
  eventName: string; // Event.Name
  vaziOd?: string;   // TicketType.VaziOd (ISO)
  vaziDo?: string;   // TicketType.VaziDo (ISO)
};

type GroupedTicket = {
  key: string;
  typeName: string;
  eventName: string;
  vaziOd?: string;
  vaziDo?: string;
  count: number;
};

/** ——— mapiranje claim-a za userId ——— */
const CLAIM_NAME_ID =
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier";

function extractUserIdFromJwt(token: string): string {
  try {
    const decoded: any = jwtDecode(token);
    const candidates = [
      CLAIM_NAME_ID,
      "nameidentifier",
      "nameid",
      "sub",
      "uid",
      "userId",
      "UserId",
      "id",
      "Id",
    ];
    for (const k of candidates) {
      const val = decoded?.[k];
      if (typeof val === "string" && val.trim()) return val.trim();
    }
    if (Array.isArray(decoded?.claims)) {
      const hit = decoded.claims.find(
        (c: any) =>
          c?.type === CLAIM_NAME_ID ||
          /nameid(entifier)?$/i.test(String(c?.type || ""))
      );
      if (hit?.value) return String(hit.value);
    }
  } catch {
    // ignore
  }
  return "";
}

const MyEventsPage = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();

  const [isCalendarVisible, setIsCalendarVisible] = useState(false);
  const [search, setSearch] = useState("");

  const [events, setEvents] = useState<FormattedEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedTab, setSelectedTab] = useState<"organized" | "registered">("organized");

  // sve kupljene karte (ravna lista)
  const [registeredTickets, setRegisteredTickets] = useState<TicketRow[]>([]);
  const [ticketsLoading, setTicketsLoading] = useState(false);

  const formatEvents = (items: any[], type: "organized" | "registered"): FormattedEvent[] => {
    return (items || []).map((ev) => {
      const endDate = new Date(ev.endDate || ev.datumZavrsetka || ev.end_date || ev.kraj);
      const now = new Date();
      return {
        id: String(ev.eventId ?? ev.id),
        title: String(ev.eventName ?? ev.name ?? ev.naziv ?? "Bez naziva"),
        dateTime: isNaN(endDate.getTime()) ? "" : endDate.toLocaleDateString("sr-RS"),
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
      if (!jwt) {
        navigation.navigate("Login");
        return;
      }

      // 1) Moji događaji
      const res = await api.get("/events/my-events");
      const organized = Array.isArray(res?.data?.organized) ? res.data.organized : [];
      const registered = Array.isArray(res?.data?.registered) ? res.data.registered : [];
      const all = [...formatEvents(organized, "organized"), ...formatEvents(registered, "registered")];
      setEvents(all);

      const eventNameById: Record<string, string> = {};
      [...organized, ...registered].forEach((ev: any) => {
        const id = String(ev.eventId ?? ev.id);
        const name = String(ev.eventName ?? ev.name ?? ev.naziv ?? "Bez naziva");
        eventNameById[id] = name;
      });

      // 2) Sve korisnikove karte
      setTicketsLoading(true);

      const userId = extractUserIdFromJwt(jwt);
      if (!userId) {
        setRegisteredTickets([]);
        return;
      }

      // TicketsController => /api/Ticket/user/{userId}
      const ticketsResp = await api.get(`/api/Ticket/user/${userId}`);
      const ticketsList: Array<{ id: string; eventId: string; ticketTypeId: string }> =
        Array.isArray(ticketsResp.data) ? ticketsResp.data : [];
      if (ticketsList.length === 0) {
        setRegisteredTickets([]);
        return;
      }

      // 3) Svi tipovi karata (naziv + period važenja)
      const ttResp = await api.get(`/TicketTypes`);
      const allTypes: any[] = Array.isArray(ttResp.data) ? ttResp.data : [];
      const ttById = new Map(
        allTypes.map((t) => [
          String(t.id ?? t.Id),
          {
            naziv: String(t.naziv ?? t.Naziv ?? "Karta"),
            vaziOd: t.vaziOd ?? t.VaziOd,
            vaziDo: t.vaziDo ?? t.VaziDo,
            eventId: String(t.eventId ?? t.EventId ?? ""),
          },
        ])
      );

      // 4) Formiraj ravnu listu za prikaz
      const rows: TicketRow[] = ticketsList.map((tk) => {
        const tt = ttById.get(String(tk.ticketTypeId));
        const evId = String(tk.eventId);
        const evName = eventNameById[evId] ?? "Događaj";
        return {
          id: String(tk.id),
          typeName: tt?.naziv ?? "Karta",
          eventName: evName,
          vaziOd: tt?.vaziOd,
          vaziDo: tt?.vaziDo,
        };
      });

      setRegisteredTickets(rows);
    } catch (e: any) {
      const status = e?.response?.status;
      if (status === 401) {
        await AsyncStorage.removeItem("jwt");
        navigation.navigate("Login");
        return;
      }
      setError("Došlo je do greške pri učitavanju. Pokušaj ponovo.");
    } finally {
      setLoading(false);
      setTicketsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyEvents();
  }, []);

  // filtriranje — ORGANIZED
  const filteredOrganized = useMemo(
    () =>
      events
        .filter((e) => e.type === "organized")
        .filter((e) => e.title.toLowerCase().includes(search.toLowerCase())),
    [events, search]
  );

  // grupisanje — REGISTERED
  const groupTickets = (rows: TicketRow[]): GroupedTicket[] => {
    const map = new Map<string, GroupedTicket>();
    rows.forEach((t) => {
      const key = `${t.typeName}|${t.eventName}|${t.vaziOd || ""}|${t.vaziDo || ""}`;
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(key, {
          key,
          typeName: t.typeName,
          eventName: t.eventName,
          vaziOd: t.vaziOd,
          vaziDo: t.vaziDo,
          count: 1,
        });
      }
    });
    return Array.from(map.values());
  };

  const groupedTickets = useMemo(
    () => groupTickets(registeredTickets),
    [registeredTickets]
  );

  const filteredGroupedTickets = useMemo(
    () =>
      groupedTickets.filter(
        (t) =>
          t.typeName.toLowerCase().includes(search.toLowerCase()) ||
          t.eventName.toLowerCase().includes(search.toLowerCase())
      ),
    [groupedTickets, search]
  );

  const formatInterval = (od?: string, doo?: string) => {
    if (!od && !doo) return "-";
    const parts: string[] = [];
    if (od) parts.push(new Date(od).toLocaleDateString("sr-RS"));
    if (doo) parts.push(new Date(doo).toLocaleDateString("sr-RS"));
    return parts.join(" – ");
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.wrapper} edges={["top", "bottom"]}>
        <View style={styles.container}>
          <ActivityIndicator size="large" color="#B8651B" />
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.wrapper} edges={["top", "bottom"]}>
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
    <SafeAreaView style={styles.wrapper} edges={["top", "bottom"]}>
      <View style={[styles.container, { paddingBottom: 16 + insets.bottom }]}>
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
            <Text style={selectedTab === "organized" ? styles.activeToggleText : styles.toggleText}>
              Organizovani
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleButton, selectedTab === "registered" && styles.activeToggle]}
            onPress={() => setSelectedTab("registered")}
          >
            <Text style={selectedTab === "registered" ? styles.activeToggleText : styles.toggleText}>
              Prijavljeni
            </Text>
          </TouchableOpacity>
        </View>

        <SearchBar value={search} onChangeText={setSearch} />

        {selectedTab === "organized" ? (
          <FlatList
            data={filteredOrganized}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <EventCard event={item} />}
            contentContainerStyle={{ gap: 12 }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={<Text style={styles.emptyText}>Nemate organizovanih događaja</Text>}
          />
        ) : (
          <FlatList
            data={filteredGroupedTickets}
            keyExtractor={(item) => item.key}
            renderItem={({ item }) => (
              <View style={styles.ticketCard}>
                {/* količina — isti izgled kao naslov, ali Rubik-Light; pozicija gore desno */}
                {item.count > 1 && (
                  <Text style={styles.quantityText}>Količina: {item.count}</Text>
                )}

                <Text style={styles.ticketTitle}>{item.typeName}</Text>
                <Text style={styles.ticketLine}>
                  <Text style={styles.ticketLabel}>Događaj: </Text>
                  <Text style={styles.ticketValue}>{item.eventName}</Text>
                </Text>
                <Text style={styles.ticketLine}>
                  <Text style={styles.ticketLabel}>Važi: </Text>
                  <Text style={styles.ticketValue}>{formatInterval(item.vaziOd, item.vaziDo)}</Text>
                </Text>
              </View>
            )}
            contentContainerStyle={{ gap: 12 }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              ticketsLoading ? (
                <ActivityIndicator size="small" color="#B8651B" />
              ) : (
                <Text style={styles.emptyText}>Nema kupljenih karata</Text>
              )
            }
          />
        )}

        <Modal visible={isCalendarVisible} animationType="slide">
          <SafeAreaView style={styles.modalSafe} edges={["top", "bottom"]}>
            <ScrollView contentContainerStyle={[styles.modalContainer, { paddingBottom: 16 + insets.bottom }]}>
              <TouchableOpacity style={styles.closeButton} onPress={() => setIsCalendarVisible(false)}>
                <Text style={styles.closeButtonText}>×</Text>
              </TouchableOpacity>
              <EventsCalendar events={events} />
            </ScrollView>
          </SafeAreaView>
        </Modal>

        <CreateEventButton />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: "#fff" },
  container: { padding: 20, flex: 1, backgroundColor: "#fff" },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  heading: { fontSize: 22, fontFamily: "Rubik-Semibold", color: "#333333" },

  toggleContainer: {
    flexDirection: "row",
    backgroundColor: "#E8D9C8",
    borderRadius: 8,
    overflow: "hidden",
    marginBottom: 16,
  },
  toggleButton: { flex: 1, paddingVertical: 12, alignItems: "center" },
  activeToggle: { backgroundColor: "#B8651B" },
  toggleText: { fontFamily: "Rubik-Medium", color: "#5D4037" },
  activeToggleText: { color: "#FFFFFF" },

  errorText: { color: "red", textAlign: "center", marginTop: 20, fontSize: 16 },
  emptyText: { textAlign: "center", marginTop: 20, color: "#666", fontSize: 16 },
  retryButton: {
    backgroundColor: "#B8651B",
    padding: 12,
    borderRadius: 8,
    alignSelf: "center",
    marginTop: 16,
  },
  retryButtonText: { color: "#FFFFFF", fontFamily: "Rubik-Medium" },

  calendarButton: {
    backgroundColor: "#E8D9C8",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  calendarButtonText: { color: "#5D4037", fontFamily: "Rubik-Medium" },

  modalSafe: { flex: 1, backgroundColor: "#FAF4EF" },
  modalContainer: { flexGrow: 1, paddingTop: 10 },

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

  // —— kartica kupljene karte ——
  ticketCard: {
    borderWidth: 1,
    borderColor: "#E8D9C8",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  ticketTitle: {
    fontFamily: "Rubik-Semibold",
    fontSize: 16,
    color: "#B8651B",
    marginBottom: 6,
  },
  ticketLine: {
    fontFamily: "Rubik",
    color: "#333333",
    marginTop: 2,
  },
  ticketLabel: {
    fontFamily: "Rubik",
    color: "#707070",
  },
  ticketValue: {
    fontFamily: "Rubik-Medium",
    color: "#333333",
  },

  
  quantityText: {
    position: "absolute",
    top: 75,
    right: 12,
    fontFamily: "Rubik",
    fontSize: 12,
    color: "#B8651B",
  },
});

export default MyEventsPage;
