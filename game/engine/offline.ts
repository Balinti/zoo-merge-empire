import {
  GameState,
  OfflineSummary,
  OFFLINE_MAX_HOURS,
  STAFF_FOCUS_MULTIPLIERS,
  TraitKey,
} from '../state/types';
import { calculateIncomeRate, calculateTotalSatisfaction } from './selectors';

// Calculate offline gains when returning to the game
export function calculateOfflineGains(state: GameState, returnTimestamp: number): OfflineSummary {
  const lastActive = state.meta.lastActiveAt;
  const offlineMs = returnTimestamp - lastActive;
  const offlineSeconds = Math.floor(offlineMs / 1000);

  // Cap offline time
  const maxOfflineSeconds = OFFLINE_MAX_HOURS * 60 * 60;
  const cappedOfflineSeconds = Math.min(offlineSeconds, maxOfflineSeconds);

  // If offline for less than 30 seconds, no offline gains
  if (cappedOfflineSeconds < 30) {
    return {
      duration: 0,
      coinsEarned: 0,
      satisfactionAverage: calculateTotalSatisfaction(state),
      staffFocus: state.meta.staffFocus,
      bonusApplied: 1,
    };
  }

  // Calculate base income rate (per 5 seconds)
  const baseIncomeRate = calculateIncomeRate(state);

  // Calculate how many 5-second intervals passed
  const intervals = Math.floor(cappedOfflineSeconds / 5);

  // Base offline income (reduced efficiency - 50% of active play)
  const offlineEfficiency = 0.5;
  let coinsEarned = Math.floor(baseIncomeRate * intervals * offlineEfficiency);

  // Apply staff focus multiplier
  const focusMultiplier = STAFF_FOCUS_MULTIPLIERS[state.meta.staffFocus].income;
  coinsEarned = Math.floor(coinsEarned * focusMultiplier);

  // Apply nocturnal trait bonus (animals with nocturnal trait earn extra offline)
  let nocturnalBonus = 1.0;
  Object.values(state.entities).forEach(entity => {
    if (entity.type === 'animal' && (entity as any).traits?.includes(TraitKey.NOCTURNAL)) {
      nocturnalBonus += 0.05; // 5% bonus per nocturnal animal
    }
  });
  nocturnalBonus = Math.min(nocturnalBonus, 2.0); // Cap at 100% bonus
  coinsEarned = Math.floor(coinsEarned * nocturnalBonus);

  const satisfaction = calculateTotalSatisfaction(state);

  return {
    duration: cappedOfflineSeconds,
    coinsEarned,
    satisfactionAverage: satisfaction,
    staffFocus: state.meta.staffFocus,
    bonusApplied: nocturnalBonus,
  };
}

// Format offline duration for display
export function formatOfflineDuration(seconds: number): string {
  if (seconds < 60) {
    return `${seconds} seconds`;
  }

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (remainingMinutes === 0) {
    return `${hours} hour${hours !== 1 ? 's' : ''}`;
  }

  return `${hours}h ${remainingMinutes}m`;
}

// Check if we should show offline summary
export function shouldShowOfflineSummary(offlineSummary: OfflineSummary | null): boolean {
  if (!offlineSummary) return false;

  // Show if offline for at least 1 minute and earned something
  return offlineSummary.duration >= 60 && offlineSummary.coinsEarned > 0;
}

// Apply bonus from watching ad (doubles offline earnings)
export function applyOfflineAdBonus(summary: OfflineSummary): OfflineSummary {
  return {
    ...summary,
    coinsEarned: summary.coinsEarned * 2,
    bonusApplied: summary.bonusApplied * 2,
  };
}
