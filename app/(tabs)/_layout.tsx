import { useColorScheme } from '../../hooks/useAppTheme';
import { Tabs, useRouter } from 'expo-router';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { useAuth } from '@clerk/clerk-expo';
import React, { useEffect } from 'react';
import { initDb } from '../../lib/db';

export default function TabsLayout() {
  const { isLoaded, isSignedIn } = useAuth();
  const router = useRouter();
  
  useEffect(() => {
    initDb();
  }, []);

  if (!isLoaded) {
    return null;
  }

  // Auth protection is now centralized in the root _layout.tsx
  // This avoids conflicting redirects during login/logout transitions

  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const theme = {
    background: isDark ? "#121212" : "#FAF9F6",
    activeTint: "#FF6B00",
    inactiveTint: isDark ? "#636366" : "#8E8E93",
    headerBg: isDark ? "#121212" : "#FAF9F6",
    text: isDark ? "#FFFFFF" : "#1C1C1E",
    border: isDark ? "#2C2C2E" : "#E5E5EA",
  };

  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: { 
            backgroundColor: theme.headerBg,
            borderTopColor: theme.border,
            elevation: 0,
            shadowOpacity: 0,
            height: 60,
            paddingBottom: 10,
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
              <MaterialCommunityIcons name="home" size={28} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="favorites"
          options={{
            title: 'Favorites',
            tabBarIcon: ({ color }) => (
              <MaterialCommunityIcons name="message-text" size={24} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="add"
          options={{
            title: 'Add',
            tabBarIcon: ({ color }) => (
              <MaterialCommunityIcons name="check-circle-outline" size={26} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ color }) => (
              <MaterialCommunityIcons name="account" size={28} color={color} />
            ),
          }}
        />
      </Tabs>

      {/* Global AI Chat Floating Action Button */}
      {isSignedIn && (
        <TouchableOpacity 
          style={styles.chatFab} 
          activeOpacity={0.8}
          onPress={() => router.push('/chat')}
        >
          <View style={styles.fabInner}>
            <Feather name="message-circle" size={28} color="#FFFFFF" />
          </View>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  chatFab: {
    position: 'absolute',
    bottom: 85,
    right: 24,
    zIndex: 999,
    shadowColor: '#FF6B00',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 16, 
    elevation: 15,
  },
  fabInner: {
    backgroundColor: '#FF6B00',
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    width: 64,
    height: 64,
    borderTopWidth: 2,
    borderTopColor: '#FF9B5E',
    borderBottomWidth: 5,
    borderBottomColor: '#CC5600',
    borderLeftWidth: 1,
    borderLeftColor: '#E66100',
    borderRightWidth: 1,
    borderRightColor: '#E66100',
  },
});