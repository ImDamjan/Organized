import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View, ActivityIndicator, Text } from "react-native";
import SmallHeader from "../components/events-page/SmallHeader";
import EventHeader from "../components/event-content-page/EventHeader";
import EventDescription from "../components/event-content-page/EventDescription";
import EventContent from "../components/event-content-page/EventContent";
import EventTags from "../components/event-content-page/EventTags";
import EventOrganizer from "../components/event-content-page/EventOrganizer";
import EventMap from "../components/event-content-page/EventMap";
import EventSchedule from "../components/event-content-page/EventSchedule";
import EventCategories from "../components/event-content-page/EventCategories";
import ParticipateButton from "../components/event-content-page/ParticipateButton";
import { RouteProp } from '@react-navigation/native';
import { SafeAreaView } from "react-native-safe-area-context";
import axios from 'axios';
import { API_URL } from "../config";
import Navbar from "../components/util/Navbar";

type RootStackParamList = {
  EventContent: { eventId: string }; 
};

type EventContentRouteProp = RouteProp<RootStackParamList, 'EventContent'>;

type Props = {
  route: EventContentRouteProp;
};

type EventData = {
  id: string;
  name: string;
  eventImage: string;
  opis: string;
  kategorije: string[];
  raspored: Array<{
    vreme: string;
    aktivnost: string;
    datum: string;
  }>;
  adresa: Array<{
    label: string;
    koordinateAdrese: {
      lat: number;
      lng: number;
    };
  }>;
  owner: {
    name: string;
    profilePicture: string;
  };
  galerija: string[];
  maxPosetilaca: number;
  brojPrijavljenih: number;
  grad: string;
  drzava: string;
  datumPocetka: string;
  datumZavrsetka: string;
  sadrzaj: Array<{
    tip: string;
    color: string;
    stand: Array<{
      dobavljac: string;
      lokacija: {
        lat: number;
        lng: number;
      };
      stavke: Array<{
        imeStavke: string;
        kolicinaStavke: string;
      }>;
    }>;
  }>;
};

const EventContentPage: React.FC<Props> = ({ route }) => {
  const { eventId } = route.params;
  const [event, setEvent] = useState<EventData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tickets, setTickets] = useState<any[]>([]);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  const [ticketsError, setTicketsError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEventData = async () => {
      try {
        const response = await axios.get(`${API_URL}/Events/${eventId}`);
        setEvent(response.data);
        fetchTickets(response.data.id);
      } catch (err) {
        setError('Failed to fetch event data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    const fetchTickets = async (eventId: string) => {
      setTicketsLoading(true);
      try {
        const response = await axios.get(`${API_URL}/TicketTypes?eventId=${eventId}`);
        setTickets(response.data);
      } catch (err) {
        setTicketsError('Failed to fetch tickets');
        console.error(err);
      } finally {
        setTicketsLoading(false);
      }
    };

    fetchEventData();
  }, [eventId]);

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

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
      >
        <View style={styles.paddedContainer}>
          <SmallHeader />
          <EventHeader 
            event={{
              id: event.id,
              name: event.name,
              image: `${API_URL}/`+event.eventImage,
              maxAttendees: event.maxPosetilaca,
              registeredAttendees: event.brojPrijavljenih,
              startDate: event.datumPocetka,
              endDate: event.datumZavrsetka,
              city: event.grad,
              country: event.drzava,
              gallery: event.galerija || []
            }} 
          />
          <EventDescription description={event.opis} />
          <EventCategories categories={event.kategorije} />
          <EventOrganizer 
            name={event.owner?.name || 'Unknown organizer'} 
            image={event.owner?.profilePicture || ''} 
          />
          <EventMap 
            address={event.adresa?.[0]?.label || ''} 
            location={{
              latitude: event.adresa?.[0]?.koordinateAdrese?.lat || 0,
              longitude: event.adresa?.[0]?.koordinateAdrese?.lng || 0
            }} 
          />
          <EventSchedule 
            schedule={event.raspored?.map(item => ({
              time: item.vreme,
              activity: item.aktivnost,
              date: item.datum
            })) || []} 
          />
          <EventContent sadrzaji={event.sadrzaj || []} />
          <ParticipateButton 
            eventId={event.id} 
            tickets={tickets}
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
  container: {
    flex: 1,
    backgroundColor: "#FAF4EF",
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 80, 
  },
  paddedContainer: {
    paddingHorizontal: 16, 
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
    backgroundColor: "#FAF4EF",
    paddingHorizontal: 16, 
  },
});

export default EventContentPage;