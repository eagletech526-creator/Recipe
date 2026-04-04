import { useColorScheme } from '../../hooks/useAppTheme';
import React, { useState, useCallback } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, Image, SafeAreaView, Platform, StatusBar, KeyboardAvoidingView, Alert, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '@clerk/clerk-expo';
import sql from '../../lib/db';
import { useFocusEffect } from '@react-navigation/native';

const CATEGORIES = [
  { id: '1', title: 'Easy Dinners', emoji: '🍝' },
  { id: '2', title: 'Healthy', emoji: '🥗' },
  { id: '3', title: 'Find Diets', emoji: '🥑' },
  { id: '4', title: '30-Min Meals', emoji: '⏱️' },
  { id: '5', title: 'Desserts', emoji: '🍰' },
];

interface UserRecipe {
  id: number;
  title: string;
  category: string | null;
  image_uri: string | null;
  steps: string;
  created_at: string;
}

export default function AddScreen() {
  const { userId } = useAuth();
  
  const [recipeName, setRecipeName] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [steps, setSteps] = useState('');
  const [loading, setLoading] = useState(false);

  const [myRecipes, setMyRecipes] = useState<UserRecipe[]>([]);
  const [recipesLoading, setRecipesLoading] = useState(true);

  const isDark = useColorScheme() === 'dark';
  const theme = {
    background: isDark ? "#121212" : "#FAF9F6",
    surface: isDark ? "#1C1C1E" : "#FFFFFF",
    text: isDark ? "#FFFFFF" : "#1C1C1E",
    secondaryText: isDark ? "#A1A1A6" : "#8E8E93",
    border: isDark ? "#2C2C2E" : "#EAEAEC",
    danger: '#FF3B30',
  };

  const fetchMyRecipes = async () => {
    if (!userId) return;
    setRecipesLoading(true);
    try {
      const data = await sql`
        SELECT * FROM user_recipes WHERE user_id = ${userId} ORDER BY created_at DESC
      `;
      setMyRecipes(data as UserRecipe[]);
    } catch (e) {
      console.error('Failed to fetch user recipes:', e);
    } finally {
      setRecipesLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchMyRecipes();
    }, [userId])
  );

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handlePublish = async () => {
    if (!recipeName.trim()) {
      Alert.alert('Missing Field', 'Please provide a name for your recipe.');
      return;
    }
    if (!steps.trim()) {
      Alert.alert('Missing Field', 'Please provide cooking steps.');
      return;
    }
    
    setLoading(true);
    try {
      if (userId) {
         await sql`
           INSERT INTO user_recipes (user_id, title, category, image_uri, steps)
           VALUES (${userId}, ${recipeName.trim()}, ${selectedCategory}, ${image}, ${steps.trim()})
         `;
      }
      
      setRecipeName('');
      setSelectedCategory(null);
      setImage(null);
      setSteps('');
      
      Alert.alert('Success!', 'Your recipe has been published to your recipe box.');
      await fetchMyRecipes();
    } catch (e) {
      console.error('Failed to publish recipe to DB:', e);
      Alert.alert('Error', 'Unable to reach the database right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRecipe = (recipe: UserRecipe) => {
    Alert.alert(
      'Delete Recipe',
      `Are you sure you want to delete "${recipe.title}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await sql`
                DELETE FROM user_recipes WHERE id = ${recipe.id} AND user_id = ${userId}
              `;
              setMyRecipes(prev => prev.filter(r => r.id !== recipe.id));
            } catch (e) {
              console.error('Failed to delete recipe:', e);
              Alert.alert('Error', 'Could not delete recipe. Please try again.');
            }
          },
        },
      ]
    );
  };

  const getCategoryLabel = (id: string | null) => {
    const cat = CATEGORIES.find(c => c.id === id);
    return cat ? `${cat.emoji} ${cat.title}` : null;
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={[styles.headerTitle, { color: theme.text }]}>Add New Recipe</Text>
            <Text style={[styles.headerSubtitle, { color: theme.secondaryText }]}>Share your culinary masterpiece.</Text>
          </View>

          {/* Recipe Name */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.text }]}>Recipe Name</Text>
            <TextInput 
              style={[styles.textInput, { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border }]}
              placeholder="e.g. Grandma's Apple Pie"
              placeholderTextColor={theme.secondaryText}
              value={recipeName}
              onChangeText={setRecipeName}
            />
          </View>

          {/* Categories */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.text }]}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
              <View style={styles.categoryContainer}>
                {CATEGORIES.map((cat) => {
                  const isSelected = selectedCategory === cat.id;
                  return (
                    <TouchableOpacity 
                      key={cat.id} 
                      style={[styles.pill, { backgroundColor: theme.surface, borderColor: theme.border }, isSelected && styles.pillSelected]}
                      onPress={() => setSelectedCategory(cat.id)}
                    >
                      <Text style={styles.pillEmoji}>{cat.emoji}</Text>
                      <Text style={[styles.pillText, { color: theme.text }, isSelected && styles.pillTextSelected]}>
                        {cat.title}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>
          </View>

          {/* Image Uploader */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.text }]}>Food Image</Text>
            <TouchableOpacity style={[styles.imageUploader, { backgroundColor: theme.surface, borderColor: theme.border }]} onPress={pickImage}>
              {image ? (
                <Image source={{ uri: image }} style={styles.selectedImage} />
              ) : (
                <View style={styles.uploadPlaceholder}>
                  <Feather name="camera" size={32} color={theme.secondaryText} />
                  <Text style={[styles.uploadText, { color: theme.secondaryText }]}>Tap to upload a photo</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Cooking Steps */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.text }]}>Cooking Steps</Text>
            <TextInput 
              style={[styles.textInput, styles.textArea, { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border }]}
              placeholder={"1. Preheat the oven to 350°F...\n2. Mix the ingredients..."}
              placeholderTextColor={theme.secondaryText}
              value={steps}
              onChangeText={setSteps}
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* Submit Button */}
          <TouchableOpacity 
             style={[styles.submitButton, loading && { opacity: 0.7 }]} 
             onPress={handlePublish}
             disabled={loading}
             activeOpacity={0.8}
          >
            {loading ? (
               <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
               <Text style={styles.submitButtonText}>Publish Recipe</Text>
            )}
          </TouchableOpacity>

          {/* Divider */}
          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          {/* My Recipes Section */}
          <Text style={[styles.sectionTitle, { color: theme.text }]}>My Recipes</Text>

          {recipesLoading ? (
            <ActivityIndicator size="large" color="#FF6B00" style={{ marginTop: 20 }} />
          ) : myRecipes.length === 0 ? (
            <View style={styles.emptyRecipes}>
              <MaterialCommunityIcons name="chef-hat" size={40} color={theme.border} />
              <Text style={[styles.emptyText, { color: theme.secondaryText }]}>No recipes published yet.</Text>
            </View>
          ) : (
            <View style={styles.myRecipesList}>
              {myRecipes.map((recipe) => (
                <View key={recipe.id} style={[styles.recipeCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                  {recipe.image_uri ? (
                    <Image source={{ uri: recipe.image_uri }} style={styles.recipeThumb} />
                  ) : (
                    <View style={[styles.recipeThumbPlaceholder, { backgroundColor: theme.border }]}>
                      <MaterialCommunityIcons name="food" size={24} color={theme.secondaryText} />
                    </View>
                  )}
                  <View style={styles.recipeCardContent}>
                    <Text style={[styles.recipeCardTitle, { color: theme.text }]} numberOfLines={1}>{recipe.title}</Text>
                    {getCategoryLabel(recipe.category) && (
                      <Text style={[styles.recipeCardCategory, { color: theme.secondaryText }]}>{getCategoryLabel(recipe.category)}</Text>
                    )}
                  </View>
                  <TouchableOpacity
                    style={[styles.deleteButton, { backgroundColor: isDark ? '#2C1010' : '#FFF0F0' }]}
                    onPress={() => handleDeleteRecipe(recipe)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Feather name="trash-2" size={18} color={theme.danger} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F6',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 32,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1C1C1E',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#8E8E93',
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 12,
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1C1C1E',
    borderWidth: 1,
    borderColor: '#EAEAEC',
  },
  textArea: {
    height: 120,
    paddingTop: 16,
  },
  categoryScroll: {
    overflow: 'visible',
  },
  categoryContainer: {
    flexDirection: 'row',
    gap: 12,
    paddingRight: 20,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#EAEAEC',
  },
  pillSelected: {
    backgroundColor: '#FF6B00',
    borderColor: '#FF6B00',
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
  pillTextSelected: {
    color: '#FFFFFF',
  },
  imageUploader: {
    height: 180,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EAEAEC',
    borderStyle: 'dashed',
    overflow: 'hidden',
  },
  uploadPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadText: {
    marginTop: 12,
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '500',
  },
  selectedImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  submitButton: {
    backgroundColor: '#FF6B00',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  divider: {
    height: 1,
    backgroundColor: '#EAEAEC',
    marginVertical: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1C1C1E',
    marginBottom: 16,
  },
  myRecipesList: {
    gap: 12,
  },
  recipeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  recipeThumb: {
    width: 60,
    height: 60,
    borderRadius: 12,
  },
  recipeThumbPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recipeCardContent: {
    flex: 1,
    marginLeft: 14,
  },
  recipeCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  recipeCardCategory: {
    fontSize: 13,
    fontWeight: '500',
  },
  deleteButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  emptyRecipes: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    fontWeight: '500',
  },
});
