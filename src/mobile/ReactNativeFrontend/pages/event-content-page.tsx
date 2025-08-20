import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View, ActivityIndicator, Text } from "react-native";
import SmallHeader from "../components/events-page/SmallHeader";
import EventHeader from "../components/event-content-page/EventHeader";
import EventDescription from "../components/event-content-page/EventDescription";
import EventOrganizer from "../components/event-content-page/EventOrganizer";
import EventSchedule from "../components/event-content-page/EventSchedule";
import EventCategories from "../components/event-content-page/EventCategories";
import ParticipateButton from "../components/event-content-page/ParticipateButton";
import { RouteProp } from '@react-navigation/native';
import { SafeAreaView } from "react-native-safe-area-context";
import axios from 'axios';
import { API_URL } from "../config";
import Navbar from "../components/util/Navbar";
import StaticMapView from "./../components/util/StaticMapView";
import { RootStackParamList } from "../navigation/types";
type Marker = {
  lat: number;
  lng: number;
  title?: string;
  color?: string;
  tip?: string;  
  stands?: {    
    nazivStanda: string;
    stavke: string[];
  }[];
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
      nazivStanda: string;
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
  karte?: Array<{
    id: string;
    naziv: string;
    cena: number;
    opis: string;
    maxKolicina: number;
    trenutnoRezervisano: number;
    eventId: string;
  }>;
};

const EventContentPage: React.FC<Props> = ({ route }) => {
  const { eventId } = route.params;
  const [event, setEvent] = useState<EventData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  const [ticketsError, setTicketsError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Paralelno dobavi događaj i sve karte
        const [eventResponse, ticketsResponse] = await Promise.all([
          axios.get(`${API_URL}/Events/${eventId}`),
          axios.get(`${API_URL}/TicketTypes`)
        ]);

        // Filtriraj karte samo za ovaj događaj
        const filteredTickets = ticketsResponse.data.filter(
          (ticket: any) => ticket.eventId === eventId
        );

        // Spoji podatke u jedan event objekat
        setEvent({
          ...eventResponse.data,
          karte: filteredTickets
        });

      } catch (err) {
        setError('Failed to fetch event data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [eventId]);

  const getStandMarkers = () => {
    if (!event?.sadrzaj) return [];
    
    const markers: Marker[] = [];
    
    event.sadrzaj.forEach(sadrzaj => {
      if (sadrzaj.stand && sadrzaj.stand.length > 0) {
        sadrzaj.stand.forEach(stand => {
          if (stand.lokacija) {
            markers.push({
              lat: stand.lokacija.lat,
              lng: stand.lokacija.lng,
              title: stand.nazivStanda || sadrzaj.tip,
              color: sadrzaj.color,
              tip: sadrzaj.tip, 
              stands: [{ 
                nazivStanda: stand.nazivStanda,
                stavke: stand.stavke.map(s => s.imeStavke) 
              }]
            });
          }
        });
      }
    });
    
    return markers;
  };

  const renderContentLegend = () => {
    if (!event?.sadrzaj || event.sadrzaj.length === 0) return null;

    const uniqueContentTypes = event.sadrzaj.reduce((acc, current) => {
      if (!acc.find(item => item.tip === current.tip)) {
        acc.push(current);
      }
      return acc;
    }, [] as {tip: string, color: string}[]);

    return (
      <View style={styles.legendContainer}>
        {uniqueContentTypes.map((content, index) => (
          <View key={index} style={styles.legendItem}>
            <View style={[styles.legendColor, {backgroundColor: content.color}]} />
            <Text style={styles.legendText}>{content.tip}</Text>
          </View>
        ))}
      </View>
    );
  };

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
  const addressLabel = event.adresa?.[0]?.label || '';
  const standMarkers = getStandMarkers();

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
          
          {eventLocation && (
            <View style={styles.mapContainer}>
              <StaticMapView 
                center={{ lat: eventLocation.lat, lng: eventLocation.lng }}
                markers={[
                  {
                    lat: eventLocation.lat,
                    lng: eventLocation.lng,
                    title: 'Glavna lokacija',
                    color: '#000000'
                  },
                  ...standMarkers
                ]}
                zoom={15}
                style={styles.map}
              />
              <Text style={styles.mapAddressText}>
                {addressLabel}
              </Text>
              {renderContentLegend()}
            </View>
          )}
          
          <EventSchedule 
            schedule={event.raspored?.map(item => ({
              time: item.vreme,
              activity: item.aktivnost,
              date: item.datum
            })) || []} 
          />
          <ParticipateButton 
  eventId={event.id}
  eventName={event.name} // Dodajte ovo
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
  mapContainer: {
    marginVertical: 16,
    borderRadius: 10,
    overflow: 'hidden',
  },
  map: {
    height: 200,
    width: '100%',
  },
  mapAddressText: {
    marginTop: 8,
    fontFamily: 'Rubik',
    color: '#333',
    fontSize: 14,
    textAlign: 'center',
  },
  legendContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 10,
    marginBottom: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 5,
    borderWidth: 1,
    borderColor: "#ccc",
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 5,
  },
  legendText: {
    fontSize: 12,
    fontFamily: 'Rubik',
  },
});

export default EventContentPage;