import { useColorScheme } from '../../hooks/useAppTheme';
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useUser } from '@clerk/clerk-expo';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function Header() {
  const { user } = useUser();
  const router = useRouter();
  const firstName = user?.firstName || 'Jessica';

  const isDark = useColorScheme() === 'dark';
  const theme = {
    text: isDark ? "#FFFFFF" : "#1C1C1E",
    badgeBorder: isDark ? "#121212" : "#FAF9F6",
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.greeting, { color: theme.text }]}>
        Welcome, {firstName} <Text style={styles.emoji}>👋</Text>
      </Text>
      
      <TouchableOpacity
        style={styles.notificationButton}
        onPress={() => router.push('/notifications')}
      >
        <MaterialCommunityIcons name="bell-outline" size={28} color={theme.text} />
        <View style={[styles.badge, { borderColor: theme.badgeBorder }]} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 20,
    marginBottom: 20,
  },
  greeting: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1C1C1E',
  },
  emoji: {
    fontSize: 24,
  },
  notificationButton: {
    position: 'relative',
    padding: 4,
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 6,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FF6B00',
    borderWidth: 1.5,
    borderColor: '#FAF9F6',
  },
});
