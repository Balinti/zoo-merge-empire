import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
} from 'react-native-reanimated';
import { ZoneId, Zone } from '../game/state/types';
import { useGame } from './GameContext';
import { getAnimalsInZone, calculateZoneSatisfaction, calculateZoneIncomeRate } from '../game/engine/selectors';
import * as Haptics from '../lib/haptics';

interface ZonePortalCardProps {
  zoneId: ZoneId;
  onPress: () => void;
}

export function ZonePortalCard({ zoneId, onPress }: ZonePortalCardProps) {
  const { state, dispatch } = useGame();
  const zone = state.zones[zoneId];
  const isUnlocked = zone.board.unlocked;

  const animals = getAnimalsInZone(state, zoneId);
  const satisfaction = calculateZoneSatisfaction(state, zoneId);
  const incomeRate = calculateZoneIncomeRate(state, zoneId);

  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  const handlePress = () => {
    if (isUnlocked) {
      Haptics.onButtonTap();
      onPress();
    } else {
      // Try to unlock
      if (state.economy.coins >= zone.board.unlockCost) {
        dispatch({ type: 'UNLOCK_ZONE', zoneId });
        Haptics.onZoneUnlock();
      } else {
        Haptics.onError();
      }
    }
  };

  const canUnlock = !isUnlocked && state.economy.coins >= zone.board.unlockCost;

  return (
    <TouchableOpacity
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.9}
    >
      <Animated.View
        style={[
          styles.container,
          !isUnlocked && styles.containerLocked,
          animatedStyle,
        ]}
      >
        <View style={styles.header}>
          <Text style={styles.emoji}>{zone.emoji}</Text>
          <View style={styles.titleContainer}>
            <Text style={styles.name}>{zone.name}</Text>
            <Text style={styles.description} numberOfLines={1}>
              {zone.description}
            </Text>
          </View>
        </View>

        {isUnlocked ? (
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statIcon}>🦁</Text>
              <Text style={styles.statValue}>{animals.length}</Text>
              <Text style={styles.statLabel}>Animals</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statIcon}>😊</Text>
              <Text style={styles.statValue}>{satisfaction}</Text>
              <Text style={styles.statLabel}>Satisfaction</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statIcon}>🪙</Text>
              <Text style={styles.statValue}>+{incomeRate}</Text>
              <Text style={styles.statLabel}>/5s</Text>
            </View>
          </View>
        ) : (
          <View style={styles.lockedContainer}>
            <Text style={styles.lockedIcon}>🔒</Text>
            <View style={styles.lockedInfo}>
              <Text style={styles.lockedText}>Locked</Text>
              <Text style={styles.unlockCost}>
                {zone.board.unlockCost.toLocaleString()} coins
              </Text>
            </View>
            {canUnlock && (
              <View style={styles.unlockButton}>
                <Text style={styles.unlockButtonText}>Unlock!</Text>
              </View>
            )}
          </View>
        )}

        {isUnlocked && (
          <View style={styles.footer}>
            <Text style={styles.footerText}>Tap to enter</Text>
            <Text style={styles.footerArrow}>→</Text>
          </View>
        )}
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  containerLocked: {
    backgroundColor: '#f8f9fa',
    borderColor: '#e9ecef',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  emoji: {
    fontSize: 48,
    marginRight: 12,
  },
  titleContainer: {
    flex: 1,
  },
  name: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  description: {
    fontSize: 12,
    color: '#666',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  statItem: {
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 18,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 10,
    color: '#888',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#e9ecef',
  },
  lockedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#e9ecef',
    borderRadius: 12,
  },
  lockedIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  lockedInfo: {
    flex: 1,
  },
  lockedText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
  },
  unlockCost: {
    fontSize: 12,
    color: '#888',
  },
  unlockButton: {
    backgroundColor: '#28a745',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  unlockButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#888',
  },
  footerArrow: {
    fontSize: 16,
    color: '#007bff',
  },
});
