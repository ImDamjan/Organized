import React, { useState } from "react";
import { View, ScrollView, StyleSheet } from "react-native";
import SearchBar from "../components/events-page/SearchBar";
import FilterButton from "../components/events-page/FilterButton";
import FilterModal from "../components/events-page/FilterModal";
import EventCard from "../components/events-page/EventCard";
import SmallHeader from "../components/events-page/SmallHeader";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Events">;

type Event = {
  id: string;
  date: string;
  title: string;
  attendeesCount: number; 
  location: string;       
  description: string;
  tags: string[];
  image: any;
};

const initialEvents: Event[] = [
  {
    id: "1",
    date: "utorak, 25. januar 2025.",
    title: "PROTESTNA ŠETNJA OD ČAČKA DO KRAGUJEVCA",
    attendeesCount: 2560,
    location: "Čačak, Srbija",
    description: "Lorem ipsum dolor sit amet, consectetur adi pis cing elit… Lorem ipsum dolor sit amet, consectetur adi pis cing elit…",
    tags: ["Obrazovanje", "Na otvorenom"],
    image: require("../assets/images/pexels-toulouse-3195786 9.png"),
  },
  {
    id: "2",
    date: "četvrtak, 30. januar 2025.",
    title: "MUZIČKI FESTIVAL U BEOGRADU",
    attendeesCount: 5000,
    location: "Beograd, Srbija",
    description: "Neka zanimljiva muzička dešavanja i nastupi…",
    tags: ["Muzika", "Festival"],
    image: require("../assets/images/pexels-toulouse-3195786 9.png"),
  },
];

const EventsPage = () => {
  const navigation = useNavigation<NavigationProp>();
  const [isModalVisible, setModalVisible] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [filteredEvents, setFilteredEvents] = useState<Event[]>(initialEvents);

  const handleSearch = () => {
  const filtered = initialEvents.filter((event) =>
    event.title.toLowerCase().includes(searchText.toLowerCase())
  );
  setFilteredEvents(filtered);
};

  const toggleModal = () => setModalVisible(!isModalVisible);

  

  return (
    <ScrollView style={styles.container}>
      <SmallHeader></SmallHeader>
      <SearchBar
  searchText={searchText}
  setSearchText={setSearchText}
  onSearch={handleSearch}
/>
      <FilterButton onPress={toggleModal} />
      <FilterModal visible={isModalVisible} onClose={toggleModal} />
      {filteredEvents.map((event) => (
  <EventCard
    key={event.id}
    onPress={() => navigation.navigate("EventContent", { eventId: event.id })}
    date={event.date}
    title={event.title}
    attendeesCount={event.attendeesCount}
    location={event.location}
    description={event.description}
    tags={event.tags}
    image={event.image}
  />
))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#fdf4ed",
    flex: 1,
  },
});

export default EventsPage;