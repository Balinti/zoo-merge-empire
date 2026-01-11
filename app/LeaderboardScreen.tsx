import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ZoneId } from '../game/state/types';
import { isSupabaseConfigured } from '../lib/supabase';
import { getLeaderboard, submitScore } from '../lib/sync';
import { useGame } from '../components/GameContext';
import { calculateTotalSatisfaction } from '../game/engine/selectors';

type RootStackParamList = {
  Home: undefined;
  Game: { zoneId: ZoneId };
  GameOver: undefined;
  Shop: undefined;
  Leaderboard: undefined;
  Settings: undefined;
  Achievements: undefined;
};

type LeaderboardScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Leaderboard'>;
};

interface LeaderboardEntry {
  displayName: string;
  score: number;
  level: number;
}

export function LeaderboardScreen({ navigation }: LeaderboardScreenProps) {
  const { state } = useGame();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'global' | 'weekly'>('global');

  useEffect(() => {
    loadLeaderboard();
  }, [tab]);

  const loadLeaderboard = async () => {
    setLoading(true);
    const data = await getLeaderboard(100);
    setEntries(data);
    setLoading(false);
  };

  const handleSubmitScore = async () => {
    const score = state.economy.totalCoinsEarned;
    const level = calculateTotalSatisfaction(state);
    await submitScore(score, level);
    loadLeaderboard();
  };

  if (!isSupabaseConfigured()) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.backButtonText}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.title}>Leaderboard</Text>
            <View style={styles.placeholder} />
          </View>

          <View style={styles.notConfigured}>
            <Text style={styles.notConfiguredIcon}>🔒</Text>
            <Text style={styles.notConfiguredTitle}>Leaderboard Unavailable</Text>
            <Text style={styles.notConfiguredText}>
              Cloud features require Supabase configuration.
              Contact the developer for more information.
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Leaderboard</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, tab === 'global' && styles.tabActive]}
            onPress={() => setTab('global')}
          >
            <Text style={[styles.tabText, tab === 'global' && styles.tabTextActive]}>
              Global
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, tab === 'weekly' && styles.tabActive]}
            onPress={() => setTab('weekly')}
          >
            <Text style={[styles.tabText, tab === 'weekly' && styles.tabTextActive]}>
              Weekly
            </Text>
          </TouchableOpacity>
        </View>

        {/* Your Score */}
        <View style={styles.yourScore}>
          <Text style={styles.yourScoreLabel}>Your Score</Text>
          <Text style={styles.yourScoreValue}>
            {state.economy.totalCoinsEarned.toLocaleString()}
          </Text>
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmitScore}
          >
            <Text style={styles.submitButtonText}>Submit Score</Text>
          </TouchableOpacity>
        </View>

        {/* Leaderboard List */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#007bff" />
          </View>
        ) : (
          <ScrollView style={styles.scrollView}>
            {entries.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyIcon}>🏆</Text>
                <Text style={styles.emptyText}>No entries yet</Text>
                <Text style={styles.emptyHint}>Be the first to submit a score!</Text>
              </View>
            ) : (
              entries.map((entry, index) => (
                <View key={index} style={styles.entryRow}>
                  <View style={styles.rankContainer}>
                    <Text style={styles.rank}>
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                    </Text>
                  </View>
                  <View style={styles.entryInfo}>
                    <Text style={styles.entryName}>{entry.displayName}</Text>
                    <Text style={styles.entryLevel}>Level {entry.level}</Text>
                  </View>
                  <Text style={styles.entryScore}>
                    {entry.score.toLocaleString()}
                  </Text>
                </View>
              ))
            )}
          </ScrollView>
        )}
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
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  backButton: {
    paddingVertical: 8,
    minWidth: 60,
  },
  backButtonText: {
    fontSize: 16,
    color: '#007bff',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  placeholder: {
    minWidth: 60,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabActive: {
    backgroundColor: '#007bff',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  tabTextActive: {
    color: '#fff',
  },
  yourScore: {
    backgroundColor: '#fff',
    padding: 16,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  yourScoreLabel: {
    fontSize: 12,
    color: '#888',
  },
  yourScoreValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginVertical: 8,
  },
  submitButton: {
    backgroundColor: '#28a745',
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
  },
  emptyHint: {
    fontSize: 14,
    color: '#888',
    marginTop: 8,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  rankContainer: {
    width: 40,
  },
  rank: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  entryInfo: {
    flex: 1,
    marginLeft: 12,
  },
  entryName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  entryLevel: {
    fontSize: 12,
    color: '#888',
  },
  entryScore: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#28a745',
  },
  notConfigured: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  notConfiguredIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  notConfiguredTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 8,
  },
  notConfiguredText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    lineHeight: 20,
  },
});
