import React from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Contract } from '../game/state/types';
import { useGame } from './GameContext';
import { getActiveContracts, getClaimableContracts } from '../game/engine/selectors';
import * as Haptics from '../lib/haptics';
import * as Audio from '../lib/audio';

interface ContractPanelProps {
  compact?: boolean;
}

export function ContractPanel({ compact = false }: ContractPanelProps) {
  const { state, dispatch } = useGame();
  const activeContracts = getActiveContracts(state);
  const claimableContracts = getClaimableContracts(state);

  const handleClaimReward = (contractId: string) => {
    dispatch({ type: 'CLAIM_CONTRACT_REWARD', contractId });
    Haptics.onContractComplete();
    Audio.playContractCompleteSound();
  };

  if (compact) {
    const totalActive = activeContracts.length;
    const totalClaimable = claimableContracts.length;

    return (
      <View style={styles.compactContainer}>
        <Text style={styles.compactIcon}>📋</Text>
        <View style={styles.compactInfo}>
          <Text style={styles.compactTitle}>Contracts</Text>
          <Text style={styles.compactSubtitle}>
            {totalClaimable > 0 ? `${totalClaimable} to claim!` : `${totalActive} active`}
          </Text>
        </View>
        {totalClaimable > 0 && (
          <View style={styles.claimableBadge}>
            <Text style={styles.claimableBadgeText}>{totalClaimable}</Text>
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Daily Contracts</Text>
        <TimeRemaining />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {[...claimableContracts, ...activeContracts].map((contract) => (
          <ContractCard
            key={contract.id}
            contract={contract}
            onClaim={() => handleClaimReward(contract.id)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

function TimeRemaining() {
  const [timeLeft, setTimeLeft] = React.useState('');

  React.useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);

      const diff = endOfDay.getTime() - now.getTime();
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      setTimeLeft(`${hours}h ${minutes}m`);
    };

    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <View style={styles.timeContainer}>
      <Text style={styles.timeIcon}>⏰</Text>
      <Text style={styles.timeText}>{timeLeft}</Text>
    </View>
  );
}

interface ContractCardProps {
  contract: Contract;
  onClaim: () => void;
}

function ContractCard({ contract, onClaim }: ContractCardProps) {
  const goal = contract.goals[0];
  const progress = contract.progress[0] || 0;
  const progressPercent = Math.min(100, (progress / goal.target) * 100);

  const getGoalText = () => {
    switch (goal.type) {
      case 'collect_coins':
        return `Collect ${goal.target.toLocaleString()} coins`;
      case 'merge_animals':
        return `Merge ${goal.target} animals`;
      case 'reach_satisfaction':
        return `Reach ${goal.target} satisfaction`;
      case 'collect_species':
        return `Collect ${goal.target} of ${goal.speciesId}`;
      default:
        return 'Complete goal';
    }
  };

  const getTierBadgeColor = () => {
    switch (contract.tier) {
      case 1:
        return '#28a745';
      case 2:
        return '#007bff';
      case 3:
        return '#9c27b0';
      default:
        return '#666';
    }
  };

  return (
    <View style={[styles.contractCard, contract.completed && styles.contractCardCompleted]}>
      <View style={styles.contractHeader}>
        <View style={[styles.tierBadge, { backgroundColor: getTierBadgeColor() }]}>
          <Text style={styles.tierBadgeText}>Tier {contract.tier}</Text>
        </View>
        {contract.completed && !contract.claimed && (
          <View style={styles.completedBadge}>
            <Text style={styles.completedBadgeText}>✓</Text>
          </View>
        )}
      </View>

      <Text style={styles.contractName}>{contract.name}</Text>
      <Text style={styles.contractGoal}>{getGoalText()}</Text>

      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View
            style={[styles.progressFill, { width: `${progressPercent}%` }]}
          />
        </View>
        <Text style={styles.progressText}>
          {progress.toLocaleString()} / {goal.target.toLocaleString()}
        </Text>
      </View>

      <View style={styles.rewardContainer}>
        <Text style={styles.rewardLabel}>Rewards:</Text>
        <View style={styles.rewards}>
          {contract.reward.coins > 0 && (
            <Text style={styles.rewardItem}>🪙{contract.reward.coins}</Text>
          )}
          {contract.reward.gems > 0 && (
            <Text style={styles.rewardItem}>💎{contract.reward.gems}</Text>
          )}
          {contract.reward.crates > 0 && (
            <Text style={styles.rewardItem}>📦{contract.reward.crates}</Text>
          )}
        </View>
      </View>

      {contract.completed && !contract.claimed && (
        <TouchableOpacity style={styles.claimButton} onPress={onClaim}>
          <Text style={styles.claimButtonText}>Claim Reward!</Text>
        </TouchableOpacity>
      )}
    </View>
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
  claimableBadge: {
    backgroundColor: '#28a745',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  claimableBadgeText: {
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
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeIcon: {
    fontSize: 12,
  },
  timeText: {
    fontSize: 12,
    color: '#666',
  },
  scrollContent: {
    paddingHorizontal: 12,
    gap: 12,
  },
  contractCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 12,
    width: 180,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  contractCardCompleted: {
    borderColor: '#28a745',
    backgroundColor: '#d4edda',
  },
  contractHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  tierBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  tierBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  completedBadge: {
    backgroundColor: '#28a745',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  completedBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  contractName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  contractGoal: {
    fontSize: 11,
    color: '#666',
    marginBottom: 8,
  },
  progressContainer: {
    marginBottom: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#e9ecef',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#28a745',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 10,
    color: '#666',
    textAlign: 'right',
  },
  rewardContainer: {
    marginBottom: 8,
  },
  rewardLabel: {
    fontSize: 10,
    color: '#888',
    marginBottom: 4,
  },
  rewards: {
    flexDirection: 'row',
    gap: 8,
  },
  rewardItem: {
    fontSize: 12,
    fontWeight: '500',
  },
  claimButton: {
    backgroundColor: '#28a745',
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  claimButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
