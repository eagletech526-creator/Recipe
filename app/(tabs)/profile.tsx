import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Image, ScrollView, ImageBackground, Platform, StatusBar, ActivityIndicator } from 'react-native';
import { useAuth, useUser } from '@clerk/clerk-expo';
import { Feather, FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import sql from '../../lib/db';
import { useColorScheme, useThemePref, setGlobalTheme, AppTheme } from '../../hooks/useAppTheme';

export default function ProfileScreen() {
  const router = useRouter();
  const { signOut, userId } = useAuth();
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState<'added' | 'liked'>('added');
  
  // Dynamic DB States
  const [addedMeals, setAddedMeals] = useState<any[]>([]);
  const [likedMeals, setLikedMeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fullName = user?.fullName || user?.firstName || 'Chef';
  const email = user?.primaryEmailAddress?.emailAddress || '';
  const imageUrl = user?.imageUrl;

  const isDark = useColorScheme() === 'dark';
  const themePref = useThemePref();

  const theme = {
    background: isDark ? "#121212" : "#FAF9F6",
    surface: isDark ? "#1C1C1E" : "#FFFFFF",
    text: isDark ? "#FFFFFF" : "#1C1C1E",
    secondaryText: isDark ? "#A1A1A6" : "#8E8E93",
    avatarBg: isDark ? "#2C2C2E" : "#EAEAEC",
    tabContainer: isDark ? "#2C2C2E" : "#EAEAEC",
    tabButtonActive: isDark ? "#1C1C1E" : "#FFFFFF",
    tabTextActive: isDark ? "#FFFFFF" : "#1C1C1E",
    iconButton: isDark ? "#2C2C2E" : "#FFFFFF",
    settingContainer: isDark ? "#1C1C1E" : "#FFFFFF",
  };

  // Re-fetch data whenever tab is focused
  useFocusEffect(
    useCallback(() => {
      const fetchData = async () => {
        if (!userId) return;
        setLoading(true);
        try {
          // Fire both queries simultaneously for performance
          const [dbAdded, dbLiked] = await Promise.all([
            sql`SELECT id, title, image_uri, created_at FROM user_recipes WHERE user_id = ${userId} ORDER BY created_at DESC`,
            sql`SELECT meal_id, meal_name, meal_image, meal_time, meal_rating FROM favorites WHERE user_id = ${userId} ORDER BY created_at DESC`
          ]);

          setAddedMeals(dbAdded);
          setLikedMeals(dbLiked);
        } catch (e) {
          console.error("Profile SQL Fetch Error:", e);
        } finally {
          setLoading(false);
        }
      };

      fetchData();
    }, [userId])
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        <View style={styles.topBar}>
          <View />

          <TouchableOpacity onPress={() => signOut()} style={styles.logoutButton}>
            <Feather name="log-out" size={20} color="#FF3B30" />
            <Text style={styles.logoutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.profileHeader}>
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder, { backgroundColor: theme.avatarBg }]}>
              <Feather name="user" size={40} color={theme.secondaryText} />
            </View>
          )}
          <Text style={[styles.name, { color: theme.text }]}>{fullName}</Text>
          {email ? <Text style={[styles.email, { color: theme.secondaryText }]}>{email}</Text> : null}
        </View>

        <View style={[styles.settingsCard, { backgroundColor: theme.settingContainer, borderColor: theme.tabContainer }]}>
            <Text style={[styles.settingsTitle, { color: theme.text }]}>Appearance</Text>
            <View style={[styles.themeSelector, { backgroundColor: theme.tabContainer }]}>
               {(['system', 'light', 'dark'] as AppTheme[]).map(t => (
                  <TouchableOpacity 
                     key={t}
                     style={[styles.themeOption, themePref === t ? [styles.themeOptionActive, { backgroundColor: theme.tabButtonActive }] : null]}
                     onPress={() => setGlobalTheme(t)}
                  >
                     <Feather name={t === 'system' ? 'smartphone' : t === 'light' ? 'sun' : 'moon'} size={16} color={themePref === t ? theme.tabTextActive : theme.secondaryText} />
                     <Text style={[styles.themeOptionText, { color: themePref === t ? theme.tabTextActive : theme.secondaryText }]}>
                        {t.charAt(0).toUpperCase() + t.slice(1)}
                     </Text>
                  </TouchableOpacity>
               ))}
            </View>
        </View>

        <View style={[styles.tabContainer, { backgroundColor: theme.tabContainer }]}>
          <TouchableOpacity 
            style={[styles.tabButton, activeTab === 'added' ? [styles.tabButtonActive, { backgroundColor: theme.tabButtonActive }] : null]}
            onPress={() => setActiveTab('added')}
          >
            <Text style={[styles.tabText, activeTab === 'added' ? [styles.tabTextActive, { color: theme.tabTextActive }] : null]}>Added</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tabButton, activeTab === 'liked' ? [styles.tabButtonActive, { backgroundColor: theme.tabButtonActive }] : null]}
            onPress={() => setActiveTab('liked')}
          >
            <Text style={[styles.tabText, activeTab === 'liked' ? [styles.tabTextActive, { color: theme.tabTextActive }] : null]}>Liked</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.emptyContainer}>
            <ActivityIndicator size="large" color="#FF6B00" />
          </View>
        ) : (
          <View style={styles.grid}>
            {activeTab === 'added' ? (
              addedMeals.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Text style={[styles.emptyText, { color: theme.secondaryText }]}>No custom recipes added.</Text>
                </View>
              ) : (
                addedMeals.map((recipe) => (
                  <TouchableOpacity 
                    key={recipe.id.toString()} 
                    style={styles.card}
                    activeOpacity={0.8}
                    // Would route to a custom meal view or generic meal parsing custom parameters ideally!
                    onPress={() => console.log('Link to internal custom recipe viewer.')} 
                  >
                    <ImageBackground 
                      source={{ uri: recipe.image_uri }} 
                      style={styles.imageBg}
                      imageStyle={styles.imageStyle}
                    >
                      <View style={styles.overlay}>
                        <View style={styles.topRow}>
                          <View style={[styles.iconButton, { backgroundColor: theme.iconButton }]}>
                            <Feather name="book" size={12} color="#FF6B00" />
                          </View>
                        </View>
                        <View style={styles.textContainer}>
                          <Text style={styles.title} numberOfLines={1}>{recipe.title}</Text>
                        </View>
                      </View>
                    </ImageBackground>
                  </TouchableOpacity>
                ))
              )
            ) : (
              likedMeals.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Text style={[styles.emptyText, { color: theme.secondaryText }]}>You haven't liked any meals.</Text>
                </View>
              ) : (
                likedMeals.map((recipe) => (
                  <TouchableOpacity 
                    key={recipe.meal_id} 
                    style={styles.card}
                    activeOpacity={0.8}
                    onPress={() => router.push(`/meal/${recipe.meal_id}`)}
                  >
                    <ImageBackground 
                      source={{ uri: recipe.meal_image }} 
                      style={styles.imageBg}
                      imageStyle={styles.imageStyle}
                    >
                      <View style={styles.overlay}>
                        <View style={styles.topRow}>
                          <View style={[styles.iconButton, { backgroundColor: theme.iconButton }]}>
                            <FontAwesome name="heart" size={12} color="#FF3B30" />
                          </View>
                        </View>
                        <View style={styles.textContainer}>
                          <Text style={styles.title} numberOfLines={1}>{recipe.meal_name}</Text>
                          <View style={styles.metaRow}>
                            <Text style={styles.metaText}>{recipe.meal_time}</Text>
                            <Text style={styles.metaDivider}> | </Text>
                            <FontAwesome name="star" size={12} color="#FFD700" />
                            <Text style={styles.metaText}> {recipe.meal_rating}</Text>
                          </View>
                        </View>
                      </View>
                    </ImageBackground>
                  </TouchableOpacity>
                ))
              )
            )}
          </View>
        )}

      </ScrollView>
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
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
  },
  logoutText: {
    color: '#FF3B30',
    fontWeight: '600',
    fontSize: 14,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  avatarPlaceholder: {
    backgroundColor: '#EAEAEC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  name: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  email: {
    fontSize: 16,
    color: '#8E8E93',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#EAEAEC',
    borderRadius: 24,
    padding: 4,
    marginBottom: 24,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 20,
  },
  tabButtonActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8E8E93',
  },
  tabTextActive: {
    color: '#1C1C1E',
  },
  settingsCard: {
    padding: 16,
    borderRadius: 20,
    marginBottom: 24,
    borderWidth: 1,
  },
  settingsTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  themeSelector: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 4,
  },
  themeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  themeOptionActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  themeOptionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 16,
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
    fontSize: 16,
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
  emptyContainer: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: '#8E8E93',
    fontWeight: '500',
    fontSize: 16,
  }
});