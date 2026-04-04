import { useRouter } from 'expo-router';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

export default function HeroBanner() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>What's in your fridge?</Text>
        <Text style={styles.subtitle}>Find recipes!</Text>
        <Pressable style={styles.button} onPress={() => router.push("/search")}>
          <Text style={styles.buttonText}>Find Recipes</Text>
        </Pressable>
      </View>
      <View style={styles.imageContainer}>
        {/* Placeholder image for fresh vegetables */}
        <Image 
          source={{ uri: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400' }} 
          style={styles.image}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 24,
    backgroundColor: '#FDF3E1', // gentle cream/orange background
    borderRadius: 20,
    flexDirection: 'row',
    overflow: 'hidden',
    height: 140,
    marginBottom: 30,
  },
  content: {
    flex: 1.2,
    padding: 16,
    paddingLeft: 20,
    justifyContent: 'center',
    zIndex: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#3B3227',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#3B3227',
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#4A413C',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  imageContainer: {
    flex: 1,
    borderTopLeftRadius: 50,
    borderBottomLeftRadius: 50,
    overflow: 'hidden',
    marginLeft: -20,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
});
