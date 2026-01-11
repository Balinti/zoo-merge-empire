import React from 'react';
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
} from 'react-native-reanimated';
import { Animal, SPECIES } from '../game/state/types';
import { useGame } from './GameContext';
import { getSortedHoldingArea } from '../game/engine/selectors';
import * as Haptics from '../lib/haptics';

interface HoldingAreaProps {
  expanded?: boolean;
  onToggle?: () => void;
}

export function HoldingArea({ expanded = false, onToggle }: HoldingAreaProps) {
  const { state, dispatch } = useGame();
  const animals = getSortedHoldingArea(state);

  // Group by tier and species
  const grouped = animals.reduce((acc, animal) => {
    const key = `${animal.speciesId}-${animal.tier}`;
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(animal);
    return acc;
  }, {} as Record<string, Animal[]>);

  const handleAnimalPress = (animalId: string) => {
    dispatch({ type: 'SELECT_ENTITY', entityId: animalId });
    Haptics.onButtonTap();
  };

  if (!expanded) {
    return (
      <TouchableOpacity style={styles.collapsedContainer} onPress={onToggle}>
        <View style={styles.collapsedContent}>
          <Text style={styles.collapsedIcon}>📦</Text>
          <Text style={styles.collapsedCount}>{animals.length}</Text>
        </View>
        <Text style={styles.expandHint}>Tap to expand</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Holding Area</Text>
        <TouchableOpacity style={styles.collapseButton} onPress={onToggle}>
          <Text style={styles.collapseText}>▼</Text>
        </TouchableOpacity>
      </View>

      {animals.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📭</Text>
          <Text style={styles.emptyText}>No animals waiting</Text>
          <Text style={styles.emptyHint}>Open crates to get animals!</Text>
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
        >
          {Object.entries(grouped).map(([key, groupAnimals]) => {
            const firstAnimal = groupAnimals[0];
            const species = SPECIES[firstAnimal.speciesId];

            return (
              <AnimalGroup
                key={key}
                animals={groupAnimals}
                species={species}
                isSelected={groupAnimals.some(a => a.id === state.selectedEntityId)}
                onPress={() => handleAnimalPress(groupAnimals[0].id)}
              />
            );
          })}
        </ScrollView>
      )}

      {state.selectedEntityId && state.holdingArea.includes(state.selectedEntityId) && (
        <View style={styles.selectedHint}>
          <Text style={styles.selectedHintText}>
            Tap a cell on the board to place this animal
          </Text>
        </View>
      )}
    </View>
  );
}

interface AnimalGroupProps {
  animals: Animal[];
  species: typeof SPECIES[string] | undefined;
  isSelected: boolean;
  onPress: () => void;
}

function AnimalGroup({ animals, species, isSelected, onPress }: AnimalGroupProps) {
  const scale = useSharedValue(1);
  const firstAnimal = animals[0];

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.8}
    >
      <Animated.View
        style={[
          styles.animalGroup,
          isSelected && styles.animalGroupSelected,
          animatedStyle,
        ]}
      >
        <Text style={styles.animalEmoji}>{species?.emoji || '❓'}</Text>
        <View style={styles.animalInfo}>
          <View style={styles.tierBadge}>
            <Text style={styles.tierText}>Tier {firstAnimal.tier}</Text>
          </View>
          {animals.length > 1 && (
            <View style={styles.countBadge}>
              <Text style={styles.countText}>x{animals.length}</Text>
            </View>
          )}
        </View>
        <Text style={styles.speciesName} numberOfLines={1}>
          {species?.name || 'Unknown'}
        </Text>
        {firstAnimal.traits.length > 0 && (
          <View style={styles.traitBadge}>
            <Text style={styles.traitText}>+{firstAnimal.traits.length}</Text>
          </View>
        )}
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f8f9fa',
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    paddingVertical: 8,
  },
  collapsedContainer: {
    backgroundColor: '#f8f9fa',
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  collapsedContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  collapsedIcon: {
    fontSize: 24,
  },
  collapsedCount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  expandHint: {
    fontSize: 12,
    color: '#888',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  collapseButton: {
    padding: 4,
  },
  collapseText: {
    fontSize: 16,
    color: '#666',
  },
  scrollView: {
    paddingHorizontal: 12,
  },
  scrollContent: {
    gap: 8,
    paddingRight: 16,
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
  animalGroup: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    minWidth: 80,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  animalGroupSelected: {
    borderColor: '#007bff',
    backgroundColor: '#e7f3ff',
  },
  animalEmoji: {
    fontSize: 36,
    marginBottom: 4,
  },
  animalInfo: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 4,
  },
  tierBadge: {
    backgroundColor: '#333',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  tierText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  countBadge: {
    backgroundColor: '#007bff',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  countText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  speciesName: {
    fontSize: 11,
    color: '#666',
    maxWidth: 70,
    textAlign: 'center',
  },
  traitBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#9c27b0',
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  traitText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: 'bold',
  },
  selectedHint: {
    backgroundColor: '#007bff',
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginTop: 8,
    marginHorizontal: 16,
    borderRadius: 8,
  },
  selectedHintText: {
    color: '#fff',
    fontSize: 12,
    textAlign: 'center',
  },
});
