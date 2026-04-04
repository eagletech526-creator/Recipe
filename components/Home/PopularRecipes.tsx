import { useColorScheme } from '../../hooks/useAppTheme';
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ImageBackground, TouchableOpacity, Animated, ActivityIndicator } from 'react-native';
import { Feather, FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '@clerk/clerk-expo';
import sql from '../../lib/db';

const fetchFourRandomMeals = async () => {
  const promises = [];
  for (let i = 0; i < 4; i++) {
    promises.push(fetch('https://www.themealdb.com/api/json/v1/1/random.php').then(res => res.json()));
  }
  const results = await Promise.all(promises);
  return results.map(res => {
    const meal = res.meals[0];
    return {
      id: meal.idMeal,
      title: meal.strMeal,
      time: Math.floor(Math.random() * (45 - 15 + 1) + 15) + ' mins', // randomized minutes
      rating: (Math.random() * (5.0 - 4.5) + 4.5).toFixed(1), // artificial 4.5+ rating
      image: meal.strMealThumb,
    };
  });
};

export default function PopularRecipes() {
  const router = useRouter();
  const { userId } = useAuth();
  const [recipes, setRecipes] = useState<any[]>([]);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const isDark = useColorScheme() === 'dark';
  const theme = {
    text: isDark ? "#FFFFFF" : "#1C1C1E",
    iconEmpty: isDark ? "#A1A1A6" : "#8E8E93",
    iconSurface: isDark ? "#2C2C2E" : "#FFFFFF",
    iconUnliked: isDark ? "#FFFFFF" : "#1C1C1E",
  };

  // Track liked status locally for immediate UI response
  const [liked, setLiked] = useState<Record<string, boolean>>({});

  const toggleLike = async (recipe: any) => {
    if (!userId) return;

    const isCurrentlyLiked = liked[recipe.id];
    setLiked(prev => ({ ...prev, [recipe.id]: !isCurrentlyLiked })); // Optimistic update

    try {
      if (isCurrentlyLiked) {
        await sql`DELETE FROM favorites WHERE user_id = ${userId} AND meal_id = ${recipe.id}`;
        console.log(`Unfavorited ${recipe.id} from DB`);
      } else {
        await sql`
          INSERT INTO favorites (user_id, meal_id, meal_name, meal_image, meal_time, meal_rating) 
          VALUES (${userId}, ${recipe.id}, ${recipe.title}, ${recipe.image}, ${recipe.time}, ${recipe.rating})
          ON CONFLICT (user_id, meal_id) DO NOTHING
        `;
        console.log(`Favorited ${recipe.id} to DB`);
      }
    } catch (e) {
      console.error('Failed DB favoriting transaction:', e);
      // Revert optimistic update gracefully on failure
      setLiked(prev => ({ ...prev, [recipe.id]: isCurrentlyLiked }));
    }
  };

  const loadMeals = async () => {
    try {
      // Crossfade logic:
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(async () => {
        const newMeals = await fetchFourRandomMeals();
        setRecipes(newMeals);
        
        // Ensure known likes show up appropriately if we just grabbed random ones:
        if (userId) {
           const dbLikes = await sql`SELECT meal_id FROM favorites WHERE user_id = ${userId}`;
           const matchLikes: Record<string, boolean> = {};
           dbLikes.forEach((row: any) => {
             matchLikes[row.meal_id] = true;
           });
           setLiked(matchLikes);
        }

        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }).start();
      });
    } catch (e) {
      console.error('Failed to load popular meals', e);
    }
  };

  useEffect(() => {
    // Initial fetch, bypassing fadeout for the first render
    fetchFourRandomMeals().then(meals => {
      setRecipes(meals);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
    });

    const interval = setInterval(loadMeals, 20000); // Trigger every 20s
    return () => clearInterval(interval);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Popular Recipes</Text>
        <TouchableOpacity style={styles.filterButton}>
          <Feather name="sliders" size={14} color={theme.iconEmpty} />
          <Text style={[styles.filterText, { color: theme.iconEmpty }]}>Filters</Text>
        </TouchableOpacity>
      </View>
      
      <Animated.View style={[styles.grid, { opacity: fadeAnim }]}>
        {recipes.length > 0 ? recipes.map((recipe) => (
          <TouchableOpacity 
            key={recipe.id} 
            style={styles.card}
            activeOpacity={0.9}
            onPress={() => router.push(`/meal/${recipe.id}`)}
          >
            <ImageBackground 
              source={{ uri: recipe.image }} 
              style={styles.imageBg}
              imageStyle={styles.imageStyle}
            >
              <View style={styles.overlay}>
                <View style={styles.topRow}>
                  {/* Heart icon triggers the async toggle function now with entire recipe object */}
                  <TouchableOpacity style={[styles.iconButton, { backgroundColor: theme.iconSurface }]} onPress={() => toggleLike(recipe)}>
                    <FontAwesome 
                      name={liked[recipe.id] ? "heart" : "heart-o"} 
                      size={14} 
                      color={liked[recipe.id] ? "#FF3B30" : theme.iconUnliked} 
                    />
                  </TouchableOpacity>
                </View>
                
                <View style={styles.textContainer}>
                  <Text style={styles.title} numberOfLines={1}>{recipe.title}</Text>
                  <View style={styles.metaRow}>
                    <Text style={styles.metaText}>{recipe.time}</Text>
                    <Text style={styles.metaDivider}> | </Text>
                    <FontAwesome name="star" size={12} color="#FFD700" />
                    <Text style={styles.metaText}> {recipe.rating}</Text>
                  </View>
                </View>
              </View>
            </ImageBackground>
          </TouchableOpacity>
        )) : (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#FF6B00" />
          </View>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    marginBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  filterText: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '500',
  },
  grid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 16,
    minHeight: 460, // approx height of 2 rows to prevent layout jumps during fetch
  },
  card: {
    width: '47%',
    height: 220,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#000',
    marginBottom: 16,
  },
  imageBg: {
    width: '100%',
    height: '100%',
  },
  imageStyle: {
    borderRadius: 20,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'space-between',
    padding: 12,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  iconButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    justifyContent: 'flex-end',
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  metaDivider: {
    color: '#FFFFFF',
    fontSize: 12,
    marginHorizontal: 2,
  },
  loadingContainer: {
    flex: 1,
    height: 460,
    alignItems: 'center',
    justifyContent: 'center',
  }
});
