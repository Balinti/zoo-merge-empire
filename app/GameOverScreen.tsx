import React from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ZoneId } from '../game/state/types';
import { useGame } from '../components/GameContext';
import {
  calculateTotalSatisfaction,
  calculateIncomeRate,
  getCollectionProgress,
  getAllAnimals,
} from '../game/engine/selectors';

type RootStackParamList = {
  Home: undefined;
  Game: { zoneId: ZoneId };
  GameOver: undefined;
  Shop: undefined;
  Leaderboard: undefined;
  Settings: undefined;
  Achievements: undefined;
};

type GameOverScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'GameOver'>;
};

export function GameOverScreen({ navigation }: GameOverScreenProps) {
  const { state, dispatch } = useGame();

  const totalAnimals = getAllAnimals(state).length;
  const satisfaction = calculateTotalSatisfaction(state);
  const incomeRate = calculateIncomeRate(state);
  const collectionProgress = getCollectionProgress(state);
  const totalCoins = state.economy.totalCoinsEarned;

  const handleContinue = () => {
    dispatch({ type: 'INCREMENT_GAMES_PLAYED' });
    navigation.navigate('Home');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Session Complete!</Text>
          <Text style={styles.subtitle}>Here's how your zoo performed</Text>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.mainStat}>
            <Text style={styles.mainStatIcon}>🪙</Text>
            <Text style={styles.mainStatValue}>
              {totalCoins.toLocaleString()}
            </Text>
            <Text style={styles.mainStatLabel}>Total Coins Earned</Text>
          </View>

          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={styles.statIcon}>🦁</Text>
              <Text style={styles.statValue}>{totalAnimals}</Text>
              <Text style={styles.statLabel}>Animals</Text>
            </View>

            <View style={styles.statBox}>
              <Text style={styles.statIcon}>😊</Text>
              <Text style={styles.statValue}>{satisfaction}</Text>
              <Text style={styles.statLabel}>Satisfaction</Text>
            </View>

            <View style={styles.statBox}>
              <Text style={styles.statIcon}>💰</Text>
              <Text style={styles.statValue}>+{incomeRate}/5s</Text>
              <Text style={styles.statLabel}>Income Rate</Text>
            </View>

            <View style={styles.statBox}>
              <Text style={styles.statIcon}>📚</Text>
              <Text style={styles.statValue}>{collectionProgress.percentage}%</Text>
              <Text style={styles.statLabel}>Collection</Text>
            </View>
          </View>
        </View>

        <View style={styles.milestones}>
          <Text style={styles.milestonesTitle}>Milestones</Text>
          <View style={styles.milestoneItem}>
            <Text style={styles.milestoneIcon}>✓</Text>
            <Text style={styles.milestoneText}>
              {state.meta.gamesPlayed} sessions completed
            </Text>
          </View>
          <View style={styles.milestoneItem}>
            <Text style={styles.milestoneIcon}>✓</Text>
            <Text style={styles.milestoneText}>
              {collectionProgress.discovered}/{collectionProgress.total} variants discovered
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.continueButton}
            onPress={handleContinue}
          >
            <Text style={styles.continueButtonText}>Continue Playing</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  container: {
    flex: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
    marginTop: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  statsContainer: {
    marginBottom: 24,
  },
  mainStat: {
    alignItems: 'center',
    backgroundColor: '#28a745',
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
  },
  mainStatIcon: {
    fontSize: 48,
    marginBottom: 8,
  },
  mainStatValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
  },
  mainStatLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statBox: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  milestones: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  milestonesTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  milestoneItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  milestoneIcon: {
    fontSize: 16,
    color: '#28a745',
  },
  milestoneText: {
    fontSize: 14,
    color: '#666',
  },
  actions: {
    marginTop: 'auto',
  },
  continueButton: {
    backgroundColor: '#007bff',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  continueButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
});
