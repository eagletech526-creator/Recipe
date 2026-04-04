import { useColorScheme } from '../../hooks/useAppTheme';
import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';

// Refined categories to better match TheMealDB keyword searches
const CATEGORIES = [
  { id: '1', title: 'Chicken', emoji: '🍗' },
  { id: '2', title: 'Beef', emoji: '🥩' },
  { id: '3', title: 'Vegetarian', emoji: '🥗' },
  { id: '4', title: 'Seafood', emoji: '🍤' },
  { id: '5', title: 'Dessert', emoji: '🍰' },
];

export default function QuickSuggestions() {
  const router = useRouter();

  const isDark = useColorScheme() === 'dark';
  const theme = {
    text: isDark ? "#FFFFFF" : "#1C1C1E",
    surface: isDark ? "#1C1C1E" : "#FFFFFF",
    border: isDark ? "#2C2C2E" : "#F2F2F7",
  };

  const handleCategoryPress = (title: string) => {
    router.push({ pathname: '/search', params: { q: title } });
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.headerTitle, { color: theme.text }]}>Quick Suggestions</Text>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        style={styles.scrollView}
      >
        <View style={styles.grid}>
          {CATEGORIES.slice(0, Math.ceil(CATEGORIES.length / 2)).map((cat) => (
            <TouchableOpacity key={cat.id} style={[styles.pill, { backgroundColor: theme.surface, borderColor: theme.border }]} onPress={() => handleCategoryPress(cat.title)}>
              <Text style={styles.pillEmoji}>{cat.emoji}</Text>
              <Text style={[styles.pillText, { color: theme.text }]}>{cat.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.gridRowTwo}>
          {CATEGORIES.slice(Math.ceil(CATEGORIES.length / 2)).map((cat) => (
            <TouchableOpacity key={cat.id} style={[styles.pill, { backgroundColor: theme.surface, borderColor: theme.border }]} onPress={() => handleCategoryPress(cat.title)}>
              <Text style={styles.pillEmoji}>{cat.emoji}</Text>
              <Text style={[styles.pillText, { color: theme.text }]}>{cat.title}</Text>
            </TouchableOpacity>
          ))}
          {/* Sparkles button → AI Chat */}
          <TouchableOpacity
            style={[styles.pill, styles.pillIconOnly, { backgroundColor: '#FF6B00', borderColor: '#FF6B00' }]}
            onPress={() => router.push('/chat')}
          >
            <Text style={styles.pillEmoji}>✨</Text>
            <Text style={[styles.pillText, { color: '#FFFFFF' }]}>Ask AI</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 30,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1C1C1E',
    marginLeft: 24,
    marginBottom: 16,
  },
  scrollView: {
    paddingLeft: 24,
  },
  scrollContent: {
    flexDirection: 'column',
    paddingRight: 40,
    gap: 12, // vertical gap between rows
  },
  grid: {
    flexDirection: 'row',
    gap: 12,
  },
  gridRowTwo: {
    flexDirection: 'row',
    gap: 12,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F2F2F7',
  },
  pillIconOnly: {
    paddingHorizontal: 12,
  },
  pillEmoji: {
    fontSize: 16,
    marginRight: 8,
  },
  pillText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1C1C1E',
  },
});
