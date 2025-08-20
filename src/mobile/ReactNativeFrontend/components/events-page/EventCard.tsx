import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';

type EventCardProps = {
  date: string;
  title: string;
  attendeesCount: number;
  location: string;
  description: string;
  tags: string[];
  image: any;
  eventId: string;
  onPress:() => void;
};

const EventCard = ({
  eventId,
  date,
  title,
  attendeesCount,
  location,
  description,
  tags,
  image,
}: EventCardProps) => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList, 'EventContent'>>();

  const handlePress = () => {
    navigation.navigate('EventContent', { eventId });
  };

  return (
    <TouchableOpacity style={styles.card} activeOpacity={1} onPress={handlePress}>
      <Image source={image} style={styles.image} resizeMode="cover" />
      <View style={styles.content}>
        <View style={styles.calendarCombo}>
          <Image 
            source={require("../../assets/images/calendar.png")} 
            style={styles.calendar}
          />
          <Text style={styles.date}>{date}</Text>
        </View>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.info}>
          <Text style={styles.attendees}>{attendeesCount} prijavljeno</Text>
          <Text style={styles.location}>{location}</Text>
        </View>
        <Text style={styles.description}>
          {description.length > 100 ? description.slice(0, 120) + "..." : description}
        </Text>
        <View style={styles.tags}>
          {(tags || []).map((tag, index) => (
            <Text style={styles.tag} key={index}>{tag}</Text>
          ))}
        </View>
      </View>
    </TouchableOpacity>
  );
};

 
  const styles = StyleSheet.create({
    card: {
      borderRadius: 12,
      overflow: "hidden",
      backgroundColor: "#fff",
      marginBottom: 24,
      elevation: 2,
    },
    calendar: {
      width: 22,
      height: 22,
      marginRight: 5
    },
    calendarCombo: {
      flexDirection: "row",
      alignItems: "center"
    },
    image: {
      height: 180,
      width: "100%",
      backgroundColor: "#ddd",
    },
    content: {
      padding: 16,
    },
    date: {
      color: "#B8651B",
      fontFamily: 'Rubik-Light',
      fontSize: 12,
      marginBottom: 2,
    },
    title: {
      fontSize: 17,
      fontFamily: 'Rubik-Semibold',
      marginBottom: 5,
      marginTop: 5
    },
    attendees: {
      fontSize: 12,
      fontFamily: 'Rubik-Light',
      color: "#333333",
      marginBottom: 4,
      marginRight: 10
    },
    location: {
      fontSize: 12,
      fontFamily: 'Rubik-Medium',
      color: "#333333",
      marginBottom: 4,
    },
    info: {
      flexDirection: "row",
      alignItems: "center"
    },
    description: {
      fontSize: 13,
      fontFamily: 'Rubik-Light',
      color: "#444",
      marginBottom: 16,
    },
    tags: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 4,
      marginBottom: 4
    },
    tag: {
      color: "#B8651B",
      fontFamily: 'Rubik-Light',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderWidth: 0.5,
      borderColor: '#B8651B',
      borderRadius: 20,
      fontSize: 12,
    },
  });

  export default EventCard;