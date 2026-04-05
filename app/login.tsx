import { useColorScheme } from '../hooks/useAppTheme';
import { useAuth, useOAuth } from "@clerk/clerk-expo";
import { FontAwesome } from "@expo/vector-icons";
import * as WebBrowser from "expo-web-browser";
import React, { useCallback, useState } from "react";
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View, Image, ActivityIndicator } from 'react-native';

WebBrowser.maybeCompleteAuthSession();

export default function Index() {
  const { isLoaded, isSignedIn } = useAuth();
  
  if (!isLoaded) {
    return null;
  }

  // Auth redirection is now handled centrally in the root _layout.tsx
  // This prevents crashes during login transitions.

  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const theme = {
    background: isDark ? "#121212" : "#FAF9F6",
    text: isDark ? "#FFFFFF" : "#1C1C1E",
    buttonBackground: isDark ? "#1C1C1E" : "#FFFFFF",
    buttonBorder: isDark ? "#2C2C2E" : "#E5E5EA",
    iconColor: isDark ? "#FFFFFF" : "#1C1C1E",
    logoColor: "#FF6B00",
  };

  const { startOAuthFlow: startGoogleFlow } = useOAuth({ strategy: "oauth_google" });
  const { startOAuthFlow: startAppleFlow } = useOAuth({ strategy: "oauth_apple" });
  const { startOAuthFlow: startGithubFlow } = useOAuth({ strategy: "oauth_github" });
  const [loadingAuth, setLoadingAuth] = useState<string | null>(null);

  const handleOAuth = useCallback(async (startFlow: any, provider: string) => {
    setLoadingAuth(provider);
    try {
      const { createdSessionId, signIn, signUp, setActive } = await startFlow();

      if (createdSessionId) {
        setActive!({ session: createdSessionId });
      } else {
        // Use signIn or signUp for next steps such as MFA
      }
    } catch (err) {
      console.error("OAuth error", err);
    } finally {
      setLoadingAuth(null);
    }
  }, []);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <Image 
            source={require('../assets/images/Recipie.png')} 
            style={{ width: 240, height: 240, marginBottom: 12 }} 
            resizeMode="contain" 
          />
          <Text style={[styles.title, { color: theme.text }]}>Recipie</Text>
          <Text style={[styles.subtitle, { color: theme.text }]}>Your AI Cooking Assistant</Text>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={[styles.button, { backgroundColor: theme.buttonBackground, borderColor: theme.buttonBorder }, loadingAuth && { opacity: 0.6 }]} 
            onPress={() => handleOAuth(startGoogleFlow, 'google')}
            disabled={loadingAuth !== null}
          >
            {loadingAuth === 'google' ? (
              <ActivityIndicator color={theme.iconColor} style={styles.buttonIcon} />
            ) : (
              <FontAwesome name="google" size={24} color={theme.iconColor} style={styles.buttonIcon} />
            )}
            <Text style={[styles.buttonText, { color: theme.text }]}>Continue with Google</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.button, { backgroundColor: theme.buttonBackground, borderColor: theme.buttonBorder }, loadingAuth && { opacity: 0.6 }]}
            onPress={() => handleOAuth(startGithubFlow, 'github')}
            disabled={loadingAuth !== null}
          >
            {loadingAuth === 'github' ? (
              <ActivityIndicator color={theme.iconColor} style={styles.buttonIcon} />
            ) : (
              <FontAwesome name="github" size={24} color={theme.iconColor} style={styles.buttonIcon} />
            )}
            <Text style={[styles.buttonText, { color: theme.text }]}>Continue with GitHub</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.button, { backgroundColor: theme.buttonBackground, borderColor: theme.buttonBorder }, loadingAuth && { opacity: 0.6 }]}
            onPress={() => handleOAuth(startAppleFlow, 'apple')}
            disabled={loadingAuth !== null}
          >
            {loadingAuth === 'apple' ? (
              <ActivityIndicator color={theme.iconColor} style={styles.buttonIcon} />
            ) : (
              <FontAwesome name="apple" size={24} color={theme.iconColor} style={styles.buttonIcon} />
            )}
            <Text style={[styles.buttonText, { color: theme.text }]}>Continue with Apple</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: "space-evenly",
    alignItems: "center",
  },
  logoContainer: {
    alignItems: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    marginTop: 16,
  },
  subtitle: {
    fontSize: 18,
    opacity: 0.8,
    marginTop: 8,
  },
  buttonContainer: {
    width: "100%",
    gap: 16,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    width: "100%",
  },
  buttonIcon: {
    marginRight: 16,
    width: 24,
    textAlign: "center",
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
    flex: 1,
    textAlign: "center",
    marginRight: 40,
  },
});
