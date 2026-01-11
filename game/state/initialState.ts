import { v4 as uuidv4 } from 'uuid';
import {
  GameState,
  ZoneId,
  Zone,
  ZoneBoard,
  Cell,
  Position,
  Economy,
  Settings,
  TraitDraft,
  MetaState,
  StaffFocus,
  CollectionSet,
  BOARD_WIDTH,
  BOARD_HEIGHT,
  ZONE_UNLOCK_COSTS,
  SPECIES,
  TraitKey,
  Crate,
  Contract,
  Animal,
  EntityType,
} from './types';

function createCell(position: Position): Cell {
  return {
    position,
    entityId: null,
  };
}

function createBoard(zoneId: ZoneId): ZoneBoard {
  const cells: Cell[][] = [];
  for (let y = 0; y < BOARD_HEIGHT; y++) {
    const row: Cell[] = [];
    for (let x = 0; x < BOARD_WIDTH; x++) {
      row.push(createCell({ x, y }));
    }
    cells.push(row);
  }

  return {
    zoneId,
    width: BOARD_WIDTH,
    height: BOARD_HEIGHT,
    cells,
    unlocked: zoneId === ZoneId.SAVANNAH,
    unlockCost: ZONE_UNLOCK_COSTS[zoneId],
  };
}

function createZone(zoneId: ZoneId): Zone {
  const zoneData: Record<ZoneId, { name: string; description: string; emoji: string }> = {
    [ZoneId.SAVANNAH]: {
      name: 'Savannah',
      description: 'The African grasslands, home to lions, elephants, and more',
      emoji: '🌅',
    },
    [ZoneId.ARCTIC]: {
      name: 'Arctic',
      description: 'A frozen wonderland for polar creatures',
      emoji: '❄️',
    },
    [ZoneId.JUNGLE]: {
      name: 'Jungle',
      description: 'A lush tropical paradise teeming with life',
      emoji: '🌴',
    },
    [ZoneId.AQUARIUM]: {
      name: 'Aquarium',
      description: 'An underwater realm of marine wonders',
      emoji: '🌊',
    },
  };

  return {
    id: zoneId,
    ...zoneData[zoneId],
    board: createBoard(zoneId),
  };
}

function createInitialCollections(): Record<string, CollectionSet> {
  const collections: Record<string, CollectionSet> = {};

  Object.values(SPECIES).forEach((species) => {
    const variants = [];
    // Create variants for each tier
    for (let tier = 1; tier <= species.maxTier; tier++) {
      // Base variant (no trait)
      variants.push({
        speciesId: species.id,
        tier,
        traitKey: null,
        discovered: false,
        discoveredAt: null,
      });
      // Variants with rare traits
      if (tier >= 2) {
        [TraitKey.RARE, TraitKey.CHARISMATIC, TraitKey.PHOTOGENIC].forEach((traitKey) => {
          variants.push({
            speciesId: species.id,
            tier,
            traitKey,
            discovered: false,
            discoveredAt: null,
          });
        });
      }
    }

    collections[species.id] = {
      speciesId: species.id,
      variants,
      setBonus: {
        incomeMultiplier: 1.1, // 10% bonus when set complete
        satisfactionMultiplier: 1.1,
      },
      completed: false,
    };
  });

  return collections;
}

function createInitialContracts(): Contract[] {
  const now = Date.now();
  const dayEnd = new Date();
  dayEnd.setHours(23, 59, 59, 999);

  return [
    {
      id: uuidv4(),
      name: 'Daily Earnings',
      description: 'Collect coins from your zoo',
      tier: 1,
      goals: [{ type: 'collect_coins', target: 100 }],
      progress: [0],
      reward: { coins: 50, gems: 1, crates: 1 },
      expiresAt: dayEnd.getTime(),
      completed: false,
      claimed: false,
    },
    {
      id: uuidv4(),
      name: 'Merge Master',
      description: 'Merge animals to create higher tiers',
      tier: 1,
      goals: [{ type: 'merge_animals', target: 3 }],
      progress: [0],
      reward: { coins: 75, gems: 2, crates: 0 },
      expiresAt: dayEnd.getTime(),
      completed: false,
      claimed: false,
    },
    {
      id: uuidv4(),
      name: 'Happy Animals',
      description: 'Reach total satisfaction milestone',
      tier: 2,
      goals: [{ type: 'reach_satisfaction', target: 50 }],
      progress: [0],
      reward: { coins: 150, gems: 5, crates: 2 },
      expiresAt: dayEnd.getTime(),
      completed: false,
      claimed: false,
    },
  ];
}

function createInitialCrates(): Crate[] {
  const now = Date.now();

  // Start with 3 free crates ready to open
  return [
    {
      id: uuidv4(),
      tier: 1,
      readyAt: now,
      contents: {
        speciesId: 'zebra',
        tier: 1,
      },
    },
    {
      id: uuidv4(),
      tier: 1,
      readyAt: now,
      contents: {
        speciesId: 'giraffe',
        tier: 1,
      },
    },
    {
      id: uuidv4(),
      tier: 1,
      readyAt: now,
      contents: {
        speciesId: 'elephant',
        tier: 1,
      },
    },
  ];
}

function createStarterAnimals(): { entities: Record<string, Animal>; holdingArea: string[] } {
  const entities: Record<string, Animal> = {};
  const holdingArea: string[] = [];

  // Create 2 starter zebras so players can immediately try merging
  const starterSpecies = ['zebra', 'zebra', 'lion'];

  starterSpecies.forEach((speciesId) => {
    const animal: Animal = {
      id: uuidv4(),
      type: EntityType.ANIMAL,
      speciesId,
      tier: 1,
      traits: [],
      zoneId: null,
      position: null,
      createdAt: Date.now(),
    };
    entities[animal.id] = animal;
    holdingArea.push(animal.id);
  });

  return { entities, holdingArea };
}

export function createInitialState(): GameState {
  const now = Date.now();

  const zones: Record<ZoneId, Zone> = {
    [ZoneId.SAVANNAH]: createZone(ZoneId.SAVANNAH),
    [ZoneId.ARCTIC]: createZone(ZoneId.ARCTIC),
    [ZoneId.JUNGLE]: createZone(ZoneId.JUNGLE),
    [ZoneId.AQUARIUM]: createZone(ZoneId.AQUARIUM),
  };

  const economy: Economy = {
    coins: 100,
    gems: 5,
    researchTokens: 0,
    totalCoinsEarned: 0,
    lastCollectedAt: now,
  };

  const settings: Settings = {
    musicVolume: 0.7,
    sfxVolume: 1.0,
    mute: false,
    hapticsEnabled: true,
    adsConsent: null,
  };

  const traitDraft: TraitDraft = {
    active: false,
    animalId: null,
    options: [],
    canReroll: true,
  };

  const meta: MetaState = {
    localRevision: 0,
    lastCloudRevision: 0,
    pendingOpsQueue: [],
    lastActiveAt: now,
    staffFocus: StaffFocus.BALANCED,
    gamesPlayed: 0,
    hasShownSignupPrompt: false,
    userId: null,
    isAnonymous: true,
  };

  // Create starter animals so players have something to play with immediately
  const { entities, holdingArea } = createStarterAnimals();

  return {
    version: 1,
    zones,
    entities,
    holdingArea,
    economy,
    crates: createInitialCrates(),
    contracts: createInitialContracts(),
    collections: createInitialCollections(),
    settings,
    traitDraft,
    offlineSummary: null,
    meta,
    activeZoneId: ZoneId.SAVANNAH,
    selectedEntityId: null,
  };
}

export function createNewCrate(tier: number, unlockedZones: ZoneId[] = [ZoneId.SAVANNAH]): Crate {
  const now = Date.now();

  // Get random species from all unlocked zones
  const availableSpecies = Object.values(SPECIES).filter(s => unlockedZones.includes(s.biome));
  const randomSpecies = availableSpecies[Math.floor(Math.random() * availableSpecies.length)];

  // Calculate ready time based on tier
  const timerDurations: Record<number, number> = {
    1: 30 * 1000,      // 30 seconds
    2: 2 * 60 * 1000,  // 2 minutes
    3: 10 * 60 * 1000, // 10 minutes
    4: 30 * 60 * 1000, // 30 minutes
    5: 60 * 60 * 1000, // 1 hour
  };

  return {
    id: uuidv4(),
    tier,
    readyAt: now + (timerDurations[tier] || timerDurations[1]),
    contents: {
      speciesId: randomSpecies.id,
      tier: Math.min(tier, randomSpecies.maxTier),
    },
  };
}
