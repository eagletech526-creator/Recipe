import { useColorScheme } from '../../hooks/useAppTheme';
import React from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function SearchBar() {
  const router = useRouter();

  const isDark = useColorScheme() === 'dark';
  const theme = {
    surface: isDark ? "#1C1C1E" : "#FFFFFF",
    text: isDark ? "#FFFFFF" : "#1C1C1E",
    icon: isDark ? "#A1A1A6" : "#8E8E93",
    button: isDark ? "#2C2C2E" : "#EAEAEC",
  };

  return (
    <TouchableOpacity 
      activeOpacity={0.8} 
      style={styles.container} 
      onPress={() => router.push('/search')}
    >
      <View style={[styles.searchContainer, { backgroundColor: theme.surface }]} pointerEvents="none">
        <Feather name="search" size={20} color={theme.icon} style={styles.searchIcon} />
        <TextInput 
          style={[styles.input, { color: theme.text }]}
          placeholder="Search recipes..."
          placeholderTextColor={theme.icon}
          editable={false}
        />
        <View style={[styles.filterButton, { backgroundColor: theme.button }]}>
          <Feather name="menu" size={20} color={theme.icon} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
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
  },
  filterButton: {
    padding: 6,
    backgroundColor: '#EAEAEC',
    borderRadius: 20,
    marginLeft: 10,
  },
});
