// components/my-events-page/EventsCalendar.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { Calendar } from 'react-native-calendars';
import { View, StyleSheet, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FormattedEvent } from '../../pages/my-events-page';
import api from '../../api/axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';

type MarkedDates = {
  [date: string]: {
    selected?: boolean;
    selectedColor?: string;
    marked?: boolean;
    customStyles?: {
      container?: object;
      text?: object;
    };
    startingDay?: boolean;
    endingDay?: boolean;
    color?: string;
  };
};

type EventWithDates = FormattedEvent & {
  startDate: string;
  endDate: string;
};

const EventsCalendar = ({ events }: { events: FormattedEvent[] }) => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();

  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedEvents, setSelectedEvents] = useState<EventWithDates[]>([]);
  const [eventsWithDates, setEventsWithDates] = useState<EventWithDates[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
        const eventsPromises = events.map(async (event) => {
          try {
            const response = await api.get(`/Events/${event.id}`);
            const eventData = response.data;

            if (!eventData.datumPocetka || !eventData.datumZavrsetka) {
              console.warn(`Event ${event.id} nema datumPocetka ili datumZavrsetka`, eventData);
              return null;
            }

            const formatDate = (dateString: string) => {
              if (!dateString) return '';
              if (dateString.includes('T')) {
                return dateString.split('T')[0];
              }
              const [day, month, year] = dateString.split('.').filter(Boolean);
              return `${year}-${month?.padStart(2, '0')}-${day?.padStart(2, '0')}`;
            };

            return {
              ...event,
              startDate: formatDate(eventData.datumPocetka),
              endDate: formatDate(eventData.datumZavrsetka)
            };
          } catch (error) {
            console.error(`Error fetching details for event ${event.id}:`, error);
            return null;
          }
        });

        const resolvedEvents = await Promise.all(eventsPromises);
        setEventsWithDates(
          resolvedEvents.filter((e): e is EventWithDates => e !== null && !!e.startDate && !!e.endDate)
        );
      } catch (error) {
        console.error("Error fetching event details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEventDetails();
  }, [events]);

  const markedDates: MarkedDates = {};

  const uniqueForMarking = useMemo(
    () => Array.from(new Map(eventsWithDates.map(e => [e.id, e])).values()),
    [eventsWithDates]
  );

  const overlapCount: { [date: string]: number } = {};
  uniqueForMarking.forEach(event => {
    const startDate = new Date(event.startDate);
    const endDate = new Date(event.endDate);
    const currentDate = new Date(startDate);

    while (currentDate <= endDate) {
      const dateStr = currentDate.toISOString().split('T')[0];
      overlapCount[dateStr] = (overlapCount[dateStr] || 0) + 1;
      currentDate.setDate(currentDate.getDate() + 1);
    }
  });

  const COLORS = {
    organized: '#B8651B',
    registered: '#2E8B57',
    overlap: '#6A5ACD',
    text: '#333333',
    background: '#FAF4EF'
  };

  uniqueForMarking.forEach(event => {
    const startDate = new Date(event.startDate);
    const endDate = new Date(event.endDate);
    const currentDate = new Date(startDate);

    while (currentDate <= endDate) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const isOverlap = overlapCount[dateStr] > 1;
      const isStartingDay = currentDate.getTime() === startDate.getTime();
      const isEndingDay = currentDate.getTime() === endDate.getTime();

      const baseColor = event.type === 'organized' ? COLORS.organized : COLORS.registered;
      const displayColor = isOverlap ? COLORS.overlap : baseColor;

      markedDates[dateStr] = {
        ...markedDates[dateStr],
        selected: true,
        selectedColor: displayColor,
        startingDay: isStartingDay,
        endingDay: isEndingDay,
        color: displayColor,
        customStyles: {
          container: {
            backgroundColor: isOverlap ? 'rgba(106, 90, 205, 0.1)' :
                           event.type === 'organized' ? 'rgba(184, 101, 27, 0.1)' :
                           'rgba(46, 139, 87, 0.1)',
            borderRadius: isStartingDay && isEndingDay ? 16 :
                          isStartingDay ? 16 : 0,
            borderTopLeftRadius: isStartingDay ? 16 : 0,
            borderBottomLeftRadius: isStartingDay ? 16 : 0,
            borderTopRightRadius: isEndingDay ? 16 : 0,
            borderBottomRightRadius: isEndingDay ? 16 : 0,
            borderWidth: 2,
            borderColor: displayColor
          },
          text: {
            color: isOverlap ? displayColor : COLORS.text,
            fontWeight: 'bold'
          }
        }
      };

      currentDate.setDate(currentDate.getDate() + 1);
    }
  });

  const handleDayPress = (day: { dateString: string }) => {
    const eventsForDate = eventsWithDates.filter(event => {
      const eventStart = new Date(event.startDate);
      const eventEnd = new Date(event.endDate);
      const selected = new Date(day.dateString);
      return selected >= eventStart && selected <= eventEnd;
    });

    setSelectedDate(day.dateString);
    setSelectedEvents(eventsForDate);
  };

  const getEventStatus = (event: EventWithDates) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const startDate = new Date(event.startDate);
    const endDate = new Date(event.endDate);

    if (today < startDate) return 'Aktivan';
    if (today > endDate) return 'Završen';
    return 'U toku';
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Učitavanje kalendara...</Text>
      </View>
    );
  }

  // bezbedan donji padding da poslednja kartica ne bude odsečena
  const bottomPad = Math.max(24, insets.bottom + 24);

  return (
    <View style={[styles.container, { paddingBottom: 12 }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPad }}
        keyboardShouldPersistTaps="handled"
      >
        <Calendar
          markingType={'period'}
          markedDates={markedDates}
          onDayPress={handleDayPress}
          theme={{
            calendarBackground: COLORS.background,
            todayTextColor: COLORS.organized,
            dayTextColor: COLORS.text,
            selectedDayBackgroundColor: COLORS.organized,
            selectedDayTextColor: '#FFFFFF',
            arrowColor: COLORS.organized,
            textSectionTitleColor: COLORS.text,
            monthTextColor: COLORS.text,
            textDayFontFamily: 'Rubik-Regular',
            textMonthFontFamily: 'Rubik-Medium',
            textDayHeaderFontFamily: 'Rubik-Medium',
            textDayFontSize: 14,
            textMonthFontSize: 16,
            textDayHeaderFontSize: 12,
          }}
          style={styles.calendarStyle}
        />

        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: COLORS.organized }]} />
            <Text>Organizovani</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: COLORS.registered }]} />
            <Text>Prijavljeni</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: COLORS.overlap }]} />
            <Text>Preklapanja</Text>
          </View>
        </View>

        {selectedDate && selectedEvents.length > 0 && (
          <View style={styles.eventsContainer}>
            <Text style={styles.eventsTitle}>
              Događaji za {new Date(selectedDate).toLocaleDateString('sr-RS')}
            </Text>

            {selectedEvents.map(event => {
              const status = getEventStatus(event);
              const eventColor = event.type === 'organized' ? COLORS.organized : COLORS.registered;

              const statusColor =
                status === 'Završen'
                  ? '#B22222'
                  : status === 'U toku'
                  ? COLORS.registered
                  : event.type === 'registered'
                  ? COLORS.registered
                  : COLORS.organized;

              const statusBg =
                status === 'Završen'
                  ? 'rgba(178, 34, 34, 0.1)'
                  : status === 'U toku'
                  ? 'rgba(46, 139, 87, 0.1)'
                  : event.type === 'registered'
                  ? 'rgba(46, 139, 87, 0.1)'
                  : 'rgba(184, 101, 27, 0.1)';

              return (
                <TouchableOpacity
                  key={`${event.id}-${event.type}`}
                  style={[
                    styles.eventItem,
                    {
                      backgroundColor:
                        event.type === 'organized'
                          ? 'rgba(184, 101, 27, 0.1)'
                          : 'rgba(46, 139, 87, 0.1)',
                      borderLeftWidth: 4,
                      borderLeftColor: eventColor
                    }
                  ]}
                  activeOpacity={0.8}
                  onPress={() => navigation.navigate('EventContent', { eventId: String(event.id) })}
                >
                  <View style={styles.eventContent}>
                    <View>
                      <Text style={styles.eventTitle}>{event.title}</Text>
                      <Text style={styles.eventDates}>
                        {new Date(event.startDate).toLocaleDateString('sr-RS')} -{' '}
                        {new Date(event.endDate).toLocaleDateString('sr-RS')}
                      </Text>
                      <Text style={[styles.eventType, { color: eventColor }]}>
                        {event.type === 'organized' ? 'Organizovani' : 'Prijavljeni'}
                      </Text>
                    </View>
                    <Text style={[styles.eventStatus, { color: statusColor, backgroundColor: statusBg }]}>
                      {status}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FAF4EF',
    padding: 16,
    borderRadius: 12,
    margin: 16,
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  calendarStyle: {
    marginBottom: 16,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
    marginBottom: 24,
    gap: 16,
    flexWrap: 'wrap',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 8,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  eventsContainer: {
    marginTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#E8D9C8',
    paddingTop: 16,
  },
  eventsTitle: {
    fontSize: 16,
    fontFamily: 'Rubik-Medium',
    marginBottom: 12,
    color: '#333333',
  },
  eventItem: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  eventContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eventTitle: {
    fontSize: 14,
    fontFamily: 'Rubik-Medium',
    marginBottom: 4,
  },
  eventDates: {
    fontSize: 12,
    fontFamily: 'Rubik-Regular',
    color: '#666',
    marginBottom: 4,
  },
  eventType: {
    fontSize: 12,
    fontFamily: 'Rubik-Regular',
  },
  eventStatus: {
    fontSize: 12,
    fontFamily: 'Rubik-Medium',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
});

export default EventsCalendar;
