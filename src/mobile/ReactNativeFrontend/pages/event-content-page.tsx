import React, { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, View, ActivityIndicator, Text } from "react-native";
import SmallHeader from "../components/events-page/SmallHeader";
import EventHeader from "../components/event-content-page/EventHeader";
import EventDescription from "../components/event-content-page/EventDescription";
import EventOrganizer from "../components/event-content-page/EventOrganizer";
import EventSchedule from "../components/event-content-page/EventSchedule";
import EventCategories from "../components/event-content-page/EventCategories";
import ParticipateButton from "../components/event-content-page/ParticipateButton";
import { RouteProp } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "../config";
import Navbar from "../components/util/Navbar";
import StaticMapView from "./../components/util/StaticMapView";
import { RootStackParamList } from "../navigation/types";
import api from "../api/axios";

type Marker = {
  lat: number;
  lng: number;
  title?: string;
  color?: string;
  tip?: string;
  stands?: { nazivStanda: string; stavke: string[] }[];
};

type EventContentRouteProp = RouteProp<RootStackParamList, "EventContent">;

type Props = { route: EventContentRouteProp };

type EventData = {
  id: string;
  name: string;
  eventImage: string;
  opis: string;
  kategorije: string[];
  raspored: Array<{ vreme: string; aktivnost: string; datum: string }>;
  adresa: Array<{ label: string; koordinateAdrese: { lat: number; lng: number } }>;
  owner: { name: string; profilePicture: string };
  galerija: string[];
  maxPosetilaca: number;
  brojPrijavljenih: number;
  grad: string;
  drzava: string;
  datumPocetka: string;
  datumZavrsetka: string;
  sadrzaj: Array<{
    tip: string; color: string;
    stand: Array<{ nazivStanda: string; dobavljac: string; lokacija: { lat: number; lng: number };
      stavke: Array<{ imeStavke: string; kolicinaStavke: string }> }>;
  }>;
  karte?: Array<{
    id: string; naziv: string; cena: number; opis: string;
    maxKolicina: number; trenutnoRezervisano: number; eventId: string;
  }>;
};

// HTTPS→HTTP za lokalne IP/localhost (da RN <Image> ne puca na self-signed TLS)
const toImageFriendly = (url: string) =>
  /^https:\/\//i.test(url) &&
  /(?:localhost|127\.0\.0\.1|10\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.)/i.test(url)
    ? url.replace(/^https:\/\//i, "http://")
    : url;

const toAbsolute = (path?: string) => {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return toImageFriendly(path);
  const normalized = path.replace(/^\/+/, "");
  return toImageFriendly(`${API_URL}/${normalized}`);
};

const EventContentPage: React.FC<Props> = ({ route }) => {
  const { eventId } = route.params;
  const [event, setEvent] = useState<EventData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  const [ticketsError, setTicketsError] = useState<string | null>(null);
  const [mapInteracting, setMapInteracting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const eventResponse = await api.get<EventData>(`/Events/${eventId}`);

        let tickets: EventData["karte"] = [];
        try {
          setTicketsLoading(true);
          const ticketsResponse = await api.get<any[]>(`/TicketTypes`);
          tickets = (ticketsResponse.data || []).filter((t) => t.eventId === eventId);
          setTicketsError(null);
        } catch (te: any) {
          setTicketsError("Greška pri učitavanju karata");
        } finally {
          setTicketsLoading(false);
        }

        setEvent({ ...eventResponse.data, karte: tickets });
        setError(null);
      } catch (err: any) {
        setError("Greška pri učitavanju događaja");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [eventId]);

  // Izračun uvek (pre ranih return-ova)
  const { prijavljenih, preostalo } = useMemo(() => {
    const k = event?.karte || [];
    const prij = k.reduce((sum, t) => sum + (t.trenutnoRezervisano || 0), 0);
    const max = k.reduce((sum, t) => sum + (t.maxKolicina || 0), 0);
    return { prijavljenih: prij, preostalo: Math.max(0, max - prij) };
  }, [event?.karte]);

  if (loading) {
    return (
      <SafeAreaView style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.loaderContainer}>
        <Text>{error}</Text>
      </SafeAreaView>
    );
  }

  if (!event) {
    return (
      <SafeAreaView style={styles.loaderContainer}>
        <Text>Dešavanje nije pronađeno</Text>
      </SafeAreaView>
    );
  }

  const eventLocation = event.adresa?.[0]?.koordinateAdrese;
  const addressLabel = event.adresa?.[0]?.label || "";

  // Markeri iz sadržaja (isto kao ranije)
  const getStandMarkers = () => {
    if (!event?.sadrzaj) return [];
    const markers: Marker[] = [];
    event.sadrzaj.forEach((sadrzaj) => {
      if (sadrzaj.stand && sadrzaj.stand.length > 0) {
        sadrzaj.stand.forEach((stand) => {
          if (stand.lokacija) {
            markers.push({
              lat: stand.lokacija.lat,
              lng: stand.lokacija.lng,
              title: stand.nazivStanda || sadrzaj.tip,
              color: sadrzaj.color,
              tip: sadrzaj.tip,
              stands: [{ nazivStanda: stand.nazivStanda, stavke: (stand.stavke || []).map((s) => s.imeStavke) }],
            });
          }
        });
      }
    });
    return markers;
  };

  const standMarkers = getStandMarkers();

  // LEGENDA ispod mape (uključuje fiksni crni "Centar događaja")
  const renderContentLegend = () => {
    // Skupi unikatne tipove sadržaja
    const unique: { tip: string; color: string }[] = [];
    const seen = new Set<string>();

    // 1) fiksno dodaj centar
    unique.push({ tip: "Centar događaja", color: "#000000" });

    // 2) dodaj sve tipove iz sadržaja
    (event?.sadrzaj || []).forEach((s) => {
      if (!seen.has(s.tip)) {
        seen.add(s.tip);
        unique.push({ tip: s.tip, color: s.color });
      }
    });

    if (unique.length === 0) return null;

    return (
      <View style={styles.legendContainer}>
        {unique.map((content, idx) => (
          <View key={`${content.tip}-${idx}`} style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: content.color }]} />
            <Text style={styles.legendText}>{content.tip}</Text>
          </View>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        scrollEnabled={!mapInteracting}
        nestedScrollEnabled
      >
        <View style={styles.paddedContainer}>
          <SmallHeader />

          {/* Header koristi prijavljenih i soldOut, bez "preostalo mesta" */}
          <EventHeader
            event={{
              id: event.id,
              name: event.name,
              image: toAbsolute(event.eventImage),
              maxAttendees: event.maxPosetilaca,
              registeredAttendees: prijavljenih,
              startDate: event.datumPocetka,
              endDate: event.datumZavrsetka,
              city: event.grad,
              country: event.drzava,
              gallery: (event.galerija || []).map(toAbsolute),
            }}
            soldOut={preostalo === 0}
          />

          <EventDescription description={event.opis} />
          <EventCategories categories={event.kategorije} />
          <EventOrganizer
            name={event.owner?.name || "Unknown organizer"}
            image={toAbsolute(event.owner?.profilePicture || "")}
          />

          {eventLocation && (
            <View style={styles.mapContainer}>
              <StaticMapView
                center={{ lat: eventLocation.lat, lng: eventLocation.lng }}
                markers={[
                  { lat: eventLocation.lat, lng: eventLocation.lng, title: "Glavna lokacija", color: "#000000" },
                  ...standMarkers,
                ]}
                zoom={15}
                style={styles.map}
                onInteractChange={setMapInteracting}
              />
              <Text style={styles.mapAddressText}>{addressLabel}</Text>

              {/* <-- VRAĆENA LEGENDA + "Centar događaja" */}
              {renderContentLegend()}
            </View>
          )}

          {(event.raspored?.length ?? 0) > 0 && (
          <EventSchedule
            schedule={event.raspored.map((item) => ({
              time: item.vreme,
              activity: item.aktivnost,
              date: item.datum,
            }))}
          />
          )}

          <ParticipateButton
            eventId={event.id}
            eventName={event.name}
            tickets={event.karte || []}
            loading={ticketsLoading}
            error={ticketsError}
          />
        </View>
      </ScrollView>
      <Navbar />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAF4EF" },
  scrollView: { flex: 1 },
  contentContainer: { paddingBottom: 80 },
  paddedContainer: { paddingHorizontal: 16 },
  navbar: { position: "absolute", bottom: 0, left: 0, right: 0 },
  loaderContainer: {
    flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#FAF4EF", paddingHorizontal: 16,
  },
  mapContainer: { marginVertical: 16, borderRadius: 10, overflow: "hidden" },
  map: { height: 200, width: "100%" },
  mapAddressText: { marginTop: 8, fontFamily: "Rubik", color: "#333", fontSize: 14, textAlign: "center" },

  // --- legenda ---
  legendContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: 10,
    marginBottom: 16,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    margin: 5,
    borderWidth: 1,
    borderColor: "#ccc",
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: "#f5f5f5",
    borderRadius: 10,
  },
  legendColor: { width: 16, height: 16, borderRadius: 8, marginRight: 5 },
  legendText: { fontSize: 12, fontFamily: "Rubik" },
});

export default EventContentPage;
