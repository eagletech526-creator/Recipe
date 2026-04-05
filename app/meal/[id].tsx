import { useColorScheme } from '../../hooks/useAppTheme';
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, Image, ActivityIndicator, TouchableOpacity, Platform, StatusBar } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Feather, FontAwesome } from '@expo/vector-icons';
import { useAuth } from '@clerk/clerk-expo';
import sql from '../../lib/db';

export default function MealDetails() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  
  const [meal, setMeal] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { userId } = useAuth();

  // Track if it's "favorited"
  const [liked, setLiked] = useState(false);

  const isDark = useColorScheme() === 'dark';
  const theme = {
    background: isDark ? "#121212" : "#FAF9F6",
    surface: isDark ? "#1C1C1E" : "#FFFFFF",
    text: isDark ? "#FFFFFF" : "#1C1C1E",
    secondaryText: isDark ? "#A1A1A6" : "#8E8E93",
    border: isDark ? "#2C2C2E" : "#EAEAEC",
    iconButtonBg: isDark ? "rgba(28, 28, 30, 0.9)" : "rgba(255, 255, 255, 0.9)",
    ingredientBg: isDark ? "#1C1C1E" : "#FFFFFF",
  };

  useEffect(() => {
    const fetchMealDetails = async () => {
      try {
        const response = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
        const data = await response.json();
        
        if (data.meals) {
          setMeal(data.meals[0]);
          
          // Check if it's liked in DB
          if (userId) {
            const dbLike = await sql`SELECT 1 FROM favorites WHERE user_id = ${userId} AND meal_id = ${id}`;
            if (dbLike.length > 0) {
              setLiked(true);
            }
          }
        } else {
          setError('Meal not found!');
        }
      } catch (e) {
        setError('Failed to load meal details.');
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchMealDetails();
    }
  }, [id, userId]);

  const toggleFavorite = async () => {
    if (!userId || !meal) return;
    
    const newLiked = !liked;
    setLiked(newLiked);
    
    try {
      if (newLiked) {
        await sql`
          INSERT INTO favorites (user_id, meal_id, meal_name, meal_image, meal_time, meal_rating)
          VALUES (${userId}, ${meal.idMeal}, ${meal.strMeal}, ${meal.strMealThumb}, '15-20 min', '4.8')
          ON CONFLICT (user_id, meal_id) DO NOTHING
        `;
      } else {
        await sql`DELETE FROM favorites WHERE user_id = ${userId} AND meal_id = ${meal.idMeal}`;
      }
    } catch (err) {
      console.error('Failed to toggle favorite in DB:', err);
      // Rollback UI state on failure
      setLiked(!newLiked);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.centerContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color="#FF6B00" />
      </SafeAreaView>
    );
  }

  if (error || !meal) {
    return (
      <SafeAreaView style={[styles.centerContainer, { backgroundColor: theme.background }]}>
        <Feather name="alert-circle" size={48} color="#FF3B30" style={{ marginBottom: 16 }} />
        <Text style={[styles.errorText, { color: theme.text }]}>{error || 'Something went wrong.'}</Text>
        <TouchableOpacity style={styles.goBackButton} onPress={() => router.back()}>
          <Text style={styles.goBackText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // Parse instructions into an array of filtered steps
  let instructions: string[] = [];
  if (meal.strInstructions) {
    instructions = meal.strInstructions.split('\n').filter((step: string) => step.trim().length > 1);
  }

  // Parse ingredients and measures (TheMealDB uses strIngredient1–20 / strMeasure1–20)
  const ingredients: { name: string; measure: string }[] = [];
  for (let i = 1; i <= 20; i++) {
    const name = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (name && name.trim().length > 0) {
      ingredients.push({ name: name.trim(), measure: (measure || '').trim() });
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Absolute Header for Nav */}
      <View style={styles.stickyHeader}>
        <TouchableOpacity style={[styles.iconCircularButton, { backgroundColor: theme.iconButtonBg }]} onPress={() => router.back()}>
          <Feather name="arrow-left" size={20} color={theme.text} />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.iconCircularButton, { backgroundColor: theme.iconButtonBg }]} onPress={toggleFavorite}>
          <FontAwesome name={liked ? "heart" : "heart-o"} size={20} color={liked ? "#FF3B30" : theme.text} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Full Bleed Image */}
        <Image source={{ uri: meal.strMealThumb }} style={styles.heroImage} />
        
        {/* Content Body */}
        <View style={[styles.content, { backgroundColor: theme.background }]}>
          <Text style={[styles.title, { color: theme.text }]}>{meal.strMeal}</Text>
          
          <View style={styles.tagsContainer}>
             <View style={styles.tag}>
               <Text style={styles.tagText}>{meal.strCategory}</Text>
             </View>
             <View style={styles.tag}>
               <Text style={styles.tagText}>{meal.strArea}</Text>
             </View>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          {/* Ingredients Section */}
          {ingredients.length > 0 && (
            <>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Ingredients</Text>
              <View style={styles.ingredientsGrid}>
                {ingredients.map((item, index) => (
                  <View
                    key={index}
                    style={[styles.ingredientCard, { backgroundColor: theme.ingredientBg, borderColor: theme.border }]}
                  >
                    <Text style={styles.ingredientDot}>•</Text>
                    <View style={styles.ingredientTexts}>
                      <Text style={[styles.ingredientName, { color: theme.text }]}>{item.name}</Text>
                      {item.measure.length > 0 && (
                        <Text style={[styles.ingredientMeasure, { color: theme.secondaryText }]}>{item.measure}</Text>
                      )}
                    </View>
                  </View>
                ))}
              </View>

              <View style={[styles.divider, { backgroundColor: theme.border, marginTop: 24 }]} />
            </>
          )}

          <Text style={[styles.sectionTitle, { color: theme.text }]}>Cooking Instructions</Text>

          <View style={styles.stepsContainer}>
            {instructions.length > 0 ? instructions.map((step: string, index: number) => (
              <View key={index} style={styles.stepRow}>
                <View style={[styles.stepBadge, { backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border }]}>
                  <Text style={[styles.stepBadgeText, { color: theme.text }]}>{index + 1}</Text>
                </View>
                <Text style={[styles.stepText, { color: theme.secondaryText }]}>{step.trim()}</Text>
              </View>
            )) : (
              <Text style={[styles.stepText, { color: theme.secondaryText }]}>No instructions provided.</Text>
            )}
          </View>

        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAF9F6',
  },
  errorText: {
    fontSize: 16,
    color: '#1C1C1E',
    fontWeight: '600',
    marginBottom: 16,
  },
  goBackButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#FF6B00',
    borderRadius: 16,
  },
  goBackText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  stickyHeader: {
    position: 'absolute',
    top: Platform.OS === 'android' ? StatusBar.currentHeight! + 16 : 56,
    left: 24,
    right: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  iconCircularButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  heroImage: {
    width: '100%',
    height: 350,
    resizeMode: 'cover',
  },
  content: {
    flex: 1,
    backgroundColor: '#FAF9F6',
    marginTop: -30,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1C1C1E',
    marginBottom: 16,
  },
  tagsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  tag: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#FDF3E1',
    borderRadius: 12,
  },
  tagText: {
    color: '#FF6B00',
    fontWeight: '600',
    fontSize: 14,
  },
  divider: {
    height: 1,
    backgroundColor: '#EAEAEC',
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1C1C1E',
    marginBottom: 16,
  },
  ingredientsGrid: {
    gap: 10,
  },
  ingredientCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#EAEAEC',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  ingredientDot: {
    fontSize: 20,
    color: '#FF6B00',
    marginRight: 12,
    lineHeight: 22,
  },
  ingredientTexts: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ingredientName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1C1C1E',
    flex: 1,
  },
  ingredientMeasure: {
    fontSize: 14,
    fontWeight: '500',
    color: '#8E8E93',
    marginLeft: 8,
  },
  stepsContainer: {
    gap: 20,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FF6B00',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    marginTop: 2,
  },
  stepBadgeText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
  stepText: {
    flex: 1,
    fontSize: 16,
    color: '#3B3227',
    lineHeight: 24,
  },
});
