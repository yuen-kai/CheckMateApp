import { MD3DarkTheme, MD3LightTheme } from 'react-native-paper';

// Define the light theme
export const lightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#6a99e6',
    secondary: '#5e92e4',
    background: '#f6f8fa',
    surface: '#ffffff',
    error: '#B00020',
  },
};

// Define the dark theme
export const darkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#81a9e3',
    secondary: '#7aa3ea',
    background: '#121212',
    surface: '#1e1e1e',
    error: '#CF6679',
  },
};

// Export the default theme (for backward compatibility)
export const theme = lightTheme;
