import { useColorScheme } from '../../hooks/useAppTheme';
import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, Image, TouchableOpacity, Platform, StatusBar, ActivityIndicator } from 'react-native';
import { FontAwesome, Feather } from '@expo/vector-icons';
import { useAuth } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import sql from './../../lib/db';
import { useFocusEffect } from '@react-navigation/native';

export default function FavoritesScreen() {
  const { userId } = useAuth();
  const router = useRouter();

  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const isDark = useColorScheme() === 'dark';
  const theme = {
    background: isDark ? "#121212" : "#FAF9F6",
    surface: isDark ? "#1C1C1E" : "#FFFFFF",
    text: isDark ? "#FFFFFF" : "#1C1C1E",
    secondaryText: isDark ? "#A1A1A6" : "#8E8E93",
    iconEmpty: isDark ? "#2C2C2E" : "#EAEAEC",
    badgeBg: isDark ? "#2A1A08" : "#FDF3E1",
    badgeText: isDark ? "#FFD700" : "#3B3227",
  };

  // useFocusEffect automatically re-fetches the database content every time the user taps back to this tab
  useFocusEffect(
    useCallback(() => {
      const fetchFavorites = async () => {
        if (!userId) return;
        setLoading(true);
        try {
          // Pulls sorted from NeonDB directly
          const dbData = await sql`SELECT * FROM favorites WHERE user_id = ${userId} ORDER BY created_at DESC`;
          setFavorites(dbData);
        } catch (e) {
          console.error('Favorites query failed', e);
        } finally {
          setLoading(false);
        }
      };
      fetchFavorites();
    }, [userId])
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Your favorites</Text>
      </View>

      {loading ? (
        <View style={styles.emptyContainer}>
           <ActivityIndicator size="large" color="#FF6B00" />
        </View>
      ) : favorites.length === 0 ? (
        <View style={styles.emptyContainer}>
           <Feather name="heart" size={64} color={theme.iconEmpty} style={{ marginBottom: 16 }} />
           <Text style={[styles.emptyText, { color: theme.text }]}>You haven't favorited any meals yet.</Text>
           <Text style={[styles.emptySubtext, { color: theme.secondaryText }]}>Check out Popular Recipes to find something delicious!</Text>
        </View>
      ) : (
        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {favorites.map((recipe) => (
            <TouchableOpacity 
              key={recipe.meal_id} 
              style={[styles.card, { backgroundColor: theme.surface }]}
              onPress={() => router.push(`/meal/${recipe.meal_id}`)}
              activeOpacity={0.8}
            >
              <Image source={{ uri: recipe.meal_image }} style={styles.thumbnail} />
              
              <View style={styles.cardContent}>
                <View style={styles.topRow}>
                  <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>{recipe.meal_name}</Text>
                  <View style={styles.favoriteBadge}>
                    <FontAwesome name="heart" size={16} color="#FF3B30" />
                  </View>
                </View>

                <View style={styles.bottomRow}>
                  <View style={styles.metaRow}>
                    <Feather name="clock" size={14} color={theme.secondaryText} />
                    <Text style={[styles.metaText, { color: theme.secondaryText }]}>{recipe.meal_time}</Text>
                  </View>
                  
                  <View style={[styles.badge, { backgroundColor: theme.badgeBg }]}>
                    <FontAwesome name="star" size={12} color="#FFD700" />
                    <Text style={[styles.badgeText, { color: theme.badgeText }]}>{recipe.meal_rating}</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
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
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1C1C1E',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    gap: 16, 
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
  favoriteBadge: {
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
    backgroundColor: '#FDF3E1', 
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    marginTop: -50,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1C1C1E',
    textAlign: 'center',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    marginTop: 8,
  }
});