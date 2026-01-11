import React from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Modal,
  Dimensions,
} from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { useGame } from './GameContext';
import { formatOfflineDuration, shouldShowOfflineSummary } from '../game/engine/offline';
import { isRewardedAdAvailable, requestOfflineBonusAd } from '../lib/ads';
import * as Haptics from '../lib/haptics';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export function OfflineSummaryModal() {
  const { state, dispatch } = useGame();
  const { offlineSummary } = state;

  if (!shouldShowOfflineSummary(offlineSummary)) {
    return null;
  }

  const handleDismiss = () => {
    dispatch({ type: 'DISMISS_OFFLINE_SUMMARY' });
    Haptics.onButtonTap();
  };

  const handleWatchAd = async () => {
    const result = await requestOfflineBonusAd();
    if (result.rewarded && offlineSummary) {
      // Double the offline earnings
      dispatch({
        type: 'APPLY_OFFLINE_GAINS',
        summary: {
          ...offlineSummary,
          coinsEarned: offlineSummary.coinsEarned * 2,
          bonusApplied: offlineSummary.bonusApplied * 2,
        },
      });
      Haptics.successNotification();
    }
    handleDismiss();
  };

  return (
    <Modal
      visible={true}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <Animated.View
          entering={SlideInDown.springify()}
          style={styles.container}
        >
          <View style={styles.header}>
            <Text style={styles.welcomeText}>Welcome Back!</Text>
            <Text style={styles.subtitle}>
              Your zoo has been busy while you were away
            </Text>
          </View>

          <View style={styles.summaryContainer}>
            <View style={styles.durationBadge}>
              <Text style={styles.durationIcon}>⏰</Text>
              <Text style={styles.durationText}>
                {formatOfflineDuration(offlineSummary!.duration)}
              </Text>
            </View>

            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statIcon}>🪙</Text>
                <Text style={styles.statValue}>
                  +{offlineSummary!.coinsEarned.toLocaleString()}
                </Text>
                <Text style={styles.statLabel}>Coins Earned</Text>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.statItem}>
                <Text style={styles.statIcon}>😊</Text>
                <Text style={styles.statValue}>
                  {offlineSummary!.satisfactionAverage}
                </Text>
                <Text style={styles.statLabel}>Avg Satisfaction</Text>
              </View>
            </View>

            {offlineSummary!.bonusApplied > 1 && (
              <View style={styles.bonusContainer}>
                <Text style={styles.bonusIcon}>✨</Text>
                <Text style={styles.bonusText}>
                  {Math.round((offlineSummary!.bonusApplied - 1) * 100)}% bonus from nocturnal animals!
                </Text>
              </View>
            )}

            <View style={styles.staffFocusInfo}>
              <Text style={styles.staffFocusLabel}>Staff Focus:</Text>
              <Text style={styles.staffFocusValue}>
                {getStaffFocusEmoji(offlineSummary!.staffFocus)} {offlineSummary!.staffFocus}
              </Text>
            </View>
          </View>

          <View style={styles.actions}>
            {isRewardedAdAvailable() && (
              <TouchableOpacity style={styles.adButton} onPress={handleWatchAd}>
                <Text style={styles.adButtonIcon}>🎬</Text>
                <Text style={styles.adButtonText}>Watch ad to 2x earnings!</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity style={styles.collectButton} onPress={handleDismiss}>
              <Text style={styles.collectButtonText}>
                Collect +{offlineSummary!.coinsEarned.toLocaleString()} 🪙
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

function getStaffFocusEmoji(focus: string): string {
  switch (focus) {
    case 'income': return '💰';
    case 'satisfaction': return '😊';
    case 'breeding': return '🥚';
    default: return '⚖️';
  }
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    width: SCREEN_WIDTH - 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  summaryContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 16,
    backgroundColor: '#e9ecef',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignSelf: 'center',
  },
  durationIcon: {
    fontSize: 16,
  },
  durationText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#495057',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 28,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#28a745',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  statDivider: {
    width: 1,
    height: 60,
    backgroundColor: '#dee2e6',
  },
  bonusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fff3cd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  bonusIcon: {
    fontSize: 18,
  },
  bonusText: {
    fontSize: 13,
    color: '#856404',
    fontWeight: '500',
  },
  staffFocusInfo: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  staffFocusLabel: {
    fontSize: 12,
    color: '#888',
  },
  staffFocusValue: {
    fontSize: 12,
    fontWeight: '500',
    color: '#495057',
    textTransform: 'capitalize',
  },
  actions: {
    gap: 12,
  },
  adButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#ffc107',
    borderRadius: 12,
    paddingVertical: 14,
  },
  adButtonIcon: {
    fontSize: 20,
  },
  adButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  collectButton: {
    backgroundColor: '#28a745',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  collectButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
});
