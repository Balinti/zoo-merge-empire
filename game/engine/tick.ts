import { GameState, GameAction, INCOME_COLLECT_INTERVAL_MS } from '../state/types';
import { gameReducer } from './reducer';
import { calculateIncomeRate } from './selectors';

// Process a game tick - called periodically during active play
export function processTick(state: GameState, timestamp: number): GameState {
  let newState = gameReducer(state, { type: 'TICK', timestamp });

  // Auto-collect income at intervals
  const timeSinceLastCollection = timestamp - newState.economy.lastCollectedAt;

  if (timeSinceLastCollection >= INCOME_COLLECT_INTERVAL_MS) {
    // Calculate how many collection intervals have passed
    const intervals = Math.floor(timeSinceLastCollection / INCOME_COLLECT_INTERVAL_MS);

    if (intervals > 0) {
      newState = gameReducer(newState, { type: 'COLLECT_INCOME' });
    }
  }

  // Update contract progress for satisfaction goals
  const currentSatisfaction = calculateTotalSatisfactionForContracts(newState);
  newState.contracts = newState.contracts.map(contract => {
    const newContract = { ...contract };
    contract.goals.forEach((goal, index) => {
      if (goal.type === 'reach_satisfaction') {
        newContract.progress[index] = currentSatisfaction;
        if (currentSatisfaction >= goal.target && !newContract.completed) {
          newContract.completed = true;
        }
      }
    });
    return newContract;
  });

  return newState;
}

// Simple satisfaction calculation for contracts (avoid circular import)
function calculateTotalSatisfactionForContracts(state: GameState): number {
  let total = 0;

  Object.values(state.entities).forEach(entity => {
    if (entity.type === 'animal' && (entity as any).zoneId) {
      // Simple satisfaction calculation
      const species = require('../state/types').SPECIES[(entity as any).speciesId];
      if (species) {
        const tierMult = require('../state/types').TIER_MULTIPLIERS[(entity as any).tier] || 1;
        total += species.baseSatisfaction * tierMult;
      }
    }
  });

  return Math.floor(total);
}

// Create a tick action for the game loop
export function createTickAction(timestamp: number): GameAction {
  return { type: 'TICK', timestamp };
}

// Calculate time until next crate is ready
export function getNextCrateReadyTime(state: GameState): number | null {
  const pendingCrates = state.crates.filter(c => c.readyAt > Date.now());

  if (pendingCrates.length === 0) return null;

  const nextReady = Math.min(...pendingCrates.map(c => c.readyAt));
  return nextReady - Date.now();
}

// Format time remaining as string
export function formatTimeRemaining(ms: number): string {
  if (ms <= 0) return 'Ready!';

  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  } else {
    return `${seconds}s`;
  }
}
