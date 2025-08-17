import React, { useState, useEffect } from 'react';
import { Calendar } from 'react-native-calendars';
import { View, StyleSheet, Text, ScrollView } from 'react-native';
import { FormattedEvent } from '../../pages/my-events-page';
import axios from 'axios';
import { API_URL } from '../../config';
import AsyncStorage from '@react-native-async-storage/async-storage';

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
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedEvents, setSelectedEvents] = useState<EventWithDates[]>([]);
  const [eventsWithDates, setEventsWithDates] = useState<EventWithDates[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
        const token = await AsyncStorage.getItem("token");
        if (!token) return;

        const eventsPromises = events.map(async (event) => {
          try {
            const response = await axios.get(`${API_URL}/Events/${event.id}`, {
              headers: { Authorization: `Bearer ${token}` }
            });
            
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
              return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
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
        setEventsWithDates(resolvedEvents.filter((e): e is EventWithDates => e !== null && !!e.startDate && !!e.endDate));
      } catch (error) {
        console.error("Error fetching event details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEventDetails();
  }, [events]);

  const markedDates: MarkedDates = {};

  // Prvo proveravamo preklapanja
  const overlapCount: { [date: string]: number } = {};
  eventsWithDates.forEach(event => {
    const startDate = new Date(event.startDate);
    const endDate = new Date(event.endDate);
    const currentDate = new Date(startDate);
    
    while (currentDate <= endDate) {
      const dateStr = currentDate.toISOString().split('T')[0];
      overlapCount[dateStr] = (overlapCount[dateStr] || 0) + 1;
      currentDate.setDate(currentDate.getDate() + 1);
    }
  });

  eventsWithDates.forEach(event => {
    const startDate = new Date(event.startDate);
    const endDate = new Date(event.endDate);
    const currentDate = new Date(startDate);
    
    while (currentDate <= endDate) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const isOverlap = overlapCount[dateStr] > 1;
      const isStartingDay = currentDate.getTime() === startDate.getTime();
      const isEndingDay = currentDate.getTime() === endDate.getTime();
      
      // Boje
      const overlapColor = '#6A5ACD'; // Lavanda za preklapanja
      const organizedColor = '#B8651B'; // Smeđa za organizovane
      const registeredColor = '#2E8B57'; // Zelena za prijavljene
      
      const baseColor = event.type === 'organized' ? organizedColor : registeredColor;
      const displayColor = isOverlap ? overlapColor : baseColor;
      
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
            color: isOverlap ? displayColor : '#333333',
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
      const selectedDate = new Date(day.dateString);
      
      return selectedDate >= eventStart && selectedDate <= eventEnd;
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

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Calendar
          markingType={'period'}
          markedDates={markedDates}
          onDayPress={handleDayPress}
          theme={{
            calendarBackground: '#FAF4EF',
            todayTextColor: '#B8651B',
            dayTextColor: '#333333',
            selectedDayBackgroundColor: '#B8651B',
            selectedDayTextColor: '#FFFFFF',
            arrowColor: '#B8651B',
            textSectionTitleColor: '#333333',
            monthTextColor: '#333333',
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
            <View style={[styles.dot, { backgroundColor: '#B8651B' }]} />
            <Text>Organizovani</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: '#2E8B57' }]} />
            <Text>Prijavljeni</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: '#6A5ACD' }]} />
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
              return (
                <View 
                  key={event.id} 
                  style={[
                    styles.eventItem,
                    { 
                      backgroundColor: event.type === 'organized' 
                        ? 'rgba(184, 101, 27, 0.1)' 
                        : 'rgba(46, 139, 87, 0.1)',
                      borderLeftWidth: 4,
                      borderLeftColor: event.type === 'organized' ? '#B8651B' : '#2E8B57'
                    }
                  ]}
                >
                  <View style={styles.eventContent}>
                    <View>
                      <Text style={styles.eventTitle}>{event.title}</Text>
                      <Text style={styles.eventDates}>
                        {new Date(event.startDate).toLocaleDateString('sr-RS')} -{' '}
                        {new Date(event.endDate).toLocaleDateString('sr-RS')}
                      </Text>
                      <Text style={[
                        styles.eventType,
                        { color: event.type === 'organized' ? '#B8651B' : '#2E8B57' }
                      ]}>
                        {event.type === 'organized' ? 'Organizovani' : 'Prijavljeni'}
                      </Text>
                    </View>
                    <Text style={[
                      styles.eventStatus,
                      { 
                        color: status === 'Završen' ? '#B22222' : 
                              status === 'U toku' ? '#2E8B57' : '#B8651B',
                        backgroundColor: status === 'Završen' ? 'rgba(178, 34, 34, 0.1)' : 
                                        status === 'U toku' ? 'rgba(46, 139, 87, 0.1)' : 'rgba(184, 101, 27, 0.1)'
                      }
                    ]}>
                      {status}
                    </Text>
                  </View>
                </View>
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