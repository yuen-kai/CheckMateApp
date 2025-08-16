import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface Task {
  id: string;
  name: string;
  dueDate: string;
  importance: number;
  duration: number;
  completed: boolean;
  timeEstimate: number;
  category: string;
}

export interface WorkTime {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  days: string[];
  category: string;
}

export interface AppState {
  tasks: Task[];
  workTimes: WorkTime[];
  settings: {
    darkMode: boolean;
    notificationsEnabled: boolean;
    autoSync: boolean;
    categories: string[];
  };
  
  // Task actions
  addTask: (task: Task) => void;
  updateTask: (task: Task) => void;
  deleteTask: (id: string) => void;
  completeTask: (id: string) => void;
  
  // WorkTime actions
  addWorkTime: (workTime: WorkTime) => void;
  updateWorkTime: (workTime: WorkTime) => void;
  deleteWorkTime: (id: string) => void;
  
  // Settings actions
  updateSettings: (settings: Partial<AppState['settings']>) => void;
}

const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      tasks: [],
      workTimes: [],
      settings: {
        darkMode: false,
        notificationsEnabled: true,
        autoSync: false,
        categories: ['Work', 'Personal', 'School', 'Health', 'Other'],
      },
      
      // Task actions
      addTask: (task) => 
        set((state) => ({ tasks: [...state.tasks, task] })),
      
      updateTask: (updatedTask) => 
        set((state) => ({
          tasks: state.tasks.map((task) => 
            task.id === updatedTask.id ? updatedTask : task
          ),
        })),
      
      deleteTask: (id) => 
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
        })),
      
      completeTask: (id) => 
        set((state) => ({
          tasks: state.tasks.map((task) => 
            task.id === id ? { ...task, completed: true } : task
          ),
        })),
      
      // WorkTime actions
      addWorkTime: (workTime) => 
        set((state) => ({ workTimes: [...state.workTimes, workTime] })),
      
      updateWorkTime: (updatedWorkTime) => 
        set((state) => ({
          workTimes: state.workTimes.map((workTime) => 
            workTime.id === updatedWorkTime.id ? updatedWorkTime : workTime
          ),
        })),
      
      deleteWorkTime: (id) => 
        set((state) => ({
          workTimes: state.workTimes.filter((workTime) => workTime.id !== id),
        })),
      
      // Settings actions
      updateSettings: (newSettings) => 
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        })),
    }),
    {
      name: 'checkmate-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export { useAppStore };
export default useAppStore;
