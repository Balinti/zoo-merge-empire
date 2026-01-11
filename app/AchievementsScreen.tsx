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
import { getUserAchievements } from '../lib/sync';
import { useGame } from '../components/GameContext';

type RootStackParamList = {
  Home: undefined;
  Game: { zoneId: ZoneId };
  GameOver: undefined;
  Shop: undefined;
  Leaderboard: undefined;
  Settings: undefined;
  Achievements: undefined;
};

type AchievementsScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Achievements'>;
};

// Achievement definitions
const ACHIEVEMENTS = [
  {
    key: 'first_merge',
    name: 'First Merge',
    description: 'Merge two animals for the first time',
    icon: '🔄',
    reward: 100,
  },
  {
    key: 'tier_5_animal',
    name: 'Master Breeder',
    description: 'Evolve an animal to Tier 5',
    icon: '👑',
    reward: 500,
  },
  {
    key: '10_animals',
    name: 'Growing Zoo',
    description: 'Have 10 animals in your zoo',
    icon: '🦁',
    reward: 200,
  },
  {
    key: '50_animals',
    name: 'Zoo Tycoon',
    description: 'Have 50 animals in your zoo',
    icon: '🏰',
    reward: 1000,
  },
  {
    key: 'unlock_arctic',
    name: 'Cold Front',
    description: 'Unlock the Arctic zone',
    icon: '❄️',
    reward: 300,
  },
  {
    key: 'unlock_jungle',
    name: 'Into the Wild',
    description: 'Unlock the Jungle zone',
    icon: '🌴',
    reward: 500,
  },
  {
    key: 'unlock_aquarium',
    name: 'Deep Blue',
    description: 'Unlock the Aquarium zone',
    icon: '🌊',
    reward: 1000,
  },
  {
    key: '1000_coins',
    name: 'Getting Rich',
    description: 'Earn 1,000 coins total',
    icon: '💰',
    reward: 100,
  },
  {
    key: '10000_coins',
    name: 'Wealthy',
    description: 'Earn 10,000 coins total',
    icon: '💎',
    reward: 500,
  },
  {
    key: '100000_coins',
    name: 'Millionaire',
    description: 'Earn 100,000 coins total',
    icon: '🤑',
    reward: 2000,
  },
  {
    key: 'complete_contract',
    name: 'Contractor',
    description: 'Complete your first contract',
    icon: '📋',
    reward: 150,
  },
  {
    key: '10_contracts',
    name: 'Deal Maker',
    description: 'Complete 10 contracts',
    icon: '🤝',
    reward: 500,
  },
  {
    key: 'rare_trait',
    name: 'Rare Find',
    description: 'Get an animal with a rare trait',
    icon: '✨',
    reward: 300,
  },
  {
    key: 'collection_25',
    name: 'Collector',
    description: 'Discover 25% of the collection',
    icon: '📚',
    reward: 250,
  },
  {
    key: 'collection_100',
    name: 'Completionist',
    description: 'Complete the entire collection',
    icon: '🏆',
    reward: 5000,
  },
];

export function AchievementsScreen({ navigation }: AchievementsScreenProps) {
  const { state } = useGame();
  const [unlockedKeys, setUnlockedKeys] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAchievements();
  }, []);

  const loadAchievements = async () => {
    if (isSupabaseConfigured()) {
      const achievements = await getUserAchievements();
      setUnlockedKeys(achievements);
    }
    setLoading(false);
  };

  const unlockedCount = unlockedKeys.length;
  const totalCount = ACHIEVEMENTS.length;
  const progressPercent = Math.round((unlockedCount / totalCount) * 100);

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
            <Text style={styles.title}>Achievements</Text>
            <View style={styles.placeholder} />
          </View>

          <View style={styles.notConfigured}>
            <Text style={styles.notConfiguredIcon}>🔒</Text>
            <Text style={styles.notConfiguredTitle}>Achievements Unavailable</Text>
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
          <Text style={styles.title}>Achievements</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Progress */}
        <View style={styles.progressContainer}>
          <View style={styles.progressInfo}>
            <Text style={styles.progressLabel}>Progress</Text>
            <Text style={styles.progressValue}>
              {unlockedCount} / {totalCount}
            </Text>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[styles.progressFill, { width: `${progressPercent}%` }]}
            />
          </View>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#007bff" />
          </View>
        ) : (
          <ScrollView style={styles.scrollView}>
            {ACHIEVEMENTS.map((achievement) => {
              const isUnlocked = unlockedKeys.includes(achievement.key);

              return (
                <View
                  key={achievement.key}
                  style={[
                    styles.achievementCard,
                    isUnlocked && styles.achievementCardUnlocked,
                  ]}
                >
                  <View style={styles.achievementIcon}>
                    <Text style={styles.achievementEmoji}>
                      {isUnlocked ? achievement.icon : '🔒'}
                    </Text>
                  </View>
                  <View style={styles.achievementInfo}>
                    <Text
                      style={[
                        styles.achievementName,
                        !isUnlocked && styles.achievementNameLocked,
                      ]}
                    >
                      {achievement.name}
                    </Text>
                    <Text style={styles.achievementDescription}>
                      {achievement.description}
                    </Text>
                  </View>
                  <View style={styles.achievementReward}>
                    <Text style={styles.rewardIcon}>🪙</Text>
                    <Text style={styles.rewardValue}>{achievement.reward}</Text>
                  </View>
                </View>
              );
            })}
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
  progressContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 14,
    color: '#666',
  },
  progressValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e9ecef',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#28a745',
    borderRadius: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  achievementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    opacity: 0.6,
  },
  achievementCardUnlocked: {
    opacity: 1,
    borderWidth: 2,
    borderColor: '#28a745',
  },
  achievementIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  achievementEmoji: {
    fontSize: 24,
  },
  achievementInfo: {
    flex: 1,
  },
  achievementName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  achievementNameLocked: {
    color: '#888',
  },
  achievementDescription: {
    fontSize: 12,
    color: '#666',
  },
  achievementReward: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  rewardIcon: {
    fontSize: 12,
  },
  rewardValue: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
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
