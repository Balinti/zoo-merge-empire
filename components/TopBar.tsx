import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useGame } from './GameContext';
import { calculateIncomeRate, calculateTotalSatisfaction } from '../game/engine/selectors';

interface TopBarProps {
  onSettingsPress?: () => void;
  onHubPress?: () => void;
  showHubButton?: boolean;
}

export function TopBar({ onSettingsPress, onHubPress, showHubButton = false }: TopBarProps) {
  const { state } = useGame();

  const coins = state.economy.coins;
  const gems = state.economy.gems;
  const incomeRate = calculateIncomeRate(state);
  const satisfaction = calculateTotalSatisfaction(state);

  const formatNumber = (num: number): string => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toLocaleString();
  };

  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        {showHubButton && onHubPress && (
          <TouchableOpacity style={styles.hubButton} onPress={onHubPress}>
            <Text style={styles.hubButtonText}>🏠</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statIcon}>🪙</Text>
          <View style={styles.statTextContainer}>
            <Text style={styles.statValue}>{formatNumber(coins)}</Text>
            <Text style={styles.statRate}>+{formatNumber(incomeRate)}/5s</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.statItem}>
          <Text style={styles.statIcon}>💎</Text>
          <Text style={styles.statValue}>{formatNumber(gems)}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.statItem}>
          <Text style={styles.statIcon}>😊</Text>
          <Text style={styles.statValue}>{formatNumber(satisfaction)}</Text>
        </View>
      </View>

      <View style={styles.rightSection}>
        {onSettingsPress && (
          <TouchableOpacity style={styles.settingsButton} onPress={onSettingsPress}>
            <Text style={styles.settingsIcon}>⚙️</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  leftSection: {
    width: 44,
  },
  rightSection: {
    width: 44,
    alignItems: 'flex-end',
  },
  hubButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  hubButtonText: {
    fontSize: 18,
  },
  statsContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statIcon: {
    fontSize: 16,
  },
  statTextContainer: {
    alignItems: 'flex-start',
  },
  statValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  statRate: {
    fontSize: 10,
    color: '#28a745',
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: '#e9ecef',
    marginHorizontal: 4,
  },
  settingsButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingsIcon: {
    fontSize: 18,
  },
});
