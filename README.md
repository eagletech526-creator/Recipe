# Recipie - Your AI Cooking Assistant 👋

Recipie is a modern, feature-rich mobile application designed to revolutionize your culinary experience. Powered by Google Gemini AI and built with Expo, Recipie helps you discover new meals, organize your favorites, and even create your own culinary masterpieces with ease.

## 🌟 Key Features

- **AI Cooking Assistant**: Chat with "Recipie AI" (powered by Gemini) to get instant recipe ideas, cooking tips, or help with ingredients you already have.
- **Dynamic Dark Mode**: Seamlessly adapts to your system preferences or can be toggled manually within the app for a premium visual experience.
- **Smart Push Notifications**: Get daily inspiration with timely cooking reminders scheduled specifically for morning and noon.
- **Recipe Management**: 
  - Save favorites from Global search.
  - Create and store your own custom recipes in the database.
  - View detailed instructions and ingredients for any meal.
- **Global Search**: Discover thousands of recipes from `TheMealDB` with real-time filtering and categorization.
- **Personalized Profile**: Manage your added recipes, liked meals, and appearance settings in one place.

## 🛠 Tech Stack

- **Framework**: [Expo](https://expo.dev) / React Native
- **Authentication**: [Clerk](https://clerk.com)
- **Database**: [NeonDB](https://neon.tech) (PostgreSQL)
- **AI Engine**: [Google Gemini Pro](https://ai.google.dev/)
- **Recipe API**: [TheMealDB](https://www.themealdb.com/)
- **Storage**: AsyncStorage for persistent theme preferences.

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or later)
- Expo Go app on your physical device or an Android/iOS emulator.

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

### Environment Variables

Create a `.env` file in the root directory and add the following:

```env
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_key
EXPO_PUBLIC_DATABASE_URL=your_neondb_url
EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_key
```

## 📱 Development

Start the development server:

```bash
npx expo start
```

## 🏗 Building for Production

This project uses [EAS Build](https://docs.expo.dev/build/introduction/) for generating standalone binaries.

### Android APK (Preview)
To generate a standalone APK for testing:
```bash
eas build -p android --profile preview
```

### Android App Bundle (Production)
```bash
eas build -p android --profile production
```

## 📄 License

This project is licensed under the MIT License.
