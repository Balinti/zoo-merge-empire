// Zoo Merge Empire - Game State Types

// ============ ENUMS ============

export enum ZoneId {
  SAVANNAH = 'savannah',
  ARCTIC = 'arctic',
  JUNGLE = 'jungle',
  AQUARIUM = 'aquarium',
}

export enum TraitKey {
  // Positive traits
  SOCIAL = 'social',           // Likes same species nearby
  HARDY = 'hardy',             // Less affected by biome mismatch
  PHOTOGENIC = 'photogenic',   // Extra income from visitors
  EFFICIENT = 'efficient',     // Reduced food cost
  CHARISMATIC = 'charismatic', // Bonus satisfaction
  NOCTURNAL = 'nocturnal',     // Night income bonus
  PLAYFUL = 'playful',         // Adjacency bonus with items
  RARE = 'rare',               // Collection bonus

  // Negative/neutral traits
  SHY = 'shy',                 // Dislikes many neighbors
  TERRITORIAL = 'territorial', // Dislikes same species nearby
  HUNGRY = 'hungry',           // Increased food cost
  AGGRESSIVE = 'aggressive',   // Compatibility penalty with prey
}

export enum StaffFocus {
  BALANCED = 'balanced',
  INCOME = 'income',
  SATISFACTION = 'satisfaction',
  BREEDING = 'breeding',
}

export enum EntityType {
  ANIMAL = 'animal',
  ITEM = 'item',
  FACILITY = 'facility',
}

// ============ SPECIES DATA ============

export interface SpeciesDefinition {
  id: string;
  name: string;
  biome: ZoneId;
  maxTier: number;
  baseIncome: number;
  baseSatisfaction: number;
  diet: 'herbivore' | 'carnivore' | 'omnivore';
  emoji: string; // Placeholder visual
}

export const SPECIES: Record<string, SpeciesDefinition> = {
  // Savannah animals
  lion: { id: 'lion', name: 'Lion', biome: ZoneId.SAVANNAH, maxTier: 5, baseIncome: 15, baseSatisfaction: 20, diet: 'carnivore', emoji: '🦁' },
  elephant: { id: 'elephant', name: 'Elephant', biome: ZoneId.SAVANNAH, maxTier: 5, baseIncome: 20, baseSatisfaction: 25, diet: 'herbivore', emoji: '🐘' },
  giraffe: { id: 'giraffe', name: 'Giraffe', biome: ZoneId.SAVANNAH, maxTier: 5, baseIncome: 12, baseSatisfaction: 18, diet: 'herbivore', emoji: '🦒' },
  zebra: { id: 'zebra', name: 'Zebra', biome: ZoneId.SAVANNAH, maxTier: 5, baseIncome: 8, baseSatisfaction: 15, diet: 'herbivore', emoji: '🦓' },
  rhino: { id: 'rhino', name: 'Rhino', biome: ZoneId.SAVANNAH, maxTier: 5, baseIncome: 18, baseSatisfaction: 22, diet: 'herbivore', emoji: '🦏' },

  // Arctic animals (locked zone)
  polar_bear: { id: 'polar_bear', name: 'Polar Bear', biome: ZoneId.ARCTIC, maxTier: 5, baseIncome: 22, baseSatisfaction: 20, diet: 'carnivore', emoji: '🐻‍❄️' },
  penguin: { id: 'penguin', name: 'Penguin', biome: ZoneId.ARCTIC, maxTier: 5, baseIncome: 10, baseSatisfaction: 18, diet: 'carnivore', emoji: '🐧' },
  seal: { id: 'seal', name: 'Seal', biome: ZoneId.ARCTIC, maxTier: 5, baseIncome: 12, baseSatisfaction: 16, diet: 'carnivore', emoji: '🦭' },

  // Jungle animals (locked zone)
  tiger: { id: 'tiger', name: 'Tiger', biome: ZoneId.JUNGLE, maxTier: 5, baseIncome: 18, baseSatisfaction: 22, diet: 'carnivore', emoji: '🐅' },
  monkey: { id: 'monkey', name: 'Monkey', biome: ZoneId.JUNGLE, maxTier: 5, baseIncome: 8, baseSatisfaction: 14, diet: 'omnivore', emoji: '🐒' },
  parrot: { id: 'parrot', name: 'Parrot', biome: ZoneId.JUNGLE, maxTier: 5, baseIncome: 6, baseSatisfaction: 12, diet: 'herbivore', emoji: '🦜' },

  // Aquarium animals (locked zone)
  dolphin: { id: 'dolphin', name: 'Dolphin', biome: ZoneId.AQUARIUM, maxTier: 5, baseIncome: 25, baseSatisfaction: 30, diet: 'carnivore', emoji: '🐬' },
  shark: { id: 'shark', name: 'Shark', biome: ZoneId.AQUARIUM, maxTier: 5, baseIncome: 30, baseSatisfaction: 18, diet: 'carnivore', emoji: '🦈' },
  turtle: { id: 'turtle', name: 'Turtle', biome: ZoneId.AQUARIUM, maxTier: 5, baseIncome: 10, baseSatisfaction: 20, diet: 'herbivore', emoji: '🐢' },
};

// ============ TRAITS DATA ============

export interface TraitDefinition {
  key: TraitKey;
  name: string;
  description: string;
  rarity: 'common' | 'uncommon' | 'rare';
  incomeMultiplier: number;
  satisfactionMultiplier: number;
  adjacencyEffect?: {
    type: 'same_species' | 'any' | 'items' | 'prey';
    modifier: number;
  };
}

export const TRAITS: Record<TraitKey, TraitDefinition> = {
  [TraitKey.SOCIAL]: {
    key: TraitKey.SOCIAL,
    name: 'Social',
    description: 'Gains bonus satisfaction from same species nearby',
    rarity: 'common',
    incomeMultiplier: 1.0,
    satisfactionMultiplier: 1.0,
    adjacencyEffect: { type: 'same_species', modifier: 5 },
  },
  [TraitKey.HARDY]: {
    key: TraitKey.HARDY,
    name: 'Hardy',
    description: 'Less affected by biome mismatch',
    rarity: 'uncommon',
    incomeMultiplier: 1.0,
    satisfactionMultiplier: 1.2,
  },
  [TraitKey.PHOTOGENIC]: {
    key: TraitKey.PHOTOGENIC,
    name: 'Photogenic',
    description: 'Visitors love taking photos, +20% income',
    rarity: 'uncommon',
    incomeMultiplier: 1.2,
    satisfactionMultiplier: 1.0,
  },
  [TraitKey.EFFICIENT]: {
    key: TraitKey.EFFICIENT,
    name: 'Efficient',
    description: 'Reduced upkeep costs',
    rarity: 'common',
    incomeMultiplier: 1.1,
    satisfactionMultiplier: 1.0,
  },
  [TraitKey.CHARISMATIC]: {
    key: TraitKey.CHARISMATIC,
    name: 'Charismatic',
    description: 'Natural crowd-pleaser, +15% satisfaction',
    rarity: 'rare',
    incomeMultiplier: 1.0,
    satisfactionMultiplier: 1.15,
  },
  [TraitKey.NOCTURNAL]: {
    key: TraitKey.NOCTURNAL,
    name: 'Nocturnal',
    description: 'Bonus income during offline gains',
    rarity: 'uncommon',
    incomeMultiplier: 1.0,
    satisfactionMultiplier: 1.0,
  },
  [TraitKey.PLAYFUL]: {
    key: TraitKey.PLAYFUL,
    name: 'Playful',
    description: 'Extra satisfaction from nearby items',
    rarity: 'common',
    incomeMultiplier: 1.0,
    satisfactionMultiplier: 1.0,
    adjacencyEffect: { type: 'items', modifier: 8 },
  },
  [TraitKey.RARE]: {
    key: TraitKey.RARE,
    name: 'Rare Specimen',
    description: 'Counts extra for collections',
    rarity: 'rare',
    incomeMultiplier: 1.3,
    satisfactionMultiplier: 1.1,
  },
  [TraitKey.SHY]: {
    key: TraitKey.SHY,
    name: 'Shy',
    description: 'Dislikes having more than 2 neighbors',
    rarity: 'common',
    incomeMultiplier: 1.0,
    satisfactionMultiplier: 0.9,
    adjacencyEffect: { type: 'any', modifier: -3 },
  },
  [TraitKey.TERRITORIAL]: {
    key: TraitKey.TERRITORIAL,
    name: 'Territorial',
    description: 'Dislikes same species nearby',
    rarity: 'uncommon',
    incomeMultiplier: 1.15,
    satisfactionMultiplier: 1.0,
    adjacencyEffect: { type: 'same_species', modifier: -5 },
  },
  [TraitKey.HUNGRY]: {
    key: TraitKey.HUNGRY,
    name: 'Hungry',
    description: 'Higher upkeep but faster breeding',
    rarity: 'common',
    incomeMultiplier: 0.9,
    satisfactionMultiplier: 1.0,
  },
  [TraitKey.AGGRESSIVE]: {
    key: TraitKey.AGGRESSIVE,
    name: 'Aggressive',
    description: 'Causes stress to prey animals nearby',
    rarity: 'uncommon',
    incomeMultiplier: 1.1,
    satisfactionMultiplier: 0.95,
    adjacencyEffect: { type: 'prey', modifier: -8 },
  },
};

// ============ ITEM TYPES ============

export interface ItemDefinition {
  id: string;
  name: string;
  description: string;
  emoji: string;
  effect: {
    type: 'adjacency_bonus';
    targetDiet?: 'herbivore' | 'carnivore' | 'omnivore';
    satisfactionBonus: number;
  };
}

export const ITEMS: Record<string, ItemDefinition> = {
  watering_hole: {
    id: 'watering_hole',
    name: 'Watering Hole',
    description: 'Boosts satisfaction of adjacent herbivores',
    emoji: '💧',
    effect: { type: 'adjacency_bonus', targetDiet: 'herbivore', satisfactionBonus: 10 },
  },
  enrichment_toy: {
    id: 'enrichment_toy',
    name: 'Enrichment Toy',
    description: 'Boosts satisfaction of all adjacent animals',
    emoji: '🎾',
    effect: { type: 'adjacency_bonus', satisfactionBonus: 5 },
  },
  shade_tree: {
    id: 'shade_tree',
    name: 'Shade Tree',
    description: 'Provides comfort to nearby animals',
    emoji: '🌳',
    effect: { type: 'adjacency_bonus', satisfactionBonus: 7 },
  },
  feeding_station: {
    id: 'feeding_station',
    name: 'Feeding Station',
    description: 'Carnivores love being near food',
    emoji: '🍖',
    effect: { type: 'adjacency_bonus', targetDiet: 'carnivore', satisfactionBonus: 12 },
  },
};

// ============ ENTITY DEFINITIONS ============

export interface Position {
  x: number;
  y: number;
}

export interface Animal {
  id: string;
  type: EntityType.ANIMAL;
  speciesId: string;
  tier: number;
  traits: TraitKey[];
  zoneId: ZoneId | null; // null = in holding area
  position: Position | null; // null = in holding area
  createdAt: number;
}

export interface Item {
  id: string;
  type: EntityType.ITEM;
  itemId: string;
  zoneId: ZoneId;
  position: Position;
}

export interface Facility {
  id: string;
  type: EntityType.FACILITY;
  facilityId: string;
  level: number;
}

export type Entity = Animal | Item | Facility;

// ============ BOARD & ZONES ============

export interface Cell {
  position: Position;
  entityId: string | null;
}

export interface ZoneBoard {
  zoneId: ZoneId;
  width: number;
  height: number;
  cells: Cell[][];
  unlocked: boolean;
  unlockCost: number;
}

export interface Zone {
  id: ZoneId;
  name: string;
  description: string;
  emoji: string;
  board: ZoneBoard;
}

// ============ ECONOMY ============

export interface Economy {
  coins: number;
  gems: number;
  researchTokens: number;
  totalCoinsEarned: number;
  lastCollectedAt: number;
}

// ============ CRATES ============

export interface Crate {
  id: string;
  tier: number;
  readyAt: number; // timestamp when crate can be opened
  contents: {
    speciesId: string;
    tier: number;
  };
}

// ============ CONTRACTS ============

export interface ContractGoal {
  type: 'collect_coins' | 'merge_animals' | 'reach_satisfaction' | 'collect_species';
  target: number;
  speciesId?: string;
}

export interface Contract {
  id: string;
  name: string;
  description: string;
  tier: number;
  goals: ContractGoal[];
  progress: number[];
  reward: {
    coins: number;
    gems: number;
    crates: number;
  };
  expiresAt: number;
  completed: boolean;
  claimed: boolean;
}

// ============ COLLECTIONS ============

export interface CollectionVariant {
  speciesId: string;
  tier: number;
  traitKey: TraitKey | null;
  discovered: boolean;
  discoveredAt: number | null;
}

export interface CollectionSet {
  speciesId: string;
  variants: CollectionVariant[];
  setBonus: {
    incomeMultiplier: number;
    satisfactionMultiplier: number;
  };
  completed: boolean;
}

// ============ SETTINGS ============

export interface Settings {
  musicVolume: number; // 0-1
  sfxVolume: number; // 0-1
  mute: boolean;
  hapticsEnabled: boolean;
  adsConsent: boolean | null; // null = not asked yet
}

// ============ TRAIT DRAFT ============

export interface TraitDraft {
  active: boolean;
  animalId: string | null;
  options: TraitKey[];
  canReroll: boolean;
}

// ============ OFFLINE SUMMARY ============

export interface OfflineSummary {
  duration: number; // seconds offline
  coinsEarned: number;
  satisfactionAverage: number;
  staffFocus: StaffFocus;
  bonusApplied: number;
}

// ============ META STATE ============

export interface MetaState {
  localRevision: number;
  lastCloudRevision: number;
  pendingOpsQueue: PendingOp[];
  lastActiveAt: number;
  staffFocus: StaffFocus;
  gamesPlayed: number;
  hasShownSignupPrompt: boolean;
  userId: string | null;
  isAnonymous: boolean;
}

export interface PendingOp {
  id: string;
  type: 'achievement_unlock' | 'leaderboard_submit' | 'purchase_record';
  data: Record<string, unknown>;
  createdAt: number;
}

// ============ FULL GAME STATE ============

export interface GameState {
  version: number;
  zones: Record<ZoneId, Zone>;
  entities: Record<string, Entity>;
  holdingArea: string[]; // animal ids
  economy: Economy;
  crates: Crate[];
  contracts: Contract[];
  collections: Record<string, CollectionSet>;
  settings: Settings;
  traitDraft: TraitDraft;
  offlineSummary: OfflineSummary | null;
  meta: MetaState;
  activeZoneId: ZoneId;
  selectedEntityId: string | null;
}

// ============ ACTION TYPES ============

export type GameAction =
  | { type: 'OPEN_CRATE'; crateId: string }
  | { type: 'SPAWN_ANIMAL_TO_HOLDING'; speciesId: string; tier: number }
  | { type: 'PLACE_FROM_HOLDING_TO_CELL'; animalId: string; zoneId: ZoneId; position: Position }
  | { type: 'MOVE_ENTITY'; entityId: string; toPosition: Position }
  | { type: 'MERGE_ANIMALS'; sourceId: string; targetId: string }
  | { type: 'TRAIT_DRAFT_START'; animalId: string; options: TraitKey[] }
  | { type: 'TRAIT_DRAFT_PICK'; traitKey: TraitKey }
  | { type: 'TRAIT_DRAFT_REROLL' }
  | { type: 'COLLECT_INCOME' }
  | { type: 'COMPLETE_CONTRACT'; contractId: string }
  | { type: 'CLAIM_CONTRACT_REWARD'; contractId: string }
  | { type: 'SET_STAFF_FOCUS'; focus: StaffFocus }
  | { type: 'SELECT_ENTITY'; entityId: string | null }
  | { type: 'SET_ACTIVE_ZONE'; zoneId: ZoneId }
  | { type: 'UNLOCK_ZONE'; zoneId: ZoneId }
  | { type: 'ADD_CRATE'; tier: number }
  | { type: 'UPDATE_SETTINGS'; settings: Partial<Settings> }
  | { type: 'TICK'; timestamp: number }
  | { type: 'APPLY_OFFLINE_GAINS'; summary: OfflineSummary }
  | { type: 'DISMISS_OFFLINE_SUMMARY' }
  | { type: 'GENERATE_DAILY_CONTRACTS' }
  | { type: 'INCREMENT_GAMES_PLAYED' }
  | { type: 'SET_USER'; userId: string; isAnonymous: boolean }
  | { type: 'MARK_SIGNUP_PROMPT_SHOWN' }
  | { type: 'HYDRATE'; state: GameState };

// ============ CONSTANTS ============

export const BOARD_WIDTH = 5;
export const BOARD_HEIGHT = 6;

export const TIER_MULTIPLIERS: Record<number, number> = {
  1: 1,
  2: 2.5,
  3: 6,
  4: 15,
  5: 40,
};

export const CRATE_TIMERS: Record<number, number> = {
  1: 30 * 1000,      // 30 seconds
  2: 2 * 60 * 1000,  // 2 minutes
  3: 10 * 60 * 1000, // 10 minutes
  4: 30 * 60 * 1000, // 30 minutes
  5: 60 * 60 * 1000, // 1 hour
};

export const ZONE_UNLOCK_COSTS: Record<ZoneId, number> = {
  [ZoneId.SAVANNAH]: 0,
  [ZoneId.ARCTIC]: 5000,
  [ZoneId.JUNGLE]: 15000,
  [ZoneId.AQUARIUM]: 50000,
};

export const STAFF_FOCUS_MULTIPLIERS: Record<StaffFocus, { income: number; satisfaction: number; breeding: number }> = {
  [StaffFocus.BALANCED]: { income: 1.0, satisfaction: 1.0, breeding: 1.0 },
  [StaffFocus.INCOME]: { income: 1.5, satisfaction: 0.8, breeding: 0.8 },
  [StaffFocus.SATISFACTION]: { income: 0.8, satisfaction: 1.5, breeding: 0.8 },
  [StaffFocus.BREEDING]: { income: 0.8, satisfaction: 0.8, breeding: 1.5 },
};

export const OFFLINE_MAX_HOURS = 8;
export const TICK_INTERVAL_MS = 1000;
export const INCOME_COLLECT_INTERVAL_MS = 5000;
