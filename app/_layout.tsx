import { useColorScheme } from '../hooks/useAppTheme';
import { useEffect } from 'react';
import { ClerkLoaded, ClerkProvider } from '@clerk/clerk-expo';
import { Stack, useRouter, useSegments } from "expo-router";
import * as SecureStore from 'expo-secure-store';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { useAuth } from '@clerk/clerk-expo';
import sql from '../lib/db';

// Set global native OS behavior when the app is foregrounded
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// Configure permissions matching Android 13+ and iOS strict guidelines
async function registerForPushNotificationsAsync() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF6B00',
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  
  if (finalStatus !== 'granted') {
    console.log('Failed to get push token for push notification!');
    return false;
  }
  return true;
}

// Safely configure repeating deterministic triggers
async function scheduleDailyNotifications(userId: string) {
  // Purge any ghost scripts to prevent overlapping identical fire patterns
  await Notifications.cancelAllScheduledNotificationsAsync();

  const notificationsToSchedule = [
    {
      title: "Cooking Inspiration! 🍳",
      body: "Need an idea for cooking today? Check out popular recipes!",
      trigger: { type: 'daily' as const, hour: 9, minute: 0, channelId: 'default' },
    },
    {
      title: "Lunch Time Chef! 🥗",
      body: "Time for lunch! Let's find something delicious to make.",
      trigger: { type: 'daily' as const, hour: 12, minute: 30, channelId: 'default' },
    },
  ];

  for (const notif of notificationsToSchedule) {
    await Notifications.scheduleNotificationAsync({
      content: { title: notif.title, body: notif.body },
      trigger: notif.trigger,
    });

    // Persist notification to DB so it shows in the notifications screen
    try {
      await sql`
        INSERT INTO notifications (user_id, title, body)
        VALUES (${userId}, ${notif.title}, ${notif.body})
      `;
    } catch (e) {
      console.warn('Could not persist notification to DB:', e);
    }
  }
}

const tokenCache = {
  async getToken(key: string) {
    try {
      const item = await SecureStore.getItemAsync(key)
      if (item) {
        console.log(`${key} was used 🔐 \n`)
      } else {
        console.log('No values stored under key: ' + key)
      }
      return item
    } catch (error) {
      console.error('SecureStore get item error: ', error)
      await SecureStore.deleteItemAsync(key)
      return null
    }
  },
  async saveToken(key: string, value: string) {
    try {
      // Fix: Await the setItemAsync operation to handle promise rejections in the catch block
      return await SecureStore.setItemAsync(key, value)
    } catch (err) {
      console.error('SecureStore save item error: ', err)
      return
    }
  },
}

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!

if (!publishableKey) {
  throw new Error(
    'Missing Publishable Key. Please set EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY in your .env',
  )
}

import { StatusBar } from 'expo-status-bar';

// Inner component that can access Clerk auth context
function RootLayoutInner() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { userId, isSignedIn, isLoaded } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  // Centralized Auth Protection Loop
  useEffect(() => {
    if (!isLoaded) return;

    const inAuthGroup = segments[0] === '(tabs)' || segments[0] === 'chat' || segments[0] === 'meal' || segments[0] === 'notifications';

    if (isSignedIn && segments[0] === 'login') {
      // Redirect away from login if signed in
      router.replace('/');
    } else if (!isSignedIn && inAuthGroup) {
      // Redirect to login if not signed in and trying to access protected routes
      router.replace('/login');
    }
  }, [isSignedIn, isLoaded, segments]);

  // OS Push Notification Interceptor Loop
  useEffect(() => {
    if (!isSignedIn || !userId) return;

    async function setupNotifications() {
      const hasPermission = await registerForPushNotificationsAsync();
      if (hasPermission && userId) {
        await scheduleDailyNotifications(userId);
      }
    }
    setupNotifications();
  }, [isSignedIn, userId]);

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}

export default function RootLayout() {
  return (
    <ClerkProvider tokenCache={tokenCache} publishableKey={publishableKey}>
      <ClerkLoaded>
        <RootLayoutInner />
      </ClerkLoaded>
    </ClerkProvider>
  );
}
