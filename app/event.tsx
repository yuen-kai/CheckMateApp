import { useState, useEffect } from 'react';
import { StyleSheet, View, ScrollView, Platform } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { 
  Text, 
  TextInput, 
  Button, 
  Appbar, 
  Card, 
  useTheme,
  HelperText,
  Divider,
  Chip,
  Switch
} from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import useAppStore, { WorkTime } from '../store/useAppStore';
import { v4 as uuidv4 } from 'uuid';

const DAYS_OF_WEEK = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday'
];

export default function EventScreen() {
  const theme = useTheme();
  const params = useLocalSearchParams();
  const eventId = params.eventId as string;
  
  const { workTimes, settings, addWorkTime, updateWorkTime } = useAppStore();
  
  // Find the workTime if editing
  const existingEvent = workTimes.find(e => e.id === eventId);
  
  // Form state
  const [name, setName] = useState(existingEvent?.name || '');
  const [startTime, setStartTime] = useState(existingEvent?.startTime 
    ? new Date(existingEvent.startTime) 
    : new Date());
  const [endTime, setEndTime] = useState(existingEvent?.endTime 
    ? new Date(existingEvent.endTime) 
    : new Date(new Date().setHours(new Date().getHours() + 1)));
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [selectedDays, setSelectedDays] = useState<string[]>(
    existingEvent?.days || []
  );
  const [category, setCategory] = useState(existingEvent?.category || 'Other');
  const [nameError, setNameError] = useState('');
  const [timeError, setTimeError] = useState('');

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollContent: {
      padding: 16,
    },
    card: {
      marginBottom: 16,
      padding: 8,
    },
    cardTitle: {
      marginBottom: 8,
    },
    input: {
      marginBottom: 16,
    },
    timeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 16,
    },
    timeButton: {
      marginLeft: 12,
    },
    daysContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginBottom: 16,
    },
    dayChip: {
      margin: 4,
    },
    pickerContainer: {
      borderRadius: 4,
      borderWidth: 1,
      borderColor: theme.colors.outline,
      marginBottom: 16,
    },
    picker: {
      height: 50,
    },
    bottomActions: {
      padding: 16,
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
  });

  const validateForm = () => {
    let isValid = true;
    
    if (!name.trim()) {
      setNameError('Event name is required');
      isValid = false;
    } else {
      setNameError('');
    }
    
    if (startTime >= endTime) {
      setTimeError('End time must be after start time');
      isValid = false;
    } else {
      setTimeError('');
    }
    
    return isValid;
  };

  const toggleDay = (day: string) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter(d => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const handleSave = () => {
    if (!validateForm()) return;
    
    const workTimeData: WorkTime = {
      id: existingEvent?.id || uuidv4(),
      name: name.trim(),
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      days: selectedDays,
      category
    };
    
    if (existingEvent) {
      updateWorkTime(workTimeData);
    } else {
      addWorkTime(workTimeData);
    }
    
    router.back();
  };

  const onStartTimeChange = (event: any, selectedTime?: Date) => {
    setShowStartPicker(Platform.OS === 'ios');
    if (selectedTime) {
      setStartTime(selectedTime);
    }
  };

  const onEndTimeChange = (event: any, selectedTime?: Date) => {
    setShowEndPicker(Platform.OS === 'ios');
    if (selectedTime) {
      setEndTime(selectedTime);
    }
  };

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title={existingEvent ? 'Edit Event' : 'Add Event'} />
      </Appbar.Header>
      
      <ScrollView style={styles.scrollContent}>
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.cardTitle}>Event Details</Text>
            
            <TextInput
              label="Event Name"
              value={name}
              onChangeText={setName}
              style={styles.input}
              error={!!nameError}
            />
            <HelperText type="error" visible={!!nameError}>
              {nameError}
            </HelperText>
            
            <View style={styles.timeRow}>
              <Text variant="bodyMedium">
                Start Time: {startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
              <Button 
                mode="outlined" 
                onPress={() => setShowStartPicker(true)}
                style={styles.timeButton}
              >
                Change Time
              </Button>
            </View>
            
            <View style={styles.timeRow}>
              <Text variant="bodyMedium">
                End Time: {endTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
              <Button 
                mode="outlined" 
                onPress={() => setShowEndPicker(true)}
                style={styles.timeButton}
              >
                Change Time
              </Button>
            </View>
            
            <HelperText type="error" visible={!!timeError}>
              {timeError}
            </HelperText>
            
            {(showStartPicker || showEndPicker) && (
              <DateTimePicker
                value={showStartPicker ? startTime : endTime}
                mode="time"
                is24Hour={false}
                display="default"
                onChange={showStartPicker ? onStartTimeChange : onEndTimeChange}
              />
            )}
            
            <Text variant="bodyMedium" style={{marginBottom: 8}}>Repeat on days</Text>
            <View style={styles.daysContainer}>
              {DAYS_OF_WEEK.map((day) => (
                <Chip
                  key={day}
                  selected={selectedDays.includes(day)}
                  onPress={() => toggleDay(day)}
                  style={styles.dayChip}
                >
                  {day.substring(0, 3)}
                </Chip>
              ))}
            </View>
            
            <Text variant="bodyMedium" style={{marginBottom: 8}}>Category</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={category}
                onValueChange={(itemValue) => setCategory(itemValue)}
                style={styles.picker}
              >
                {settings.categories.map((cat) => (
                  <Picker.Item key={cat} label={cat} value={cat} />
                ))}
              </Picker>
            </View>
          </Card.Content>
        </Card>
      </ScrollView>
      
      <Divider />
      
      <View style={styles.bottomActions}>
        <Button mode="outlined" onPress={() => router.back()}>
          Cancel
        </Button>
        <Button mode="contained" onPress={handleSave}>
          Save Event
        </Button>
      </View>
    </View>
  );
}
