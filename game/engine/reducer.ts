import { v4 as uuidv4 } from 'uuid';
import {
  GameState,
  GameAction,
  Animal,
  EntityType,
  Position,
  ZoneId,
  TraitKey,
  SPECIES,
  TRAITS,
  TIER_MULTIPLIERS,
  Zone,
} from '../state/types';
import { createNewCrate } from '../state/initialState';

// Helper to deep clone state portions
function cloneDeep<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

// Get list of unlocked zone IDs
function getUnlockedZones(state: GameState): ZoneId[] {
  return Object.values(state.zones)
    .filter((zone: Zone) => zone.board.unlocked)
    .map((zone: Zone) => zone.id);
}

// Get random traits for draft
function getRandomTraits(count: number, excludeTraits: TraitKey[] = []): TraitKey[] {
  const availableTraits = Object.values(TraitKey).filter(t => !excludeTraits.includes(t));
  const shuffled = [...availableTraits].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

// Create a new animal entity
function createAnimal(speciesId: string, tier: number, traits: TraitKey[] = []): Animal {
  return {
    id: uuidv4(),
    type: EntityType.ANIMAL,
    speciesId,
    tier,
    traits,
    zoneId: null,
    position: null,
    createdAt: Date.now(),
  };
}

// Check if two animals can merge
function canMerge(animal1: Animal, animal2: Animal): boolean {
  if (animal1.speciesId !== animal2.speciesId) return false;
  if (animal1.tier !== animal2.tier) return false;
  const species = SPECIES[animal1.speciesId];
  if (!species || animal1.tier >= species.maxTier) return false;
  return true;
}

// Update collection when discovering a variant
function updateCollection(
  state: GameState,
  speciesId: string,
  tier: number,
  traitKey: TraitKey | null
): GameState {
  const newState = cloneDeep(state);
  const collection = newState.collections[speciesId];
  if (!collection) return state;

  const variant = collection.variants.find(
    v => v.tier === tier && v.traitKey === traitKey
  );

  if (variant && !variant.discovered) {
    variant.discovered = true;
    variant.discoveredAt = Date.now();

    // Check if set is complete
    const allDiscovered = collection.variants.every(v => v.discovered);
    if (allDiscovered) {
      collection.completed = true;
    }
  }

  return newState;
}

// Main reducer function
export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'HYDRATE': {
      return action.state;
    }

    case 'OPEN_CRATE': {
      const crateIndex = state.crates.findIndex(c => c.id === action.crateId);
      if (crateIndex === -1) return state;

      const crate = state.crates[crateIndex];
      const now = Date.now();

      // Can't open if not ready
      if (crate.readyAt > now) return state;

      // Create new animal from crate contents
      const animal = createAnimal(crate.contents.speciesId, crate.contents.tier);

      const newState = cloneDeep(state);

      // Remove the crate
      newState.crates.splice(crateIndex, 1);

      // Add animal to entities and holding area
      newState.entities[animal.id] = animal;
      newState.holdingArea.push(animal.id);

      // Update collection
      return updateCollection(newState, animal.speciesId, animal.tier, null);
    }

    case 'SPAWN_ANIMAL_TO_HOLDING': {
      const animal = createAnimal(action.speciesId, action.tier);
      const newState = cloneDeep(state);

      newState.entities[animal.id] = animal;
      newState.holdingArea.push(animal.id);

      return updateCollection(newState, animal.speciesId, animal.tier, null);
    }

    case 'PLACE_FROM_HOLDING_TO_CELL': {
      const { animalId, zoneId, position } = action;

      // Verify animal is in holding area
      if (!state.holdingArea.includes(animalId)) return state;

      // Verify zone is unlocked
      const zone = state.zones[zoneId];
      if (!zone || !zone.board.unlocked) return state;

      // Verify cell is valid and empty
      const cell = zone.board.cells[position.y]?.[position.x];
      if (!cell || cell.entityId !== null) return state;

      const newState = cloneDeep(state);
      const animal = newState.entities[animalId] as Animal;

      // Update animal position
      animal.zoneId = zoneId;
      animal.position = position;

      // Update cell
      newState.zones[zoneId].board.cells[position.y][position.x].entityId = animalId;

      // Remove from holding area
      newState.holdingArea = newState.holdingArea.filter(id => id !== animalId);

      return newState;
    }

    case 'MOVE_ENTITY': {
      const { entityId, toPosition } = action;
      const entity = state.entities[entityId] as Animal;

      if (!entity || entity.type !== EntityType.ANIMAL) return state;
      if (!entity.zoneId || !entity.position) return state;

      const zone = state.zones[entity.zoneId];
      if (!zone) return state;

      // Verify target cell is valid and empty
      const targetCell = zone.board.cells[toPosition.y]?.[toPosition.x];
      if (!targetCell || targetCell.entityId !== null) return state;

      const newState = cloneDeep(state);
      const newEntity = newState.entities[entityId] as Animal;
      const currentPos = newEntity.position!;

      // Clear old cell
      newState.zones[entity.zoneId].board.cells[currentPos.y][currentPos.x].entityId = null;

      // Update new cell
      newState.zones[entity.zoneId].board.cells[toPosition.y][toPosition.x].entityId = entityId;

      // Update entity position
      newEntity.position = toPosition;

      return newState;
    }

    case 'MERGE_ANIMALS': {
      const { sourceId, targetId } = action;

      const source = state.entities[sourceId] as Animal;
      const target = state.entities[targetId] as Animal;

      if (!source || !target) return state;
      if (!canMerge(source, target)) return state;

      const newState = cloneDeep(state);

      // Create merged animal with higher tier
      const species = SPECIES[source.speciesId];
      const newTier = source.tier + 1;

      // Combined traits (keep unique)
      const combinedTraits = [...new Set([...source.traits, ...target.traits])];

      // Update target to become the merged animal
      const mergedAnimal = newState.entities[targetId] as Animal;
      mergedAnimal.tier = newTier;
      mergedAnimal.traits = combinedTraits;
      mergedAnimal.createdAt = Date.now();

      // If source was on board, clear its cell
      if (source.zoneId && source.position) {
        newState.zones[source.zoneId].board.cells[source.position.y][source.position.x].entityId = null;
      }

      // If source was in holding area, remove it
      newState.holdingArea = newState.holdingArea.filter(id => id !== sourceId);

      // Remove source entity
      delete newState.entities[sourceId];

      // Update contract progress for merges
      newState.contracts = newState.contracts.map(contract => {
        const newContract = { ...contract };
        contract.goals.forEach((goal, index) => {
          if (goal.type === 'merge_animals') {
            newContract.progress[index] = (newContract.progress[index] || 0) + 1;
            if (newContract.progress[index] >= goal.target) {
              newContract.completed = true;
            }
          }
        });
        return newContract;
      });

      // Start trait draft
      const traitOptions = getRandomTraits(2, mergedAnimal.traits);
      newState.traitDraft = {
        active: true,
        animalId: targetId,
        options: traitOptions,
        canReroll: true,
      };

      // Update collection
      const primaryTrait = mergedAnimal.traits[0] || null;
      return updateCollection(newState, mergedAnimal.speciesId, mergedAnimal.tier, primaryTrait);
    }

    case 'TRAIT_DRAFT_START': {
      return {
        ...state,
        traitDraft: {
          active: true,
          animalId: action.animalId,
          options: action.options,
          canReroll: true,
        },
      };
    }

    case 'TRAIT_DRAFT_PICK': {
      if (!state.traitDraft.active || !state.traitDraft.animalId) return state;

      const { traitKey } = action;
      if (!state.traitDraft.options.includes(traitKey)) return state;

      const newState = cloneDeep(state);
      const animal = newState.entities[state.traitDraft.animalId] as Animal;

      if (animal) {
        animal.traits = [...animal.traits, traitKey];

        // Update collection with new trait
        updateCollection(newState, animal.speciesId, animal.tier, traitKey);
      }

      newState.traitDraft = {
        active: false,
        animalId: null,
        options: [],
        canReroll: true,
      };

      return newState;
    }

    case 'TRAIT_DRAFT_REROLL': {
      if (!state.traitDraft.active || !state.traitDraft.canReroll) return state;

      const animal = state.entities[state.traitDraft.animalId!] as Animal;
      const currentOptions = state.traitDraft.options;

      // Get new options (3 instead of 2 as reward)
      const newOptions = getRandomTraits(3, [...(animal?.traits || []), ...currentOptions]);

      return {
        ...state,
        traitDraft: {
          ...state.traitDraft,
          options: newOptions,
          canReroll: false, // Can only reroll once
        },
      };
    }

    case 'COLLECT_INCOME': {
      const newState = cloneDeep(state);
      const now = Date.now();

      // Calculate income from all placed animals
      let totalIncome = 0;
      Object.values(newState.entities).forEach(entity => {
        if (entity.type === EntityType.ANIMAL && (entity as Animal).zoneId) {
          const animal = entity as Animal;
          const species = SPECIES[animal.speciesId];
          if (species) {
            let income = species.baseIncome * (TIER_MULTIPLIERS[animal.tier] || 1);

            // Apply trait multipliers
            animal.traits.forEach(traitKey => {
              const trait = TRAITS[traitKey];
              if (trait) {
                income *= trait.incomeMultiplier;
              }
            });

            totalIncome += income;
          }
        }
      });

      newState.economy.coins += Math.floor(totalIncome);
      newState.economy.totalCoinsEarned += Math.floor(totalIncome);
      newState.economy.lastCollectedAt = now;

      // Update contract progress for coin collection
      newState.contracts = newState.contracts.map(contract => {
        const newContract = { ...contract };
        contract.goals.forEach((goal, index) => {
          if (goal.type === 'collect_coins') {
            newContract.progress[index] = (newContract.progress[index] || 0) + Math.floor(totalIncome);
            if (newContract.progress[index] >= goal.target) {
              newContract.completed = true;
            }
          }
        });
        return newContract;
      });

      return newState;
    }

    case 'COMPLETE_CONTRACT': {
      const newState = cloneDeep(state);
      const contract = newState.contracts.find(c => c.id === action.contractId);
      if (contract) {
        contract.completed = true;
      }
      return newState;
    }

    case 'CLAIM_CONTRACT_REWARD': {
      const newState = cloneDeep(state);
      const contract = newState.contracts.find(c => c.id === action.contractId);

      if (!contract || !contract.completed || contract.claimed) return state;

      // Grant rewards
      newState.economy.coins += contract.reward.coins;
      newState.economy.gems += contract.reward.gems;

      // Add crates with species from unlocked zones
      const unlockedZones = getUnlockedZones(newState);
      for (let i = 0; i < contract.reward.crates; i++) {
        newState.crates.push(createNewCrate(contract.tier, unlockedZones));
      }

      contract.claimed = true;

      // Increment games played (treating contract completion as a "game played")
      newState.meta.gamesPlayed += 1;

      return newState;
    }

    case 'SET_STAFF_FOCUS': {
      return {
        ...state,
        meta: {
          ...state.meta,
          staffFocus: action.focus,
        },
      };
    }

    case 'SELECT_ENTITY': {
      return {
        ...state,
        selectedEntityId: action.entityId,
      };
    }

    case 'SET_ACTIVE_ZONE': {
      if (!state.zones[action.zoneId]?.board.unlocked) return state;
      return {
        ...state,
        activeZoneId: action.zoneId,
      };
    }

    case 'UNLOCK_ZONE': {
      const zone = state.zones[action.zoneId];
      if (!zone || zone.board.unlocked) return state;
      if (state.economy.coins < zone.board.unlockCost) return state;

      const newState = cloneDeep(state);
      newState.economy.coins -= zone.board.unlockCost;
      newState.zones[action.zoneId].board.unlocked = true;

      return newState;
    }

    case 'ADD_CRATE': {
      const newState = cloneDeep(state);
      const unlockedZones = getUnlockedZones(newState);
      newState.crates.push(createNewCrate(action.tier, unlockedZones));
      return newState;
    }

    case 'UPDATE_SETTINGS': {
      return {
        ...state,
        settings: {
          ...state.settings,
          ...action.settings,
        },
      };
    }

    case 'TICK': {
      const newState = cloneDeep(state);
      newState.meta.lastActiveAt = action.timestamp;
      newState.meta.localRevision += 1;

      // Check for expired contracts
      const now = action.timestamp;
      newState.contracts = newState.contracts.map(contract => {
        if (contract.expiresAt < now && !contract.claimed) {
          return { ...contract, completed: false, claimed: true }; // Expire unclaimed
        }
        return contract;
      });

      return newState;
    }

    case 'APPLY_OFFLINE_GAINS': {
      const newState = cloneDeep(state);
      newState.economy.coins += action.summary.coinsEarned;
      newState.economy.totalCoinsEarned += action.summary.coinsEarned;
      newState.offlineSummary = action.summary;
      return newState;
    }

    case 'DISMISS_OFFLINE_SUMMARY': {
      return {
        ...state,
        offlineSummary: null,
      };
    }

    case 'GENERATE_DAILY_CONTRACTS': {
      const newState = cloneDeep(state);
      const now = Date.now();
      const dayEnd = new Date();
      dayEnd.setHours(23, 59, 59, 999);

      // Remove old completed/claimed contracts
      newState.contracts = newState.contracts.filter(c => !c.claimed || c.expiresAt > now);

      // Generate new contracts if needed
      if (newState.contracts.length < 3) {
        const contractTemplates = [
          {
            name: 'Daily Earnings',
            description: 'Collect coins from your zoo',
            tier: 1,
            goals: [{ type: 'collect_coins' as const, target: 100 + Math.floor(Math.random() * 100) }],
            reward: { coins: 50, gems: 1, crates: 1 },
          },
          {
            name: 'Merge Master',
            description: 'Merge animals to create higher tiers',
            tier: 1,
            goals: [{ type: 'merge_animals' as const, target: 2 + Math.floor(Math.random() * 3) }],
            reward: { coins: 75, gems: 2, crates: 0 },
          },
          {
            name: 'Happy Animals',
            description: 'Reach total satisfaction milestone',
            tier: 2,
            goals: [{ type: 'reach_satisfaction' as const, target: 50 + Math.floor(Math.random() * 50) }],
            reward: { coins: 150, gems: 5, crates: 2 },
          },
        ];

        while (newState.contracts.length < 3) {
          const template = contractTemplates[newState.contracts.length];
          newState.contracts.push({
            id: uuidv4(),
            ...template,
            progress: template.goals.map(() => 0),
            expiresAt: dayEnd.getTime(),
            completed: false,
            claimed: false,
          });
        }
      }

      return newState;
    }

    case 'INCREMENT_GAMES_PLAYED': {
      return {
        ...state,
        meta: {
          ...state.meta,
          gamesPlayed: state.meta.gamesPlayed + 1,
        },
      };
    }

    case 'SET_USER': {
      return {
        ...state,
        meta: {
          ...state.meta,
          userId: action.userId,
          isAnonymous: action.isAnonymous,
        },
      };
    }

    case 'MARK_SIGNUP_PROMPT_SHOWN': {
      return {
        ...state,
        meta: {
          ...state.meta,
          hasShownSignupPrompt: true,
        },
      };
    }

    default:
      return state;
  }
}
