import { useState, useEffect } from 'react';
import { StyleSheet, View, ScrollView, Alert, Platform } from 'react-native';
import { router } from 'expo-router';
import { 
  Text, 
  Appbar, 
  Card, 
  Divider, 
  Button, 
  Checkbox,
  List,
  ActivityIndicator,
  useTheme
} from 'react-native-paper';
import * as Calendar from 'expo-calendar';
import useAppStore, { WorkTime } from '../store/useAppStore';
import { v4 as uuidv4 } from 'uuid';

interface CalendarEvent {
  id: string;
  title: string;
  startDate: Date;
  endDate: Date;
  calendar: Calendar.Calendar;
  selected: boolean;
}

export default function SyncEventsScreen() {
  const theme = useTheme();
  const { addWorkTime } = useAppStore();
  
  const [loading, setLoading] = useState(true);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [calendars, setCalendars] = useState<Calendar.Calendar[]>([]);
  const [error, setError] = useState('');

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    content: {
      padding: 16,
    },
    card: {
      marginBottom: 16,
    },
    sectionTitle: {
      marginBottom: 16,
    },
    centeredContent: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 24,
    },
    errorText: {
      color: theme.colors.error,
      textAlign: 'center',
      marginBottom: 16,
    },
    noEventsText: {
      textAlign: 'center',
      marginVertical: 24,
    },
    eventItem: {
      marginBottom: 8,
    },
    eventTime: {
      fontSize: 12,
      color: theme.colors.secondary,
    },
    bottomActions: {
      padding: 16,
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
  });

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        
        // Request calendar permissions
        const { status } = await Calendar.requestCalendarPermissionsAsync();
        
        if (status !== 'granted') {
          setError('Calendar permission is required to sync events');
          setLoading(false);
          return;
        }
        
        // Get available calendars
        const calendarsList = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
        setCalendars(calendarsList);
        
        // Get events from the last 7 days and next 30 days
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - 7);
        
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + 30);
        
        // Fetch events from each calendar
        const allEvents: CalendarEvent[] = [];
        
        await Promise.all(
          calendarsList.map(async (calendar) => {
            try {
              const events = await Calendar.getEventsAsync(
                [calendar.id],
                startDate,
                endDate
              );
              
              // Map events to our app format
              events.forEach(event => {
                allEvents.push({
                  id: event.id,
                  title: event.title,
                  startDate: new Date(event.startDate),
                  endDate: new Date(event.endDate),
                  calendar,
                  selected: false
                });
              });
            } catch (calendarError) {
              console.error(`Error fetching events from calendar ${calendar.id}:`, calendarError);
            }
          })
        );
        
        // Sort events by start date
        allEvents.sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
        
        setCalendarEvents(allEvents);
      } catch (err) {
        console.error('Error syncing calendar events:', err);
        setError('Failed to sync calendar events. Please try again.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const toggleEventSelection = (eventId: string) => {
    setCalendarEvents(prevEvents => 
      prevEvents.map(event => 
        event.id === eventId 
          ? { ...event, selected: !event.selected } 
          : event
      )
    );
  };

  const handleImportEvents = () => {
    const selectedEvents = calendarEvents.filter(event => event.selected);
    
    if (selectedEvents.length === 0) {
      Alert.alert('No Events Selected', 'Please select at least one event to import.');
      return;
    }
    
    // Convert selected calendar events to work times
    selectedEvents.forEach(event => {
      const workTime: WorkTime = {
        id: uuidv4(),
        name: event.title,
        startTime: event.startDate.toISOString(),
        endTime: event.endDate.toISOString(),
        days: [getDayOfWeek(event.startDate)],
        category: event.calendar.title || 'Other'
      };
      
      addWorkTime(workTime);
    });
    
    Alert.alert(
      'Events Imported',
      `Successfully imported ${selectedEvents.length} events.`,
      [{ text: 'OK', onPress: () => router.back() }]
    );
  };

  const getDayOfWeek = (date: Date): string => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[date.getDay()];
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centeredContent]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={{ marginTop: 16 }}>Loading calendar events...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.centeredContent]}>
        <Text style={styles.errorText}>{error}</Text>
        <Button mode="contained" onPress={() => router.back()}>
          Go Back
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title="Sync Calendar Events" />
      </Appbar.Header>
      
      <View style={styles.content}>
        <Text variant="titleMedium" style={styles.sectionTitle}>
          Select events to import
        </Text>
        
        {calendarEvents.length > 0 ? (
          <ScrollView>
            {calendarEvents.map((event) => (
              <Card key={event.id} style={styles.eventItem}>
                <Card.Content>
                  <List.Item
                    title={event.title}
                    description={`${event.startDate.toLocaleString()} - ${event.endDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}\nCalendar: ${event.calendar.title}`}
                    left={props => (
                      <Checkbox
                        status={event.selected ? 'checked' : 'unchecked'}
                        onPress={() => toggleEventSelection(event.id)}
                      />
                    )}
                  />
                </Card.Content>
              </Card>
            ))}
          </ScrollView>
        ) : (
          <Card style={styles.card}>
            <Card.Content>
              <Text style={styles.noEventsText}>
                No calendar events found for the selected time period.
              </Text>
            </Card.Content>
          </Card>
        )}
      </View>
      
      <Divider />
      
      <View style={styles.bottomActions}>
        <Button 
          mode="outlined" 
          onPress={() => router.back()}
        >
          Cancel
        </Button>
        <Button 
          mode="contained" 
          onPress={handleImportEvents}
          disabled={calendarEvents.filter(e => e.selected).length === 0}
        >
          Import Selected
        </Button>
      </View>
    </View>
  );
}
