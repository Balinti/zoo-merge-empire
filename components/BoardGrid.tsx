import React, { useCallback } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Dimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
} from 'react-native-reanimated';
import {
  ZoneId,
  Animal,
  Item,
  EntityType,
  Position,
  SPECIES,
  ITEMS,
  TIER_MULTIPLIERS,
} from '../game/state/types';
import { useGame } from './GameContext';
import {
  canPlaceAt,
  canMergeAt,
  calculateAnimalSatisfaction,
} from '../game/engine/selectors';
import * as Haptics from '../lib/haptics';
import * as Audio from '../lib/audio';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BOARD_PADDING = 10;
const CELL_GAP = 4;

interface BoardGridProps {
  zoneId: ZoneId;
}

export function BoardGrid({ zoneId }: BoardGridProps) {
  const { state, dispatch } = useGame();
  const zone = state.zones[zoneId];

  if (!zone || !zone.board.unlocked) {
    return (
      <View style={styles.lockedContainer}>
        <Text style={styles.lockedEmoji}>🔒</Text>
        <Text style={styles.lockedText}>Zone Locked</Text>
        <Text style={styles.lockedCost}>
          Cost: {zone?.board.unlockCost.toLocaleString()} coins
        </Text>
      </View>
    );
  }

  const cellSize = (SCREEN_WIDTH - BOARD_PADDING * 2 - CELL_GAP * (zone.board.width - 1)) / zone.board.width;

  const handleCellPress = useCallback((position: Position) => {
    const selectedId = state.selectedEntityId;
    const cellEntityId = zone.board.cells[position.y][position.x].entityId;

    if (selectedId) {
      // We have a selected entity
      const selectedEntity = state.entities[selectedId];

      if (cellEntityId === null) {
        // Empty cell - place or move
        if (selectedEntity?.type === EntityType.ANIMAL) {
          const animal = selectedEntity as Animal;

          if (animal.zoneId === null) {
            // Animal is in holding area - place it
            if (canPlaceAt(state, zoneId, position)) {
              dispatch({
                type: 'PLACE_FROM_HOLDING_TO_CELL',
                animalId: selectedId,
                zoneId,
                position,
              });
              Haptics.onPlaceAnimal();
              Audio.playPlaceSound();
              dispatch({ type: 'SELECT_ENTITY', entityId: null });
            }
          } else {
            // Animal is on board - move it
            dispatch({
              type: 'MOVE_ENTITY',
              entityId: selectedId,
              toPosition: position,
            });
            Haptics.onPlaceAnimal();
            dispatch({ type: 'SELECT_ENTITY', entityId: null });
          }
        }
      } else {
        // Cell has entity - try to merge or select
        if (canMergeAt(state, selectedId, zoneId, position)) {
          dispatch({
            type: 'MERGE_ANIMALS',
            sourceId: selectedId,
            targetId: cellEntityId,
          });
          Haptics.onMerge();
          Audio.playMergeSound();
          dispatch({ type: 'SELECT_ENTITY', entityId: null });
        } else {
          // Select the cell entity instead
          dispatch({ type: 'SELECT_ENTITY', entityId: cellEntityId });
          Haptics.onButtonTap();
        }
      }
    } else {
      // No selection - select cell entity if any
      if (cellEntityId) {
        dispatch({ type: 'SELECT_ENTITY', entityId: cellEntityId });
        Haptics.onButtonTap();
      }
    }
  }, [state, zoneId, zone, dispatch]);

  return (
    <View style={styles.container}>
      <View style={styles.grid}>
        {zone.board.cells.map((row, y) => (
          <View key={y} style={styles.row}>
            {row.map((cell, x) => {
              const rawEntity = cell.entityId ? state.entities[cell.entityId] : null;
              // Only show Animal or Item entities on the grid
              const entity = rawEntity && (rawEntity.type === EntityType.ANIMAL || rawEntity.type === EntityType.ITEM)
                ? rawEntity as Animal | Item
                : null;
              const isSelected = cell.entityId === state.selectedEntityId;
              const canPlace = state.selectedEntityId ? canPlaceAt(state, zoneId, { x, y }) : false;
              const canMerge = state.selectedEntityId ? canMergeAt(state, state.selectedEntityId, zoneId, { x, y }) : false;

              return (
                <CellComponent
                  key={`${x}-${y}`}
                  entity={entity}
                  isSelected={isSelected}
                  canPlace={canPlace}
                  canMerge={canMerge}
                  size={cellSize}
                  onPress={() => handleCellPress({ x, y })}
                  state={state}
                />
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

interface CellComponentProps {
  entity: Animal | Item | null;
  isSelected: boolean;
  canPlace: boolean;
  canMerge: boolean;
  size: number;
  onPress: () => void;
  state: any;
}

function CellComponent({
  entity,
  isSelected,
  canPlace,
  canMerge,
  size,
  onPress,
  state,
}: CellComponentProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  let content = null;
  let backgroundColor = '#f0f0f0';

  if (entity) {
    if (entity.type === EntityType.ANIMAL) {
      const animal = entity as Animal;
      const species = SPECIES[animal.speciesId];
      const satisfaction = calculateAnimalSatisfaction(state, animal);

      content = (
        <View style={styles.animalContent}>
          <Text style={styles.animalEmoji}>{species?.emoji || '❓'}</Text>
          <View style={styles.tierBadge}>
            <Text style={styles.tierText}>{animal.tier}</Text>
          </View>
          {animal.traits.length > 0 && (
            <View style={styles.traitIndicator}>
              <Text style={styles.traitCount}>+{animal.traits.length}</Text>
            </View>
          )}
        </View>
      );

      // Color based on satisfaction
      if (satisfaction > 30) {
        backgroundColor = '#d4edda';
      } else if (satisfaction > 15) {
        backgroundColor = '#fff3cd';
      } else {
        backgroundColor = '#f8d7da';
      }
    } else if (entity.type === EntityType.ITEM) {
      const item = entity as Item;
      const itemDef = ITEMS[item.itemId];

      content = (
        <Text style={styles.itemEmoji}>{itemDef?.emoji || '📦'}</Text>
      );
      backgroundColor = '#e7f3ff';
    }
  }

  if (isSelected) {
    backgroundColor = '#007bff';
  } else if (canMerge) {
    backgroundColor = '#28a745';
  } else if (canPlace) {
    backgroundColor = '#ffc107';
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.8}
    >
      <Animated.View
        style={[
          styles.cell,
          { width: size, height: size, backgroundColor },
          animatedStyle,
        ]}
      >
        {content}
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: BOARD_PADDING,
  },
  grid: {
    gap: CELL_GAP,
  },
  row: {
    flexDirection: 'row',
    gap: CELL_GAP,
  },
  cell: {
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  animalContent: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    width: '100%',
    height: '100%',
  },
  animalEmoji: {
    fontSize: 28,
  },
  tierBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: '#333',
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  tierText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  traitIndicator: {
    position: 'absolute',
    bottom: 2,
    left: 2,
    backgroundColor: '#9c27b0',
    borderRadius: 6,
    paddingHorizontal: 3,
    paddingVertical: 1,
  },
  traitCount: {
    color: '#fff',
    fontSize: 8,
    fontWeight: 'bold',
  },
  itemEmoji: {
    fontSize: 24,
  },
  lockedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  lockedEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  lockedText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 8,
  },
  lockedCost: {
    fontSize: 16,
    color: '#888',
  },
});
