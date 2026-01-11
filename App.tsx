import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';

import { GameProvider, useGame } from './components/GameContext';
import { ZoneId } from './game/state/types';

import { HomeScreen } from './app/HomeScreen';
import { GameScreen } from './app/GameScreen';
import { GameOverScreen } from './app/GameOverScreen';
import { ShopScreen } from './app/ShopScreen';
import { LeaderboardScreen } from './app/LeaderboardScreen';
import { SettingsScreen } from './app/SettingsScreen';
import { AchievementsScreen } from './app/AchievementsScreen';

// Navigation type definitions
export type RootStackParamList = {
  Home: undefined;
  Game: { zoneId: ZoneId };
  GameOver: undefined;
  Shop: undefined;
  Leaderboard: undefined;
  Settings: undefined;
  Achievements: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

function LoadingScreen() {
  return (
    <View style={styles.loadingContainer}>
      <Text style={styles.loadingEmoji}>🦁</Text>
      <Text style={styles.loadingTitle}>Zoo Merge Empire</Text>
      <ActivityIndicator size="large" color="#007bff" style={styles.spinner} />
      <Text style={styles.loadingText}>Loading your zoo...</Text>
    </View>
  );
}

function AppNavigator() {
  const { isLoading } = useGame();

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Game" component={GameScreen} />
      <Stack.Screen
        name="GameOver"
        component={GameOverScreen}
        options={{ animation: 'fade' }}
      />
      <Stack.Screen
        name="Shop"
        component={ShopScreen}
        options={{ animation: 'slide_from_bottom' }}
      />
      <Stack.Screen
        name="Leaderboard"
        component={LeaderboardScreen}
        options={{ animation: 'slide_from_bottom' }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ animation: 'slide_from_bottom' }}
      />
      <Stack.Screen
        name="Achievements"
        component={AchievementsScreen}
        options={{ animation: 'slide_from_bottom' }}
      />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.container}>
      <NavigationContainer>
        <GameProvider>
          <StatusBar style="dark" />
          <AppNavigator />
        </GameProvider>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingEmoji: {
    fontSize: 72,
    marginBottom: 16,
  },
  loadingTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 24,
  },
  spinner: {
    marginBottom: 16,
  },
  loadingText: {
    fontSize: 14,
    color: '#666',
  },
});
