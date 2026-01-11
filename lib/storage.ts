import AsyncStorage from '@react-native-async-storage/async-storage';
import { GameState } from '../game/state/types';
import { createInitialState } from '../game/state/initialState';

const STORAGE_KEY = '@zoo_merge_empire_save';
const CURRENT_VERSION = 1;

interface SaveData {
  version: number;
  state: GameState;
  savedAt: number;
}

// Migrate save data if needed
function migrateIfNeeded(data: SaveData): SaveData {
  // Add migration logic here as versions evolve
  // Example:
  // if (data.version === 0) {
  //   data.state = migrateV0ToV1(data.state);
  //   data.version = 1;
  // }

  // Ensure entities and holdingArea exist
  if (!data.state.entities) {
    data.state.entities = {};
  }
  if (!data.state.holdingArea) {
    data.state.holdingArea = [];
  }

  // If entities is empty and holdingArea is empty, create starter animals
  // This handles saves from before starter animals were added
  const hasAnimals = Object.keys(data.state.entities).length > 0 || data.state.holdingArea.length > 0;
  if (!hasAnimals) {
    const initialState = createInitialState();
    data.state.entities = initialState.entities;
    data.state.holdingArea = initialState.holdingArea;
    data.state.crates = initialState.crates;
  }

  return data;
}

// Load game state from storage
export async function loadGame(): Promise<GameState> {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);

    if (jsonValue === null) {
      // No save found, return initial state
      return createInitialState();
    }

    const saveData: SaveData = JSON.parse(jsonValue);

    // Migrate if needed
    const migratedData = migrateIfNeeded(saveData);

    // Validate state structure (basic check)
    if (!migratedData.state || !migratedData.state.zones) {
      console.warn('Invalid save data, creating new game');
      return createInitialState();
    }

    return migratedData.state;
  } catch (error) {
    console.error('Error loading game:', error);
    return createInitialState();
  }
}

// Save game state to storage
export async function saveGame(state: GameState): Promise<boolean> {
  try {
    const saveData: SaveData = {
      version: CURRENT_VERSION,
      state,
      savedAt: Date.now(),
    };

    const jsonValue = JSON.stringify(saveData);
    await AsyncStorage.setItem(STORAGE_KEY, jsonValue);

    return true;
  } catch (error) {
    console.error('Error saving game:', error);
    return false;
  }
}

// Delete save data
export async function deleteSave(): Promise<boolean> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (error) {
    console.error('Error deleting save:', error);
    return false;
  }
}

// Check if save exists
export async function hasSave(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(STORAGE_KEY);
    return value !== null;
  } catch (error) {
    return false;
  }
}

// Get save metadata without loading full state
export async function getSaveMetadata(): Promise<{ savedAt: number; version: number } | null> {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);

    if (jsonValue === null) {
      return null;
    }

    const saveData: SaveData = JSON.parse(jsonValue);
    return {
      savedAt: saveData.savedAt,
      version: saveData.version,
    };
  } catch (error) {
    return null;
  }
}

// Debounced save function
let saveTimeout: ReturnType<typeof setTimeout> | null = null;
const DEBOUNCE_MS = 1000;

export function debouncedSave(state: GameState): void {
  if (saveTimeout) {
    clearTimeout(saveTimeout);
  }

  saveTimeout = setTimeout(() => {
    saveGame(state);
    saveTimeout = null;
  }, DEBOUNCE_MS);
}

// Immediate save (for app background)
export async function immediateSave(state: GameState): Promise<boolean> {
  if (saveTimeout) {
    clearTimeout(saveTimeout);
    saveTimeout = null;
  }

  return saveGame(state);
}

// Export save data for backup
export async function exportSaveData(): Promise<string | null> {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    return jsonValue;
  } catch (error) {
    console.error('Error exporting save:', error);
    return null;
  }
}

// Import save data from backup
export async function importSaveData(jsonData: string): Promise<boolean> {
  try {
    // Validate the data first
    const saveData: SaveData = JSON.parse(jsonData);

    if (!saveData.state || !saveData.version) {
      throw new Error('Invalid save data format');
    }

    await AsyncStorage.setItem(STORAGE_KEY, jsonData);
    return true;
  } catch (error) {
    console.error('Error importing save:', error);
    return false;
  }
}
