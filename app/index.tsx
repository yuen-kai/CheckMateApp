import { useEffect, useState } from 'react';
import { StyleSheet, View, ScrollView, Platform, useColorScheme, SafeAreaView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { 
  Text, 
  FAB, 
  Divider, 
  Portal, 
  Dialog, 
  Button,
  List,
  Checkbox,
  ProgressBar,
  Appbar,
  useTheme
} from 'react-native-paper';
import DraggableFlatList from 'react-native-draggable-flatlist';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import useAppStore from '../store/useAppStore';
import { Task, WorkTime } from '../store/useAppStore';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export default function HomeScreen() {
  const theme = useTheme();
  const colorScheme = useColorScheme();
  const params = useLocalSearchParams();
  const editName = params.editName as string || '';
  
  // Zustand store hooks
  const { 
    tasks, 
    workTimes, 
    settings,
    addTask,
    updateTask,
    deleteTask,
    completeTask,
    updateSettings
  } = useAppStore();
  
  // Local state
  const [isDialogVisible, setIsDialogVisible] = useState(false);
  const [isFABOpen, setIsFABOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  
  // Register for push notifications
  useEffect(() => {
    registerForPushNotificationsAsync().then();
  }, []);
  
  // Calculate task completion rate for progress bar
  const completedTasks = tasks.filter(task => task.completed).length;
  const totalTasks = tasks.length;
  const completionRate = totalTasks > 0 ? completedTasks / totalTasks : 0;
  
  const handleTaskPress = (task: Task) => {
    setSelectedTask(task);
    setIsDialogVisible(true);
  };
  
  const handleCompleteTask = (taskId: string) => {
    completeTask(taskId);
    setIsDialogVisible(false);
  };
  
  const handleEditTask = (task: Task) => {
    router.push({ pathname: '/task', params: { taskId: task.id } });
    setIsDialogVisible(false);
  };
  
  const handleDeleteTask = (taskId: string) => {
    deleteTask(taskId);
    setIsDialogVisible(false);
  };
  
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    content: {
      flex: 1,
      padding: 16,
    },
    progressSection: {
      marginVertical: 16,
    },
    progressText: {
      marginBottom: 8,
    },
    tasksHeader: {
      marginTop: 16,
      marginBottom: 8,
    },
    emptyStateContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    emptyStateText: {
      textAlign: 'center',
      marginBottom: 16,
    },
    fab: {
      position: 'absolute',
      margin: 16,
      right: 0,
      bottom: 0,
    },
  });
  
  return (
    <SafeAreaView style={styles.container}>
      <Appbar.Header>
        <Appbar.Content title="CheckMate" />
        <Appbar.Action icon="calendar-sync" onPress={() => router.push('/sync')} />
        <Appbar.Action icon="cog" onPress={() => router.push('/settings')} />
      </Appbar.Header>
      
      <View style={styles.content}>
        <View style={styles.progressSection}>
          <Text style={styles.progressText}>
            Task Progress: {completedTasks} of {totalTasks} complete
          </Text>
          <ProgressBar progress={completionRate} color={theme.colors.primary} />
        </View>
        
        <Divider />
        
        <Text variant="titleLarge" style={styles.tasksHeader}>Your Tasks</Text>
        
        {tasks.length > 0 ? (
          <ScrollView>
            {tasks
              .filter(task => !task.completed)
              .map(task => (
                <List.Item
                  key={task.id}
                  title={task.name}
                  description={`Due: ${new Date(task.dueDate).toLocaleDateString()} • ${task.duration} min`}
                  left={props => (
                    <Checkbox
                      status={task.completed ? 'checked' : 'unchecked'}
                      onPress={() => handleCompleteTask(task.id)}
                    />
                  )}
                  onPress={() => handleTaskPress(task)}
                />
              ))}
          </ScrollView>
        ) : (
          <View style={styles.emptyStateContainer}>
            <Text style={styles.emptyStateText}>
              You don't have any tasks yet. Tap the + button to add a new task.
            </Text>
            <Button 
              mode="contained" 
              onPress={() => router.push('/task')}
            >
              Add Your First Task
            </Button>
          </View>
        )}
      </View>
      
      <Portal>
        <Dialog visible={isDialogVisible} onDismiss={() => setIsDialogVisible(false)}>
          {selectedTask && (
            <>
              <Dialog.Title>{selectedTask.name}</Dialog.Title>
              <Dialog.Content>
                <Text>Due Date: {new Date(selectedTask.dueDate).toLocaleDateString()}</Text>
                <Text>Duration: {selectedTask.duration} minutes</Text>
                <Text>Category: {selectedTask.category}</Text>
              </Dialog.Content>
              <Dialog.Actions>
                <Button onPress={() => setIsDialogVisible(false)}>Cancel</Button>
                <Button onPress={() => handleCompleteTask(selectedTask.id)}>Complete</Button>
                <Button onPress={() => handleEditTask(selectedTask)}>Edit</Button>
                <Button onPress={() => handleDeleteTask(selectedTask.id)}>Delete</Button>
              </Dialog.Actions>
            </>
          )}
        </Dialog>
      </Portal>
      
      <FAB.Group
        open={isFABOpen}
        visible
        icon={isFABOpen ? 'close' : 'plus'}
        actions={[
          {
            icon: 'calendar',
            label: 'Add Event',
            onPress: () => router.push('/event'),
          },
          {
            icon: 'checkbox-marked',
            label: 'Add Task',
            onPress: () => router.push('/task'),
          },
        ]}
        onStateChange={({ open }) => setIsFABOpen(open)}
        style={styles.fab}
      />
    </SafeAreaView>
  );
}

async function registerForPushNotificationsAsync() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#6a99e6',
    });
  }

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      console.log('Failed to get push token for notification!');
      return;
    }
  } else {
    console.log('Must use physical device for notifications');
  }
}
