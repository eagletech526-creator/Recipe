import React from 'react';
import { Text, View, StyleSheet, useColorScheme, SafeAreaView, TouchableOpacity } from 'react-native';
import { useAuth, useUser } from '@clerk/clerk-expo';

const profile = () => {
  const { signOut } = useAuth();
  const { user } = useUser();
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme !== 'light';
  
  const theme = {
    background: isDarkMode ? "#0d2818" : "#eafafa",
    text: isDarkMode ? "#ffffff" : "#0d2818",
    buttonBackground: isDarkMode ? "#1B4332" : "#ffffff",
    buttonBorder: isDarkMode ? "#2d6a4f" : "#2d6a4f",
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.text, { color: theme.text }]}>Profile</Text>
      {user && <Text style={[styles.emailText, { color: theme.text }]}>{user.emailAddresses[0]?.emailAddress}</Text>}
      <TouchableOpacity 
        style={[styles.button, { backgroundColor: theme.buttonBackground, borderColor: theme.buttonBorder }]} 
        onPress={() => signOut()}
      >
        <Text style={[styles.buttonText, { color: theme.text }]}>Sign Out</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emailText: {
    fontSize: 16,
    opacity: 0.8,
    marginBottom: 32,
  },
  button: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    width: "100%",
    alignItems: "center",
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});

export default profile;