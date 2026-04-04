import { useColorScheme } from '../../hooks/useAppTheme';
import React from 'react';
import { StyleSheet, ScrollView, SafeAreaView, Platform, StatusBar } from 'react-native';

import Header from '../../components/Home/Header';
import SearchBar from '../../components/Home/SearchBar';
import HeroBanner from '../../components/Home/HeroBanner';
import QuickSuggestions from '../../components/Home/QuickSuggestions';
import PopularRecipes from '../../components/Home/PopularRecipes';

export default function HomeFeed() {
  const isDark = useColorScheme() === 'dark';
  
  const theme = {
    background: isDark ? "#121212" : "#FAF9F6",
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Header />
        <SearchBar />
        <HeroBanner />
        <QuickSuggestions />
        <PopularRecipes />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  scrollContent: {
    paddingBottom: 20,
  }
});
