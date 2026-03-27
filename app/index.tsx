import React, { useCallback } from "react";
import { Text, View, StyleSheet, TouchableOpacity, useColorScheme, SafeAreaView } from "react-native";
import { MaterialCommunityIcons, FontAwesome } from "@expo/vector-icons";
import { useOAuth, useAuth } from "@clerk/clerk-expo";
import * as WebBrowser from "expo-web-browser";
import { Redirect } from "expo-router";

WebBrowser.maybeCompleteAuthSession();

export default function Index() {
  const { isSignedIn } = useAuth();
  
  if (isSignedIn) {
    return <Redirect href="/(tabs)" />;
  }

  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme !== "light";

  const theme = {
    background: isDarkMode ? "#0d2818" : "#eafafa", 
    text: isDarkMode ? "#ffffff" : "#0d2818",
    buttonBackground: isDarkMode ? "#1B4332" : "#ffffff",
    buttonBorder: isDarkMode ? "#2d6a4f" : "#2d6a4f",
    iconColor: isDarkMode ? "#ffffff" : "#0d2818",
    logoColor: isDarkMode ? "#04B157" : "#2d6a4f",
  };

  const { startOAuthFlow: startGoogleFlow } = useOAuth({ strategy: "oauth_google" });
  const { startOAuthFlow: startAppleFlow } = useOAuth({ strategy: "oauth_apple" });
  const { startOAuthFlow: startGithubFlow } = useOAuth({ strategy: "oauth_github" });

  const handleOAuth = useCallback(async (startFlow: any) => {
    try {
      const { createdSessionId, signIn, signUp, setActive } = await startFlow();

      if (createdSessionId) {
        setActive!({ session: createdSessionId });
      } else {
        // Use signIn or signUp for next steps such as MFA
      }
    } catch (err) {
      console.error("OAuth error", err);
    }
  }, []);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <MaterialCommunityIcons name="silverware-fork-knife" size={120} color={theme.logoColor} />
          <Text style={[styles.title, { color: theme.text }]}>Recipie</Text>
          <Text style={[styles.subtitle, { color: theme.text }]}>Your AI Cooking Assistant</Text>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={[styles.button, { backgroundColor: theme.buttonBackground, borderColor: theme.buttonBorder }]} 
            onPress={() => handleOAuth(startGoogleFlow)}
          >
            <FontAwesome name="google" size={24} color={theme.iconColor} style={styles.buttonIcon} />
            <Text style={[styles.buttonText, { color: theme.text }]}>Continue with Google</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.button, { backgroundColor: theme.buttonBackground, borderColor: theme.buttonBorder }]}
            onPress={() => handleOAuth(startGithubFlow)}
          >
            <FontAwesome name="github" size={24} color={theme.iconColor} style={styles.buttonIcon} />
            <Text style={[styles.buttonText, { color: theme.text }]}>Continue with GitHub</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.button, { backgroundColor: theme.buttonBackground, borderColor: theme.buttonBorder }]}
            onPress={() => handleOAuth(startAppleFlow)}
          >
            <FontAwesome name="apple" size={24} color={theme.iconColor} style={styles.buttonIcon} />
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
