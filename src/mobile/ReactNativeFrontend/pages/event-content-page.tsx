import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import SmallHeader from "../components/events-page/SmallHeader";
import EventHeader from "../components/event-content-page/EventHeader";
import EventDescription from "../components/event-content-page/EventDescription";
import EventTags from "../components/event-content-page/EventTags";
import EventOrganizer from "../components/event-content-page/EventOrganizer";
import EventMap from "../components/event-content-page/EventMap";
import EventSchedule from "../components/event-content-page/EventSchedule";
import EventCategories from "../components/event-content-page/EventCategories";
import ParticipateButton from "../components/event-content-page/ParticipateButton";
import { RouteProp } from '@react-navigation/native';
import { SafeAreaView } from "react-native-safe-area-context";
type RootStackParamList = {
  EventContent: { event: any }; 
};

type EventContentRouteProp = RouteProp<RootStackParamList, 'EventContent'>;

type Props = {
  route: EventContentRouteProp;
};

const EventContentPage: React.FC<Props> = ({ route }) => {
  const { event } = route.params;

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView style={styles.container}>
      <SmallHeader></SmallHeader>
      <EventHeader event={event} />
      <EventDescription description={event.description} />
      <EventTags tags={event.tags} />
      <EventOrganizer 
        name={event.name}
        image={event.image}
      />
      <EventMap address={event.address} location={event.location} map={event.map} />
      <EventSchedule schedule={event.schedule} />
      <EventCategories categories={event.categories} />
      <ParticipateButton />
    </ScrollView>
    </SafeAreaView>
    
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAF4EF",
    paddingHorizontal: 16,
    marginTop: -15
  },
});

export default EventContentPage;