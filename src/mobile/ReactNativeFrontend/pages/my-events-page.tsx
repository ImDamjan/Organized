import React, { useState } from "react";
import { View, FlatList, StyleSheet, Text } from "react-native";
import SearchBar from "../components/my-events-page/SearchBar";
import EventCard from "../components/my-events-page/EventCard";
import CreateEventButton from "../components/my-events-page/CreateEventButton";
import { SafeAreaView } from "react-native-safe-area-context";

export type EventCardProps = {
  event: {
    id: string;
    title: string;
    dateTime: string;
    status: string;
    views: number;
  };
};

const dummyEvents = [
  {
    id: "1",
    title: "Sabor Vrela Homolja",
    dateTime: "6. 7. 2025. u 12.00",
    status: "Aktivan",
    views: 1495,
  },
  {
    id: "2",
    title: "Protestna šetnja od Čačka do Kragujevca",
    dateTime: "2. 3. 2025. u 8.00",
    status: "Istekao",
    views: 102,
  },
  {
    id: "3",
    title: "Akira Fest",
    dateTime: "22. 7. 2026. u 20.00",
    status: "Aktivan",
    views: 0,
  },
  {
    id: "4",
    title: "Sabor Vrela Homolja",
    dateTime: "6. 7. 2025. u 12.00",
    status: "Aktivan",
    views: 1495,
  },
  {
    id: "5",
    title: "Protestna šetnja od Čačka do Kragujevca",
    dateTime: "2. 3. 2025. u 8.00",
    status: "Istekao",
    views: 102,
  },
  {
    id: "6",
    title: "Akira Fest",
    dateTime: "22. 7. 2026. u 20.00",
    status: "Aktivan",
    views: 0,
  }
];

const MyEventsPage = () => {
  const [search, setSearch] = useState("");

  const filteredEvents = dummyEvents.filter((event) =>
    event.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.wrapper}>
      <View style={styles.container}>
      <Text style={styles.heading}>Moji događaji</Text>
      <SearchBar value={search} onChangeText={setSearch} />
      <FlatList
        data={filteredEvents}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <EventCard event={item} />}
        contentContainerStyle={{ gap: 12 }}
        showsVerticalScrollIndicator={false}
      />
      <CreateEventButton />
    </View>
    </SafeAreaView>
    
  );
};

const styles = StyleSheet.create({
  wrapper:{
    flex: 1,
    backgroundColor: "#fff"
  },
  container: {
    padding: 20,
    flex: 1,
    backgroundColor: "#fff",
  },
  heading: {
    fontSize: 22,
    fontFamily: "Rubik-Semibold",
    marginBottom: 16,
    color: "#333333",
  },
});

export default MyEventsPage;