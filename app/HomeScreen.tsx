import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ZoneId } from '../game/state/types';
import { useGame } from '../components/GameContext';
import { TopBar } from '../components/TopBar';
import { ZonePortalCard } from '../components/ZonePortalCard';
import { ContractPanel } from '../components/ContractPanel';
import { CrateList } from '../components/CrateList';
import { HoldingArea } from '../components/HoldingArea';
import { OfflineSummaryModal } from '../components/OfflineSummaryModal';
import { TraitDraftModal } from '../components/TraitDraftModal';
import { getCollectionProgress } from '../game/engine/selectors';
import { isSupabaseConfigured } from '../lib/supabase';

type RootStackParamList = {
  Home: undefined;
  Game: { zoneId: ZoneId };
  GameOver: undefined;
  Shop: undefined;
  Leaderboard: undefined;
  Settings: undefined;
  Achievements: undefined;
};

type HomeScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Home'>;
};

export function HomeScreen({ navigation }: HomeScreenProps) {
  const { state } = useGame();
  const [holdingExpanded, setHoldingExpanded] = useState(false);

  const collectionProgress = getCollectionProgress(state);

  const handleZonePress = (zoneId: ZoneId) => {
    navigation.navigate('Game', { zoneId });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <TopBar
          onSettingsPress={() => navigation.navigate('Settings')}
        />

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Zoo Merge Empire</Text>
            <Text style={styles.subtitle}>Build your dream zoo!</Text>
          </View>

          {/* Quick Stats */}
          <View style={styles.quickStats}>
            <TouchableOpacity style={styles.quickStatItem}>
              <Text style={styles.quickStatIcon}>📚</Text>
              <Text style={styles.quickStatValue}>{collectionProgress.percentage}%</Text>
              <Text style={styles.quickStatLabel}>Collection</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickStatItem}
              onPress={() => navigation.navigate('Shop')}
            >
              <Text style={styles.quickStatIcon}>🛒</Text>
              <Text style={styles.quickStatValue}>Shop</Text>
              <Text style={styles.quickStatLabel}>Upgrades</Text>
            </TouchableOpacity>

            {isSupabaseConfigured() && (
              <>
                <TouchableOpacity
                  style={styles.quickStatItem}
                  onPress={() => navigation.navigate('Leaderboard')}
                >
                  <Text style={styles.quickStatIcon}>🏆</Text>
                  <Text style={styles.quickStatValue}>Ranks</Text>
                  <Text style={styles.quickStatLabel}>Leaderboard</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.quickStatItem}
                  onPress={() => navigation.navigate('Achievements')}
                >
                  <Text style={styles.quickStatIcon}>🎖️</Text>
                  <Text style={styles.quickStatValue}>Goals</Text>
                  <Text style={styles.quickStatLabel}>Achievements</Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          {/* Contracts */}
          <View style={styles.section}>
            <ContractPanel />
          </View>

          {/* Crates */}
          <View style={styles.section}>
            <CrateList />
          </View>

          {/* Zones */}
          <View style={styles.zonesSection}>
            <Text style={styles.sectionTitle}>Your Zones</Text>
            {Object.values(ZoneId).map((zoneId) => (
              <ZonePortalCard
                key={zoneId}
                zoneId={zoneId}
                onPress={() => handleZonePress(zoneId)}
              />
            ))}
          </View>
        </ScrollView>

        {/* Holding Area */}
        <HoldingArea
          expanded={holdingExpanded}
          onToggle={() => setHoldingExpanded(!holdingExpanded)}
        />

        {/* Modals */}
        <OfflineSummaryModal />
        <TraitDraftModal />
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  quickStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  quickStatItem: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    minWidth: 70,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  quickStatIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  quickStatValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  quickStatLabel: {
    fontSize: 10,
    color: '#888',
  },
  section: {
    marginBottom: 8,
  },
  zonesSection: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
});
