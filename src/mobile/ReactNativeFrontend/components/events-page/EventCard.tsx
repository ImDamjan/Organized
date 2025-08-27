import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import api from '../../api/axios';

type EventCardProps = {
  date: string;
  title: string;
  attendeesCount: number;   // fallback ako live fetch omane
  location: string;
  description: string;
  tags: string[];
  image: any;               // očekujemo { uri: string }
  eventId: string;
  onPress: () => void;
  /**
   * Cache bust vrednost (npr. timestamp) stiže spolja iz liste kada se refetch uradi.
   * Samo ga nalepimo kao query da bismo zaobišli keš slike.
   */
  cacheBust?: number;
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
  onPress,
  cacheBust,
}: EventCardProps) => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList, 'EventContent'>>();
  const [liveCount, setLiveCount] = useState<number | null>(null);

  // Ako je image { uri }, generiši "busted" varijantu (samo kad se cacheBust promeni)
  const bustedImage = useMemo(() => {
    if (image && image.uri) {
      const sep = image.uri.includes('?') ? '&' : '?';
      return { uri: `${image.uri}${cacheBust ? `${sep}v=${cacheBust}` : ''}` };
    }
    return image;
  }, [image, cacheBust]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.get<any[]>('/TicketTypes');
        const types = (res.data || []).filter(t => String(t.eventId) === String(eventId));
        const count = types.reduce((sum, t) => sum + (t.trenutnoRezervisano ?? t.TrenutnoRezervisano ?? 0), 0);
        if (!cancelled) setLiveCount(count);
      } catch (e) {
        if (!cancelled) setLiveCount(null);
      }
    })();
    return () => { cancelled = true; };
  }, [eventId]);

  const shownAttendees = liveCount ?? attendeesCount;

  return (
    <TouchableOpacity style={styles.card} activeOpacity={1} onPress={onPress}>
      {/* ključ vezan za uri kako bismo naterali RN da re-renderuje sliku kad uri (sa ?v=) promeni */}
      <Image key={bustedImage?.uri || 'noimg'} source={bustedImage} style={styles.image} resizeMode="cover" />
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
          <Text style={styles.attendees}>{shownAttendees} prijavljeno</Text>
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
  calendar: { width: 22, height: 22, marginRight: 5 },
  calendarCombo: { flexDirection: "row", alignItems: "center" },
  image: { height: 180, width: "100%", backgroundColor: "#ddd" },
  content: { padding: 16 },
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
    marginTop: 5,
  },
  attendees: {
    fontSize: 12,
    fontFamily: 'Rubik-Light',
    color: "#333333",
    marginBottom: 4,
    marginRight: 10,
  },
  location: {
    fontSize: 12,
    fontFamily: 'Rubik-Medium',
    color: "#333333",
    marginBottom: 4,
  },
  info: { flexDirection: "row", alignItems: "center" },
  description: {
    fontSize: 13,
    fontFamily: 'Rubik-Light',
    color: "#444",
    marginBottom: 16,
  },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4, marginBottom: 4 },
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
