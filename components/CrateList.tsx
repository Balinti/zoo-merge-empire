import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
  withRepeat,
  withSequence,
} from 'react-native-reanimated';
import { Crate, SPECIES } from '../game/state/types';
import { useGame } from './GameContext';
import { formatTimeRemaining } from '../game/engine/tick';
import * as Haptics from '../lib/haptics';
import * as Audio from '../lib/audio';

interface CrateListProps {
  compact?: boolean;
}

export function CrateList({ compact = false }: CrateListProps) {
  const { state, dispatch } = useGame();
  const { crates } = state;

  const readyCrates = crates.filter(c => c.readyAt <= Date.now());
  const pendingCrates = crates.filter(c => c.readyAt > Date.now());

  const handleOpenCrate = (crateId: string) => {
    dispatch({ type: 'OPEN_CRATE', crateId });
    Haptics.onCrateOpen();
    Audio.playCrateOpenSound();
  };

  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <Text style={styles.compactIcon}>📦</Text>
        <View style={styles.compactInfo}>
          <Text style={styles.compactTitle}>Crates</Text>
          <Text style={styles.compactSubtitle}>
            {readyCrates.length > 0 ? `${readyCrates.length} ready!` : `${pendingCrates.length} pending`}
          </Text>
        </View>
        {readyCrates.length > 0 && (
          <View style={styles.readyBadge}>
            <Text style={styles.readyBadgeText}>{readyCrates.length}</Text>
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Crates</Text>
        <Text style={styles.count}>{crates.length} total</Text>
      </View>

      {crates.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📭</Text>
          <Text style={styles.emptyText}>No crates available</Text>
          <Text style={styles.emptyHint}>Complete contracts to earn crates!</Text>
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {readyCrates.map((crate) => (
            <CrateCard
              key={crate.id}
              crate={crate}
              isReady
              onOpen={() => handleOpenCrate(crate.id)}
            />
          ))}
          {pendingCrates.map((crate) => (
            <CrateCard
              key={crate.id}
              crate={crate}
              isReady={false}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

interface CrateCardProps {
  crate: Crate;
  isReady: boolean;
  onOpen?: () => void;
}

function CrateCard({ crate, isReady, onOpen }: CrateCardProps) {
  const [timeRemaining, setTimeRemaining] = useState('');
  const scale = useSharedValue(1);
  const shake = useSharedValue(0);

  // Shake animation for ready crates
  useEffect(() => {
    if (isReady) {
      shake.value = withRepeat(
        withSequence(
          withSpring(-3, { damping: 5 }),
          withSpring(3, { damping: 5 }),
          withSpring(0, { damping: 5 })
        ),
        -1,
        true
      );
    }
  }, [isReady]);

  // Update timer
  useEffect(() => {
    if (!isReady) {
      const update = () => {
        const remaining = crate.readyAt - Date.now();
        setTimeRemaining(formatTimeRemaining(remaining));
      };
      update();
      const interval = setInterval(update, 1000);
      return () => clearInterval(interval);
    }
  }, [isReady, crate.readyAt]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { rotate: `${shake.value}deg` },
    ],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  const species = SPECIES[crate.contents.speciesId];

  const getTierColor = () => {
    switch (crate.tier) {
      case 1: return '#28a745';
      case 2: return '#17a2b8';
      case 3: return '#007bff';
      case 4: return '#9c27b0';
      case 5: return '#ffc107';
      default: return '#666';
    }
  };

  return (
    <TouchableOpacity
      onPress={onOpen}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.9}
      disabled={!isReady}
    >
      <Animated.View
        style={[
          styles.crateCard,
          isReady && styles.crateCardReady,
          animatedStyle,
        ]}
      >
        <View style={[styles.tierBadge, { backgroundColor: getTierColor() }]}>
          <Text style={styles.tierBadgeText}>Tier {crate.tier}</Text>
        </View>

        <Text style={styles.crateEmoji}>📦</Text>

        {isReady ? (
          <View style={styles.readyContainer}>
            <Text style={styles.readyText}>Ready!</Text>
            <Text style={styles.tapHint}>Tap to open</Text>
          </View>
        ) : (
          <View style={styles.timerContainer}>
            <Text style={styles.timerIcon}>⏳</Text>
            <Text style={styles.timerText}>{timeRemaining}</Text>
          </View>
        )}

        <View style={styles.previewContainer}>
          <Text style={styles.previewLabel}>Contains:</Text>
          <Text style={styles.previewEmoji}>{species?.emoji || '❓'}</Text>
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 12,
    gap: 12,
  },
  compactIcon: {
    fontSize: 24,
  },
  compactInfo: {
    flex: 1,
  },
  compactTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  compactSubtitle: {
    fontSize: 12,
    color: '#666',
  },
  readyBadge: {
    backgroundColor: '#28a745',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  readyBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  count: {
    fontSize: 12,
    color: '#888',
  },
  emptyState: {
    alignItems: 'center',
    padding: 20,
  },
  emptyIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  emptyHint: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  scrollContent: {
    paddingHorizontal: 12,
    gap: 12,
  },
  crateCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 12,
    width: 100,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  crateCardReady: {
    borderColor: '#28a745',
    backgroundColor: '#d4edda',
  },
  tierBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 8,
  },
  tierBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  crateEmoji: {
    fontSize: 36,
    marginBottom: 8,
  },
  readyContainer: {
    alignItems: 'center',
  },
  readyText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#28a745',
  },
  tapHint: {
    fontSize: 10,
    color: '#666',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timerIcon: {
    fontSize: 12,
  },
  timerText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  previewContainer: {
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
    width: '100%',
  },
  previewLabel: {
    fontSize: 9,
    color: '#888',
  },
  previewEmoji: {
    fontSize: 18,
  },
});
