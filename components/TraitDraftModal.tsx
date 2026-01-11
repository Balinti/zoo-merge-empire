import React from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Modal,
  Dimensions,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
  FadeIn,
  SlideInDown,
} from 'react-native-reanimated';
import { TraitKey, TRAITS, Animal, SPECIES } from '../game/state/types';
import { useGame } from './GameContext';
import { isRewardedAdAvailable } from '../lib/ads';
import * as Haptics from '../lib/haptics';
import * as Audio from '../lib/audio';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export function TraitDraftModal() {
  const { state, dispatch } = useGame();
  const { traitDraft } = state;

  if (!traitDraft.active || !traitDraft.animalId) {
    return null;
  }

  const animal = state.entities[traitDraft.animalId] as Animal;
  const species = SPECIES[animal?.speciesId];

  const handleSelectTrait = (traitKey: TraitKey) => {
    dispatch({ type: 'TRAIT_DRAFT_PICK', traitKey });
    Haptics.onTraitSelect();
    Audio.playTraitSelectSound();
  };

  const handleReroll = async () => {
    // TODO: Show rewarded ad
    dispatch({ type: 'TRAIT_DRAFT_REROLL' });
    Haptics.mediumImpact();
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
            <Text style={styles.title}>Choose a Trait!</Text>
            <Text style={styles.subtitle}>
              Your {species?.name || 'animal'} evolved to Tier {animal?.tier}!
            </Text>
          </View>

          <View style={styles.animalPreview}>
            <Text style={styles.animalEmoji}>{species?.emoji || '❓'}</Text>
            <View style={styles.tierBadge}>
              <Text style={styles.tierText}>Tier {animal?.tier}</Text>
            </View>
          </View>

          <View style={styles.traitsContainer}>
            {traitDraft.options.map((traitKey) => (
              <TraitCard
                key={traitKey}
                traitKey={traitKey}
                onSelect={() => handleSelectTrait(traitKey)}
              />
            ))}
          </View>

          {traitDraft.canReroll && isRewardedAdAvailable() && (
            <TouchableOpacity
              style={styles.rerollButton}
              onPress={handleReroll}
            >
              <Text style={styles.rerollIcon}>🎬</Text>
              <Text style={styles.rerollText}>Watch ad for +1 option</Text>
            </TouchableOpacity>
          )}

          <Text style={styles.hint}>
            Traits provide permanent bonuses to this animal
          </Text>
        </Animated.View>
      </View>
    </Modal>
  );
}

interface TraitCardProps {
  traitKey: TraitKey;
  onSelect: () => void;
}

function TraitCard({ traitKey, onSelect }: TraitCardProps) {
  const trait = TRAITS[traitKey];
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  const getRarityColor = () => {
    switch (trait.rarity) {
      case 'rare':
        return '#9c27b0';
      case 'uncommon':
        return '#2196f3';
      default:
        return '#4caf50';
    }
  };

  const getRarityLabel = () => {
    switch (trait.rarity) {
      case 'rare':
        return 'Rare';
      case 'uncommon':
        return 'Uncommon';
      default:
        return 'Common';
    }
  };

  // Format effect text
  const getEffectText = () => {
    const effects: string[] = [];

    if (trait.incomeMultiplier !== 1) {
      const percent = Math.round((trait.incomeMultiplier - 1) * 100);
      effects.push(`${percent > 0 ? '+' : ''}${percent}% income`);
    }

    if (trait.satisfactionMultiplier !== 1) {
      const percent = Math.round((trait.satisfactionMultiplier - 1) * 100);
      effects.push(`${percent > 0 ? '+' : ''}${percent}% satisfaction`);
    }

    if (trait.adjacencyEffect) {
      effects.push(`Adjacency: ${trait.adjacencyEffect.modifier > 0 ? '+' : ''}${trait.adjacencyEffect.modifier}`);
    }

    return effects.join(' | ');
  };

  return (
    <TouchableOpacity
      onPress={onSelect}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.9}
    >
      <Animated.View style={[styles.traitCard, animatedStyle]}>
        <View style={[styles.rarityBadge, { backgroundColor: getRarityColor() }]}>
          <Text style={styles.rarityText}>{getRarityLabel()}</Text>
        </View>

        <Text style={styles.traitName}>{trait.name}</Text>
        <Text style={styles.traitDescription}>{trait.description}</Text>

        <View style={styles.effectsContainer}>
          <Text style={styles.effectsText}>{getEffectText()}</Text>
        </View>

        <View style={styles.selectButton}>
          <Text style={styles.selectButtonText}>Select</Text>
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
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
    padding: 20,
    width: SCREEN_WIDTH - 40,
    maxHeight: '90%',
  },
  header: {
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  animalPreview: {
    alignItems: 'center',
    marginBottom: 20,
  },
  animalEmoji: {
    fontSize: 64,
  },
  tierBadge: {
    backgroundColor: '#333',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginTop: 8,
  },
  tierText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  traitsContainer: {
    gap: 12,
  },
  traitCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#e9ecef',
  },
  rarityBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 8,
  },
  rarityText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  traitName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  traitDescription: {
    fontSize: 13,
    color: '#666',
    marginBottom: 8,
    lineHeight: 18,
  },
  effectsContainer: {
    backgroundColor: '#e9ecef',
    borderRadius: 6,
    padding: 8,
    marginBottom: 12,
  },
  effectsText: {
    fontSize: 12,
    color: '#495057',
    textAlign: 'center',
  },
  selectButton: {
    backgroundColor: '#007bff',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  selectButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  rerollButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffc107',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginTop: 16,
    gap: 8,
  },
  rerollIcon: {
    fontSize: 18,
  },
  rerollText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  hint: {
    fontSize: 11,
    color: '#999',
    textAlign: 'center',
    marginTop: 16,
  },
});
