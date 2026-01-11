import {
  GameState,
  Animal,
  Item,
  Entity,
  EntityType,
  ZoneId,
  Position,
  SPECIES,
  TRAITS,
  ITEMS,
  TIER_MULTIPLIERS,
  STAFF_FOCUS_MULTIPLIERS,
  TraitKey,
} from '../state/types';

// Get all animals in the game
export function getAllAnimals(state: GameState): Animal[] {
  return Object.values(state.entities).filter(
    (e): e is Animal => e.type === EntityType.ANIMAL
  );
}

// Get animals in a specific zone
export function getAnimalsInZone(state: GameState, zoneId: ZoneId): Animal[] {
  return getAllAnimals(state).filter(a => a.zoneId === zoneId);
}

// Get animals in holding area
export function getAnimalsInHolding(state: GameState): Animal[] {
  return state.holdingArea
    .map(id => state.entities[id])
    .filter((e): e is Animal => e !== undefined && e.type === EntityType.ANIMAL);
}

// Get entity at position
export function getEntityAtPosition(
  state: GameState,
  zoneId: ZoneId,
  position: Position
): Entity | null {
  const zone = state.zones[zoneId];
  if (!zone) return null;

  const cell = zone.board.cells[position.y]?.[position.x];
  if (!cell || !cell.entityId) return null;

  return state.entities[cell.entityId] || null;
}

// Get adjacent positions
export function getAdjacentPositions(position: Position, width: number, height: number): Position[] {
  const { x, y } = position;
  const adjacent: Position[] = [];

  if (y > 0) adjacent.push({ x, y: y - 1 }); // up
  if (y < height - 1) adjacent.push({ x, y: y + 1 }); // down
  if (x > 0) adjacent.push({ x: x - 1, y }); // left
  if (x < width - 1) adjacent.push({ x: x + 1, y }); // right

  return adjacent;
}

// Get adjacent entities
export function getAdjacentEntities(
  state: GameState,
  zoneId: ZoneId,
  position: Position
): Entity[] {
  const zone = state.zones[zoneId];
  if (!zone) return [];

  const adjacentPositions = getAdjacentPositions(position, zone.board.width, zone.board.height);

  return adjacentPositions
    .map(pos => getEntityAtPosition(state, zoneId, pos))
    .filter((e): e is Entity => e !== null);
}

// Calculate satisfaction for a single animal
export function calculateAnimalSatisfaction(
  state: GameState,
  animal: Animal
): number {
  if (!animal.zoneId || !animal.position) return 0;

  const species = SPECIES[animal.speciesId];
  if (!species) return 0;

  let satisfaction = species.baseSatisfaction * (TIER_MULTIPLIERS[animal.tier] || 1);

  // Biome fit bonus/penalty
  const zone = state.zones[animal.zoneId];
  if (zone && species.biome === animal.zoneId) {
    satisfaction *= 1.2; // 20% bonus for matching biome
  } else if (zone && species.biome !== animal.zoneId) {
    // Check if animal has Hardy trait
    if (!animal.traits.includes(TraitKey.HARDY)) {
      satisfaction *= 0.7; // 30% penalty for wrong biome
    } else {
      satisfaction *= 0.9; // Only 10% penalty with Hardy trait
    }
  }

  // Apply trait satisfaction multipliers
  animal.traits.forEach(traitKey => {
    const trait = TRAITS[traitKey];
    if (trait) {
      satisfaction *= trait.satisfactionMultiplier;
    }
  });

  // Get adjacent entities for adjacency effects
  const adjacentEntities = getAdjacentEntities(state, animal.zoneId, animal.position);
  const adjacentAnimals = adjacentEntities.filter((e): e is Animal => e.type === EntityType.ANIMAL);
  const adjacentItems = adjacentEntities.filter((e): e is Item => e.type === EntityType.ITEM);

  // Apply item adjacency bonuses
  adjacentItems.forEach(item => {
    const itemDef = ITEMS[item.itemId];
    if (itemDef?.effect.type === 'adjacency_bonus') {
      if (!itemDef.effect.targetDiet || itemDef.effect.targetDiet === species.diet) {
        satisfaction += itemDef.effect.satisfactionBonus ?? 0;
      }
    }
  });

  // Apply trait adjacency effects
  animal.traits.forEach(traitKey => {
    const trait = TRAITS[traitKey];
    if (trait?.adjacencyEffect) {
      const { type, modifier } = trait.adjacencyEffect;

      switch (type) {
        case 'same_species':
          adjacentAnimals.forEach(adj => {
            if (adj.speciesId === animal.speciesId) {
              satisfaction += modifier;
            }
          });
          break;

        case 'any':
          // Shy trait effect: penalty when more than 2 neighbors
          if (traitKey === TraitKey.SHY && adjacentAnimals.length > 2) {
            satisfaction += modifier * (adjacentAnimals.length - 2);
          }
          break;

        case 'items':
          satisfaction += modifier * adjacentItems.length;
          break;

        case 'prey':
          // Aggressive trait: reduces satisfaction of adjacent prey
          adjacentAnimals.forEach(adj => {
            const adjSpecies = SPECIES[adj.speciesId];
            if (species.diet === 'carnivore' && adjSpecies?.diet === 'herbivore') {
              // This affects the OTHER animal, but we track it here
              // The actual reduction would be applied when calculating adj's satisfaction
            }
          });
          break;
      }
    }
  });

  // Check if adjacent to aggressive predator
  adjacentAnimals.forEach(adj => {
    if (adj.traits.includes(TraitKey.AGGRESSIVE)) {
      const adjSpecies = SPECIES[adj.speciesId];
      if (adjSpecies?.diet === 'carnivore' && species.diet === 'herbivore') {
        satisfaction -= 8; // Penalty from nearby aggressive predator
      }
    }
  });

  // Apply staff focus multiplier
  satisfaction *= STAFF_FOCUS_MULTIPLIERS[state.meta.staffFocus].satisfaction;

  return Math.max(0, Math.floor(satisfaction));
}

// Calculate total satisfaction for a zone
export function calculateZoneSatisfaction(state: GameState, zoneId: ZoneId): number {
  const animals = getAnimalsInZone(state, zoneId);
  return animals.reduce((total, animal) => total + calculateAnimalSatisfaction(state, animal), 0);
}

// Calculate total satisfaction across all zones
export function calculateTotalSatisfaction(state: GameState): number {
  return Object.keys(state.zones).reduce(
    (total, zoneId) => total + calculateZoneSatisfaction(state, zoneId as ZoneId),
    0
  );
}

// Calculate income for a single animal
export function calculateAnimalIncome(state: GameState, animal: Animal): number {
  if (!animal.zoneId) return 0;

  const species = SPECIES[animal.speciesId];
  if (!species) return 0;

  let income = species.baseIncome * (TIER_MULTIPLIERS[animal.tier] || 1);

  // Apply trait income multipliers
  animal.traits.forEach(traitKey => {
    const trait = TRAITS[traitKey];
    if (trait) {
      income *= trait.incomeMultiplier;
    }
  });

  // Apply staff focus multiplier
  income *= STAFF_FOCUS_MULTIPLIERS[state.meta.staffFocus].income;

  return Math.floor(income);
}

// Calculate total income rate per tick
export function calculateIncomeRate(state: GameState): number {
  const animals = getAllAnimals(state).filter(a => a.zoneId !== null);
  return animals.reduce((total, animal) => total + calculateAnimalIncome(state, animal), 0);
}

// Calculate income rate for a specific zone
export function calculateZoneIncomeRate(state: GameState, zoneId: ZoneId): number {
  const animals = getAnimalsInZone(state, zoneId);
  return animals.reduce((total, animal) => total + calculateAnimalIncome(state, animal), 0);
}

// Get available cells in a zone
export function getAvailableCells(state: GameState, zoneId: ZoneId): Position[] {
  const zone = state.zones[zoneId];
  if (!zone || !zone.board.unlocked) return [];

  const available: Position[] = [];

  for (let y = 0; y < zone.board.height; y++) {
    for (let x = 0; x < zone.board.width; x++) {
      if (zone.board.cells[y][x].entityId === null) {
        available.push({ x, y });
      }
    }
  }

  return available;
}

// Check if we can place an animal at a position
export function canPlaceAt(state: GameState, zoneId: ZoneId, position: Position): boolean {
  const zone = state.zones[zoneId];
  if (!zone || !zone.board.unlocked) return false;

  const cell = zone.board.cells[position.y]?.[position.x];
  return cell !== undefined && cell.entityId === null;
}

// Check if we can merge at a position (target has same species/tier)
export function canMergeAt(
  state: GameState,
  sourceId: string,
  zoneId: ZoneId,
  position: Position
): boolean {
  const source = state.entities[sourceId] as Animal;
  if (!source || source.type !== EntityType.ANIMAL) return false;

  const targetEntity = getEntityAtPosition(state, zoneId, position);
  if (!targetEntity || targetEntity.type !== EntityType.ANIMAL) return false;

  const target = targetEntity as Animal;

  if (source.speciesId !== target.speciesId) return false;
  if (source.tier !== target.tier) return false;

  const species = SPECIES[source.speciesId];
  if (!species || source.tier >= species.maxTier) return false;

  return true;
}

// Get holding area sorted by tier and species
export function getSortedHoldingArea(state: GameState): Animal[] {
  const animals = getAnimalsInHolding(state);

  return animals.sort((a, b) => {
    // Sort by tier descending
    if (b.tier !== a.tier) return b.tier - a.tier;
    // Then by species name
    return a.speciesId.localeCompare(b.speciesId);
  });
}

// Get completed contracts that can be claimed
export function getClaimableContracts(state: GameState) {
  return state.contracts.filter(c => c.completed && !c.claimed);
}

// Get active (incomplete) contracts
export function getActiveContracts(state: GameState) {
  return state.contracts.filter(c => !c.completed && !c.claimed);
}

// Get collection progress
export function getCollectionProgress(state: GameState): {
  discovered: number;
  total: number;
  percentage: number;
} {
  let discovered = 0;
  let total = 0;

  Object.values(state.collections).forEach(collection => {
    collection.variants.forEach(variant => {
      total++;
      if (variant.discovered) discovered++;
    });
  });

  return {
    discovered,
    total,
    percentage: total > 0 ? Math.floor((discovered / total) * 100) : 0,
  };
}

// Check if we should show signup prompt
export function shouldShowSignupPrompt(state: GameState): boolean {
  return (
    state.meta.gamesPlayed >= 3 &&
    !state.meta.hasShownSignupPrompt &&
    state.meta.isAnonymous
  );
}

// Get crates that are ready to open
export function getReadyCrates(state: GameState): typeof state.crates {
  const now = Date.now();
  return state.crates.filter(c => c.readyAt <= now);
}

// Get crates that are still pending
export function getPendingCrates(state: GameState): typeof state.crates {
  const now = Date.now();
  return state.crates.filter(c => c.readyAt > now);
}
