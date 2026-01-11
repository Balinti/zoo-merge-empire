import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { ZoneId, StaffFocus } from '../game/state/types';
import { useGame } from '../components/GameContext';
import { TopBar } from '../components/TopBar';
import { BoardGrid } from '../components/BoardGrid';
import { HoldingArea } from '../components/HoldingArea';
import { CrateList } from '../components/CrateList';
import { TraitDraftModal } from '../components/TraitDraftModal';
import {
  getAnimalsInZone,
  calculateZoneSatisfaction,
  calculateZoneIncomeRate,
  getAvailableCells,
} from '../game/engine/selectors';
import * as Haptics from '../lib/haptics';

type RootStackParamList = {
  Home: undefined;
  Game: { zoneId: ZoneId };
  GameOver: undefined;
  Shop: undefined;
  Leaderboard: undefined;
  Settings: undefined;
  Achievements: undefined;
};

type GameScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Game'>;
  route: RouteProp<RootStackParamList, 'Game'>;
};

export function GameScreen({ navigation, route }: GameScreenProps) {
  const { zoneId } = route.params;
  const { state, dispatch } = useGame();
  const [holdingExpanded, setHoldingExpanded] = useState(false);
  const [showStaffFocus, setShowStaffFocus] = useState(false);

  const zone = state.zones[zoneId];
  const animals = getAnimalsInZone(state, zoneId);
  const satisfaction = calculateZoneSatisfaction(state, zoneId);
  const incomeRate = calculateZoneIncomeRate(state, zoneId);
  const availableCells = getAvailableCells(state, zoneId);

  const handleStaffFocusChange = (focus: StaffFocus) => {
    dispatch({ type: 'SET_STAFF_FOCUS', focus });
    setShowStaffFocus(false);
    Haptics.onButtonTap();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <TopBar
          showHubButton
          onHubPress={() => navigation.goBack()}
          onSettingsPress={() => navigation.navigate('Settings')}
        />

        {/* Zone Header */}
        <View style={styles.zoneHeader}>
          <View style={styles.zoneInfo}>
            <Text style={styles.zoneEmoji}>{zone.emoji}</Text>
            <View>
              <Text style={styles.zoneName}>{zone.name}</Text>
              <Text style={styles.zoneStats}>
                {animals.length} animals | {availableCells.length} empty cells
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.staffFocusButton}
            onPress={() => setShowStaffFocus(!showStaffFocus)}
          >
            <Text style={styles.staffFocusIcon}>
              {getStaffFocusEmoji(state.meta.staffFocus)}
            </Text>
            <Text style={styles.staffFocusLabel}>Staff</Text>
          </TouchableOpacity>
        </View>

        {/* Staff Focus Dropdown */}
        {showStaffFocus && (
          <View style={styles.staffFocusDropdown}>
            {Object.values(StaffFocus).map((focus) => (
              <TouchableOpacity
                key={focus}
                style={[
                  styles.staffFocusOption,
                  state.meta.staffFocus === focus && styles.staffFocusOptionActive,
                ]}
                onPress={() => handleStaffFocusChange(focus)}
              >
                <Text style={styles.staffFocusOptionEmoji}>
                  {getStaffFocusEmoji(focus)}
                </Text>
                <View style={styles.staffFocusOptionInfo}>
                  <Text style={styles.staffFocusOptionName}>
                    {focus.charAt(0).toUpperCase() + focus.slice(1)}
                  </Text>
                  <Text style={styles.staffFocusOptionDesc}>
                    {getStaffFocusDescription(focus)}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Zone Stats Bar */}
        <View style={styles.statsBar}>
          <View style={styles.statItem}>
            <Text style={styles.statIcon}>😊</Text>
            <Text style={styles.statValue}>{satisfaction}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statIcon}>🪙</Text>
            <Text style={styles.statValue}>+{incomeRate}/5s</Text>
          </View>
        </View>

        {/* Game Board */}
        <View style={styles.boardContainer}>
          <BoardGrid zoneId={zoneId} />
        </View>

        {/* Instructions */}
        <View style={styles.instructions}>
          <Text style={styles.instructionText}>
            {state.selectedEntityId
              ? 'Tap a cell to place or merge'
              : 'Tap an animal to select, then tap a cell'}
          </Text>
        </View>

        {/* Crates - compact view for quick access */}
        <CrateList compact={false} />

        {/* Holding Area */}
        <HoldingArea
          expanded={holdingExpanded}
          onToggle={() => setHoldingExpanded(!holdingExpanded)}
        />

        {/* Trait Draft Modal */}
        <TraitDraftModal />
      </View>
    </SafeAreaView>
  );
}

function getStaffFocusEmoji(focus: StaffFocus): string {
  switch (focus) {
    case StaffFocus.INCOME:
      return '💰';
    case StaffFocus.SATISFACTION:
      return '😊';
    case StaffFocus.BREEDING:
      return '🥚';
    default:
      return '⚖️';
  }
}

function getStaffFocusDescription(focus: StaffFocus): string {
  switch (focus) {
    case StaffFocus.INCOME:
      return '+50% income, -20% other';
    case StaffFocus.SATISFACTION:
      return '+50% satisfaction, -20% other';
    case StaffFocus.BREEDING:
      return '+50% breeding, -20% other';
    default:
      return 'Balanced performance';
  }
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  container: {
    flex: 1,
  },
  zoneHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  zoneInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  zoneEmoji: {
    fontSize: 36,
  },
  zoneName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  zoneStats: {
    fontSize: 12,
    color: '#666',
  },
  staffFocusButton: {
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    padding: 8,
    minWidth: 60,
  },
  staffFocusIcon: {
    fontSize: 24,
  },
  staffFocusLabel: {
    fontSize: 10,
    color: '#666',
  },
  staffFocusDropdown: {
    position: 'absolute',
    top: 140,
    right: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 8,
    zIndex: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  staffFocusOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 12,
  },
  staffFocusOptionActive: {
    backgroundColor: '#e7f3ff',
  },
  staffFocusOptionEmoji: {
    fontSize: 24,
  },
  staffFocusOptionInfo: {
    flex: 1,
  },
  staffFocusOptionName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  staffFocusOptionDesc: {
    fontSize: 11,
    color: '#666',
  },
  statsBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
    backgroundColor: '#fff',
    gap: 24,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statIcon: {
    fontSize: 18,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#e9ecef',
  },
  boardContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: '#e9ecef',
  },
  instructions: {
    backgroundColor: '#fff',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },
  instructionText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
});
