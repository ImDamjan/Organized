import React, { useState, useEffect } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  SafeAreaView,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";
import SearchBar from "../components/my-events-page/SearchBar";
import EventCard from "../components/my-events-page/EventCard";
import CreateEventButton from "../components/my-events-page/CreateEventButton";
import axios from "axios";
import { API_URL } from "../config";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Modal } from 'react-native';
import EventsCalendar from '../components/my-events-page/EventsCalendar';


export type ApiEvent = {
  eventId: string;
  eventName: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  registeredCount: number;
};

export type FormattedEvent = {
  id: string;
  title: string;
  dateTime: string;
  status: string;
  views: number;
  type: 'organized' | 'registered';
};

type MyEventsResponse = {
  organized: ApiEvent[];
  registered: ApiEvent[];
};

const MyEventsPage = () => {
  const [isCalendarVisible, setIsCalendarVisible] = useState(false);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [search, setSearch] = useState("");
  const [events, setEvents] = useState<FormattedEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedTab, setSelectedTab] = useState<'organized' | 'registered'>('organized');

  const fetchMyEvents = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        throw new Error("Niste prijavljeni");
      }

      const verifyResponse = await axios.get(`${API_URL}/Users/verify-login`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (verifyResponse.data?.isPosetilac) {
        throw new Error("Samo organizatori mogu videti svoje događaje");
      }

      const response = await axios.get<MyEventsResponse>(`${API_URL}/Events/my-events`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.data) {
        throw new Error("Neočekivani format podataka");
      }

      const formatEvents = (events: ApiEvent[], type: 'organized' | 'registered') => {
        return events.map((event: ApiEvent) => {
          const endDate = new Date(event.endDate);
          const now = new Date();
          
          const formatDate = (date: Date) => {
            const day = date.getDate().toString().padStart(2, '0');
            const month = (date.getMonth() + 1).toString().padStart(2, '0');
            const year = date.getFullYear();
            return `${day}.${month}.${year}.`;
          };

          return {
            id: event.eventId,
            title: event.eventName,
            dateTime: formatDate(endDate),
            status: now > endDate ? "Istekao" : "Aktivan",
            views: event.registeredCount || 0,
            type: type
          };
        });
      };

      const allEvents = [
        ...formatEvents(response.data.organized || [], 'organized'),
        ...formatEvents(response.data.registered || [], 'registered')
      ];

      setEvents(allEvents);
      setError("");
    } catch (error: any) {
      console.error("[DEBUG] Error details:", {
        message: error.message,
        response: error.response?.data,
        stack: error.stack
      });
      setError(error.message || "Došlo je do greške");
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyEvents();
  }, []);

  const filteredEvents = events
    .filter(event => selectedTab === 'organized' ? event.type === 'organized' : event.type === 'registered')
    .filter(event => event.title.toLowerCase().includes(search.toLowerCase()));

  if (loading) {
    return (
      <SafeAreaView style={styles.wrapper}>
        <View style={styles.container}>
          <ActivityIndicator size="large" color="#B8651B" />
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.wrapper}>
        <View style={styles.container}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity 
            style={styles.retryButton}
            onPress={fetchMyEvents}
          >
            <Text style={styles.retryButtonText}>Pokušaj ponovo</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.wrapper}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.heading}>Moji događaji</Text>
          <TouchableOpacity 
            style={styles.calendarButton}
            onPress={() => setIsCalendarVisible(true)}
          >
            <Text style={styles.calendarButtonText}>Kalendar</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.toggleContainer}>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              selectedTab === 'organized' && styles.activeToggle
            ]}
            onPress={() => setSelectedTab('organized')}
          >
            <Text style={selectedTab === 'organized' ? styles.activeToggleText : styles.toggleText}>
              Organizovani
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              selectedTab === 'registered' && styles.activeToggle
            ]}
            onPress={() => setSelectedTab('registered')}
          >
            <Text style={selectedTab === 'registered' ? styles.activeToggleText : styles.toggleText}>
              Prijavljeni
            </Text>
          </TouchableOpacity>
        </View>

        <SearchBar value={search} onChangeText={setSearch} />
        
        <FlatList
          data={filteredEvents}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <EventCard 
              event={item}
            />
          )}
          contentContainerStyle={{ gap: 12 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              {selectedTab === 'organized' 
                ? "Nemate organizovanih događaja" 
                : "Niste prijavljeni ni na jedan događaj"}
            </Text>
          }
        />
        
        <Modal visible={isCalendarVisible} animationType="slide">
          <ScrollView contentContainerStyle={styles.modalContainer}>
            <TouchableOpacity style={styles.closeButton} onPress={() => setIsCalendarVisible(false)}>
              <Text style={styles.closeButtonText}>×</Text>
            </TouchableOpacity>
            <EventsCalendar events={events} />
          </ScrollView>
        </Modal>
        
        <CreateEventButton />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: "#fff"
  },
  container: {
    padding: 20,
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  heading: {
    fontSize: 22,
    fontFamily: "Rubik-Semibold",
    color: "#333333",
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: "#E8D9C8",
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 16,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeToggle: {
    backgroundColor: "#B8651B",
  },
  toggleText: {
    fontFamily: "Rubik-Medium",
    color: "#5D4037",
  },
  activeToggleText: {
    color: "#FFFFFF",
  },
  errorText: {
    color: "red",
    textAlign: "center",
    marginTop: 20,
    fontSize: 16,
  },
  emptyText: {
    textAlign: "center",
    marginTop: 20,
    color: "#666",
    fontSize: 16,
  },
  retryButton: {
    backgroundColor: "#B8651B",
    padding: 12,
    borderRadius: 8,
    alignSelf: 'center',
    marginTop: 16,
  },
  retryButtonText: {
    color: "#FFFFFF",
    fontFamily: "Rubik-Medium",
  },
  calendarButton: {
    backgroundColor: '#E8D9C8',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  calendarButtonText: {
    color: '#5D4037',
    fontFamily: 'Rubik-Medium',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#FAF4EF',
    paddingTop: 50,
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 1,
    backgroundColor: '#B8651B',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    color: 'white',
    fontSize: 24,
    lineHeight: 24,
  },
});

export default MyEventsPage;