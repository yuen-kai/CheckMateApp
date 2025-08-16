import { useState } from 'react';
import { StyleSheet, View, ScrollView, SafeAreaView, Platform, Alert } from 'react-native';
import { router } from 'expo-router';
import { 
  Text, 
  Appbar, 
  List, 
  Switch, 
  Divider, 
  Button, 
  Dialog, 
  Portal,
  TextInput,
  useTheme,
  IconButton,
  Card
} from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as StoreReview from 'expo-store-review';
import * as Linking from 'expo-linking';
import useAppStore from '../store/useAppStore';

export default function SettingsScreen() {
  const theme = useTheme();
  const { settings, updateSettings } = useAppStore();
  
  // Local state for category management
  const [isAddCategoryDialogVisible, setIsAddCategoryDialogVisible] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [isDeleteCategoryDialogVisible, setIsDeleteCategoryDialogVisible] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState('');
  const [isResetConfirmDialogVisible, setIsResetConfirmDialogVisible] = useState(false);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollContent: {
      paddingBottom: 24,
    },
    section: {
      marginBottom: 24,
    },
    sectionTitle: {
      marginLeft: 16,
      marginTop: 16,
      marginBottom: 8,
    },
    actionButton: {
      margin: 16,
    },
    categoriesHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingRight: 16,
    },
    card: {
      margin: 16,
    },
    appInfo: {
      padding: 16,
      alignItems: 'center',
    },
    appVersion: {
      marginTop: 8,
    },
  });

  const toggleDarkMode = () => {
    updateSettings({ darkMode: !settings.darkMode });
  };

  const toggleNotifications = () => {
    updateSettings({ notificationsEnabled: !settings.notificationsEnabled });
  };

  const toggleAutoSync = () => {
    updateSettings({ autoSync: !settings.autoSync });
  };

  const handleAddCategory = () => {
    if (newCategory.trim()) {
      updateSettings({
        categories: [...settings.categories, newCategory.trim()]
      });
      setNewCategory('');
      setIsAddCategoryDialogVisible(false);
    }
  };

  const handleDeleteCategory = () => {
    updateSettings({
      categories: settings.categories.filter(cat => cat !== categoryToDelete)
    });
    setIsDeleteCategoryDialogVisible(false);
  };

  const confirmResetApp = () => {
    setIsResetConfirmDialogVisible(true);
  };

  const resetApp = async () => {
    try {
      await AsyncStorage.clear();
      setIsResetConfirmDialogVisible(false);
      Alert.alert(
        'App Reset',
        'All data has been cleared. The app will now restart.',
        [{ text: 'OK', onPress: () => router.replace('/') }]
      );
    } catch (error) {
      console.error('Failed to reset app:', error);
      Alert.alert('Error', 'Failed to reset the app. Please try again.');
    }
  };

  const rateApp = async () => {
    if (await StoreReview.hasAction()) {
      await StoreReview.requestReview();
    } else {
      // Fallback for devices that don't support in-app reviews
      const url = Platform.OS === 'ios' 
        ? 'https://apps.apple.com/app/id{APP_ID}'
        : 'https://play.google.com/store/apps/details?id=com.yuenkai.CheckMate';
      
      Linking.openURL(url);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title="Settings" />
      </Appbar.Header>
      
      <ScrollView style={styles.scrollContent}>
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Appearance
          </Text>
          <List.Item
            title="Dark Mode"
            description="Enable dark mode for the app"
            left={props => <List.Icon {...props} icon="theme-light-dark" />}
            right={props => <Switch value={settings.darkMode} onValueChange={toggleDarkMode} />}
          />
        </View>
        
        <Divider />
        
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Notifications
          </Text>
          <List.Item
            title="Enable Notifications"
            description="Get reminders for tasks and events"
            left={props => <List.Icon {...props} icon="bell" />}
            right={props => <Switch value={settings.notificationsEnabled} onValueChange={toggleNotifications} />}
          />
        </View>
        
        <Divider />
        
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Calendar Sync
          </Text>
          <List.Item
            title="Auto Sync"
            description="Automatically sync with calendar events"
            left={props => <List.Icon {...props} icon="calendar-sync" />}
            right={props => <Switch value={settings.autoSync} onValueChange={toggleAutoSync} />}
          />
          <Button 
            mode="outlined" 
            onPress={() => router.push('/sync')}
            style={styles.actionButton}
          >
            Sync Calendar Events
          </Button>
        </View>
        
        <Divider />
        
        <View style={styles.section}>
          <View style={styles.categoriesHeader}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Categories
            </Text>
            <IconButton 
              icon="plus" 
              size={24} 
              onPress={() => setIsAddCategoryDialogVisible(true)} 
            />
          </View>
          
          {settings.categories.map((category, index) => (
            <List.Item
              key={index}
              title={category}
              left={props => <List.Icon {...props} icon="tag" />}
              right={props => (
                <IconButton 
                  icon="delete" 
                  onPress={() => {
                    setCategoryToDelete(category);
                    setIsDeleteCategoryDialogVisible(true);
                  }} 
                />
              )}
            />
          ))}
        </View>
        
        <Divider />
        
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Data Management
          </Text>
          <Button 
            mode="outlined" 
            icon="delete" 
            onPress={confirmResetApp}
            style={styles.actionButton}
          >
            Reset App Data
          </Button>
        </View>
        
        <Divider />
        
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Support
          </Text>
          <Button 
            mode="outlined" 
            icon="star" 
            onPress={rateApp}
            style={styles.actionButton}
          >
            Rate this App
          </Button>
        </View>
        
        <Card style={styles.card}>
          <Card.Content style={styles.appInfo}>
            <Text variant="titleMedium">CheckMate</Text>
            <Text style={styles.appVersion}>Version 2.3.0</Text>
          </Card.Content>
        </Card>
      </ScrollView>
      
      {/* Add Category Dialog */}
      <Portal>
        <Dialog visible={isAddCategoryDialogVisible} onDismiss={() => setIsAddCategoryDialogVisible(false)}>
          <Dialog.Title>Add Category</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Category Name"
              value={newCategory}
              onChangeText={setNewCategory}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setIsAddCategoryDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleAddCategory}>Add</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
      
      {/* Delete Category Dialog */}
      <Portal>
        <Dialog visible={isDeleteCategoryDialogVisible} onDismiss={() => setIsDeleteCategoryDialogVisible(false)}>
          <Dialog.Title>Delete Category</Dialog.Title>
          <Dialog.Content>
            <Text>Are you sure you want to delete "{categoryToDelete}"?</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setIsDeleteCategoryDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleDeleteCategory}>Delete</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
      
      {/* Reset Confirm Dialog */}
      <Portal>
        <Dialog visible={isResetConfirmDialogVisible} onDismiss={() => setIsResetConfirmDialogVisible(false)}>
          <Dialog.Title>Reset App Data</Dialog.Title>
          <Dialog.Content>
            <Text>
              This will delete all your tasks, events, and settings. This action cannot be undone.
              {'\n\n'}
              Are you sure you want to continue?
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setIsResetConfirmDialogVisible(false)}>Cancel</Button>
            <Button onPress={resetApp}>Reset</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </SafeAreaView>
  );
}
