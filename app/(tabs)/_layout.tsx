import { Tabs, Redirect } from 'expo-router';
import { useColorScheme } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '@clerk/clerk-expo';

export default function TabsLayout() {
  const { isSignedIn } = useAuth();
  
  if (!isSignedIn) {
    return <Redirect href="/" />;
  }

  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme !== 'light';
  
  const theme = {
    background: isDarkMode ? "#0d2818" : "#eafafa",
    activeTint: isDarkMode ? "#04B157" : "#1B4332",
    inactiveTint: isDarkMode ? "#808080" : "#A0A0A0",
    headerBg: isDarkMode ? "#1B4332" : "#ffffff",
    text: isDarkMode ? "#ffffff" : "#0d2818",
    border: isDarkMode ? "#2d6a4f" : "#cccccc",
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: theme.headerBg },
        headerTintColor: theme.text,
        tabBarStyle: { 
          backgroundColor: theme.headerBg,
          borderTopColor: theme.border,
        },
        tabBarActiveTintColor: theme.activeTint,
        tabBarInactiveTintColor: theme.inactiveTint,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="home" size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: 'Search',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="magnify" size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="account" size={24} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}