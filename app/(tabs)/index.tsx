import React from 'react';
import { Text, View, StyleSheet, useColorScheme, SafeAreaView } from 'react-native';

const index = () => {
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme !== 'light';
  
  const theme = {
    background: isDarkMode ? "#0d2818" : "#eafafa",
    text: isDarkMode ? "#ffffff" : "#0d2818",
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.text, { color: theme.text }]}>Home (Recipes feed)</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontSize: 20,
    fontWeight: 'bold',
  }
});

export default index;
