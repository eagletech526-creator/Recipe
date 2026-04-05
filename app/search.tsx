import { Feather, FontAwesome } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Platform, SafeAreaView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '@clerk/clerk-expo';
import sql from '../lib/db';
import { useColorScheme } from '../hooks/useAppTheme';

// Custom hook to debounce fast typing
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}

export default function SearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [query, setQuery] = useState(typeof params.q === 'string' ? params.q : '');
  const debouncedQuery = useDebounce(query, 500);
  
  const [meals, setMeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [likedMealIds, setLikedMealIds] = useState<Set<string>>(new Set());
  const { userId } = useAuth();

  const isDark = useColorScheme() === 'dark';
  const theme = {
    background: isDark ? "#121212" : "#FAF9F6",
    surface: isDark ? "#1C1C1E" : "#FFFFFF",
    text: isDark ? "#FFFFFF" : "#1C1C1E",
    secondaryText: isDark ? "#A1A1A6" : "#8E8E93",
    border: isDark ? "#2C2C2E" : "#EAEAEC",
    badgeText: isDark ? "#FFD700" : "#FF6B00",
    badgeBg: isDark ? "#2A1A08" : "#FDF3E1",
  };

  // Fetch liked meals when userId is available
  useEffect(() => {
    const fetchLikes = async () => {
      if (!userId) return;
      try {
        const dbLikes = await sql`SELECT meal_id FROM favorites WHERE user_id = ${userId}`;
        setLikedMealIds(new Set(dbLikes.map((l: any) => l.meal_id)));
      } catch (err) {
        console.error('Failed to fetch favorites:', err);
      }
    };
    fetchLikes();
  }, [userId]);

  // Effect runs every time the debounced query changes
  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setMeals([]);
      return;
    }

    const searchMeals = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(debouncedQuery)}`);
        const data = await response.json();
        
        if (data.meals) {
          setMeals(data.meals);
        } else {
          setMeals([]); // API returned null
        }
      } catch (err) {
        setError('Failed to fetch meals. Please check your connection.');
      } finally {
        setLoading(false);
      }
    };

    searchMeals();
  }, [debouncedQuery]);

  const toggleFavorite = async (item: any) => {
    if (!userId) return;
    
    const isLiked = likedMealIds.has(item.idMeal);
    
    try {
      if (isLiked) {
        await sql`DELETE FROM favorites WHERE user_id = ${userId} AND meal_id = ${item.idMeal}`;
        setLikedMealIds(prev => {
          const next = new Set(prev);
          next.delete(item.idMeal);
          return next;
        });
      } else {
        await sql`
          INSERT INTO favorites (user_id, meal_id, meal_name, meal_image, meal_time, meal_rating)
          VALUES (${userId}, ${item.idMeal}, ${item.strMeal}, ${item.strMealThumb}, '15-20 min', '4.8')
        `;
        setLikedMealIds(prev => new Set(prev).add(item.idMeal));
      }
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
    }
  };

  const renderMealItem = ({ item }: { item: any }) => {
    const isLiked = likedMealIds.has(item.idMeal);
    
    return (
      <TouchableOpacity 
        style={[styles.card, { backgroundColor: theme.surface }]}
        onPress={() => router.push(`/meal/${item.idMeal}`)}
      >
        <Image source={{ uri: item.strMealThumb }} style={styles.thumbnail} />
        
        <View style={styles.cardContent}>
          <View style={styles.topRow}>
            <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>{item.strMeal}</Text>
            <TouchableOpacity style={styles.favoriteButton} onPress={() => toggleFavorite(item)}>
              <FontAwesome 
                name={isLiked ? "heart" : "heart-o"} 
                size={20} 
                color={isLiked ? "#FF3B30" : theme.secondaryText} 
              />
            </TouchableOpacity>
          </View>

          <View style={styles.bottomRow}>
            <View style={styles.metaRow}>
              <Feather name="tag" size={14} color={theme.secondaryText} />
              <Text style={[styles.metaText, { color: theme.secondaryText }]}>{item.strCategory}</Text>
            </View>
            
            <View style={[styles.badge, { backgroundColor: theme.badgeBg }]}>
              <Feather name="map-pin" size={12} color="#FF6B00" />
              <Text style={[styles.badgeText, { color: theme.badgeText }]}>{item.strArea}</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header / Search Bar */}
      <View style={[styles.header, { backgroundColor: theme.background }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Feather name="arrow-left" size={24} color={theme.text} />
        </TouchableOpacity>
        
        <View style={[styles.searchContainer, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Feather name="search" size={20} color={theme.secondaryText} style={styles.searchIcon} />
          <TextInput 
            style={[styles.input, { color: theme.text }]}
            placeholder="Search for any meal..."
            placeholderTextColor={theme.secondaryText}
            value={query}
            onChangeText={setQuery}
            autoFocus
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')} style={styles.clearButton}>
              <Feather name="x" size={16} color={theme.secondaryText} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Main Content Area */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#FF6B00" />
          <Text style={[styles.statusText, { marginTop: 16 }]}>Searching for recipes...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerContainer}>
          <Feather name="alert-circle" size={48} color="#FF3B30" style={{ marginBottom: 16 }} />
          <Text style={[styles.statusText, { color: '#FF3B30' }]}>{error}</Text>
        </View>
      ) : meals.length > 0 ? (
        <FlatList 
          data={meals}
          keyExtractor={(item) => item.idMeal}
          renderItem={renderMealItem}
          contentContainerStyle={styles.listContent}
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        />
      ) : debouncedQuery.trim().length > 0 ? (
        <View style={styles.centerContainer}>
          <Feather name="search" size={48} color="#EAEAEC" style={{ marginBottom: 16 }} />
          <Text style={styles.statusText}>No recipes found for "{debouncedQuery}"</Text>
        </View>
      ) : (
        <View style={styles.centerContainer}>
          <Feather name="coffee" size={48} color="#EAEAEC" style={{ marginBottom: 16 }} />
          <Text style={styles.statusText}>Start typing to discover meals!</Text>
        </View>
      )}

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F6',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 16,
    backgroundColor: '#FAF9F6',
    zIndex: 10,
  },
  backButton: {
    marginRight: 16,
    padding: 4,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#EAEAEC',
  },
  searchIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1C1C1E',
    fontWeight: '500',
    height: '100%',
    minHeight: 24, // Fix for text input cutting off occasionally on some platforms
  },
  clearButton: {
    padding: 4,
    marginLeft: 8,
  },
  listContent: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 40,
    gap: 16, // Spacing between cards
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  thumbnail: {
    width: 90,
    height: 90,
    borderRadius: 16,
  },
  cardContent: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    color: '#1C1C1E',
    marginRight: 12,
  },
  favoriteButton: {
    padding: 4,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '500',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDF3E1', // matches theme cream/orange
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#3B3227',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  statusText: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    fontWeight: '500',
  }
});
