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
  capacity: number;
  address: string;
  location: string;
  description: string;
  tags: string[];
  image: any;
  map: any;
  name: string;
  schedule: {
    time: string;
    label: string;
  }[];
  categories: string[];
};


const initialEvents: Event[] = [
  {
    id: "1",
    date: "utorak, 25. januar 2025.",
    title: "PROTESTNA ŠETNJA OD ČAČKA DO KRAGUJEVCA",
    attendeesCount: 2560,
    capacity : 23000,
    address: "Ulica velikog cara 14",
    location: " Beograd, Srbija",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
    tags: ["Obrazovanje", "Na otvorenom"],
    image: require("../assets/images/pexels-toulouse-3195786 9.png"),
    map: require("../assets/images/mapa.png"),
      name: "Studenti u blokadi Fakulteta tehničkih nauka u Čačku",

    schedule: [
      { time: "08.00", label: "Okupljanje ispred Gimnazije" },
      { time: "10.00", label: "Izlazak iz centra Čačka (pauza)" },
      { time: "12.00", label: "Obilazak puta" },
      { time: "14.00", label: "Praćenje dešavanja u Kniću" },
      { time: "16.00", label: "Dolazak u školu" },
      { time: "18.00", label: "Večera i priprema za odmor" },
      { time: "20.00", label: "Odmor" },
      { time: "22.00", label: "Ostale aktivnosti" },
    ],
    categories: ["Hrana", "Piće", "Smeštaj"],
  },
  {
    id: "2",
    date: "četvrtak, 30. januar 2025.",
    title: "MUZIČKI FESTIVAL U BEOGRADU",
    attendeesCount: 5000,
    capacity: 20000,
    address: "Ulica velikog cara 14",
    location: " Beograd, Srbija",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
    tags: ["Muzika", "Festival"],
    image: require("../assets/images/pexels-toulouse-3195786 9.png"),
    map: require("../assets/images/mapa.png"),
      name: "Fest tim",
    schedule: [
      { time: "18.00", label: "Otvaranje festivala" },
      { time: "20.00", label: "Glavni nastupi" },
    ],
    categories: ["Muzika", "Zabava"],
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
  onPress={() => navigation.navigate("EventContent", { event })}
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
    backgroundColor: "#FAF4EF",
    flex: 1,
  },
});

export default EventsPage;