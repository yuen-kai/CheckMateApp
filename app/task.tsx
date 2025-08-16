import { useState, useEffect } from 'react';
import { StyleSheet, View, ScrollView, Platform } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { 
  Text, 
  TextInput, 
  Button, 
  Appbar, 
  Card, 
  SegmentedButtons,
  useTheme,
  HelperText,
  Divider,
  List,
  TouchableRipple,
  Switch
} from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import useAppStore, { Task } from '../store/useAppStore';
import { v4 as uuidv4 } from 'uuid';

export default function TaskScreen() {
  const theme = useTheme();
  const params = useLocalSearchParams();
  const taskId = params.taskId as string;
  
  const { tasks, settings, addTask, updateTask } = useAppStore();
  
  // Find the task if editing
  const existingTask = tasks.find(t => t.id === taskId);
  
  // Form state
  const [name, setName] = useState(existingTask?.name || '');
  const [dueDate, setDueDate] = useState(existingTask?.dueDate 
    ? new Date(existingTask.dueDate) 
    : new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [importance, setImportance] = useState(existingTask?.importance?.toString() || '2');
  const [duration, setDuration] = useState(existingTask?.duration?.toString() || '30');
  const [category, setCategory] = useState(existingTask?.category || 'Other');
  const [nameError, setNameError] = useState('');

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
    dateRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 16,
    },
    dateButton: {
      marginLeft: 12,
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
      setNameError('Task name is required');
      isValid = false;
    } else {
      setNameError('');
    }
    
    return isValid;
  };

  const handleSave = () => {
    if (!validateForm()) return;
    
    const taskData: Task = {
      id: existingTask?.id || uuidv4(),
      name: name.trim(),
      dueDate: dueDate.toISOString(),
      importance: parseInt(importance),
      duration: parseInt(duration),
      completed: existingTask?.completed || false,
      timeEstimate: parseInt(duration),
      category
    };
    
    if (existingTask) {
      updateTask(taskData);
    } else {
      addTask(taskData);
    }
    
    router.back();
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDueDate(selectedDate);
    }
  };

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title={existingTask ? 'Edit Task' : 'Add Task'} />
      </Appbar.Header>
      
      <ScrollView style={styles.scrollContent}>
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.cardTitle}>Task Details</Text>
            
            <TextInput
              label="Task Name"
              value={name}
              onChangeText={setName}
              style={styles.input}
              error={!!nameError}
            />
            <HelperText type="error" visible={!!nameError}>
              {nameError}
            </HelperText>
            
            <View style={styles.dateRow}>
              <Text variant="bodyMedium">Due Date: {dueDate.toLocaleDateString()}</Text>
              <Button 
                mode="outlined" 
                onPress={() => setShowDatePicker(true)}
                style={styles.dateButton}
              >
                Change Date
              </Button>
            </View>
            
            {showDatePicker && (
              <DateTimePicker
                value={dueDate}
                mode="date"
                is24Hour={true}
                display="default"
                onChange={onDateChange}
              />
            )}
            
            <Text variant="bodyMedium" style={{marginBottom: 8}}>Importance</Text>
            <SegmentedButtons
              value={importance}
              onValueChange={setImportance}
              buttons={[
                { value: '1', label: 'Low' },
                { value: '2', label: 'Medium' },
                { value: '3', label: 'High' },
              ]}
              style={styles.input}
            />
            
            <TextInput
              label="Duration (minutes)"
              value={duration}
              onChangeText={setDuration}
              keyboardType="numeric"
              style={styles.input}
            />
            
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
          Save Task
        </Button>
      </View>
    </View>
  );
}
