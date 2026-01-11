import { Audio } from 'expo-av';
import { Settings } from '../game/state/types';

// Sound effect types
export enum SoundEffect {
  MERGE = 'merge',
  CRATE_OPEN = 'crate_open',
  CONTRACT_COMPLETE = 'contract_complete',
  PLACE_ANIMAL = 'place_animal',
  COLLECT_COINS = 'collect_coins',
  BUTTON_TAP = 'button_tap',
  TRAIT_SELECT = 'trait_select',
  LEVEL_UP = 'level_up',
  ERROR = 'error',
}

// Sound file mapping (placeholder paths - would be actual asset files)
const SOUND_FILES: Record<SoundEffect, any> = {
  [SoundEffect.MERGE]: null, // Would be: require('../assets/sounds/merge.mp3')
  [SoundEffect.CRATE_OPEN]: null,
  [SoundEffect.CONTRACT_COMPLETE]: null,
  [SoundEffect.PLACE_ANIMAL]: null,
  [SoundEffect.COLLECT_COINS]: null,
  [SoundEffect.BUTTON_TAP]: null,
  [SoundEffect.TRAIT_SELECT]: null,
  [SoundEffect.LEVEL_UP]: null,
  [SoundEffect.ERROR]: null,
};

// Loaded sound objects
const loadedSounds: Map<SoundEffect, Audio.Sound> = new Map();

// Current settings reference
let currentSettings: Settings | null = null;

// Initialize audio system
export async function initAudio(): Promise<void> {
  try {
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: false,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
    });

    // Preload sounds (when assets are available)
    // for (const [effect, file] of Object.entries(SOUND_FILES)) {
    //   if (file) {
    //     const { sound } = await Audio.Sound.createAsync(file);
    //     loadedSounds.set(effect as SoundEffect, sound);
    //   }
    // }
  } catch (error) {
    console.error('Failed to initialize audio:', error);
  }
}

// Update settings reference
export function updateAudioSettings(settings: Settings): void {
  currentSettings = settings;
}

// Play a sound effect
export async function playSound(effect: SoundEffect): Promise<void> {
  if (!currentSettings || currentSettings.mute) {
    return;
  }

  if (currentSettings.sfxVolume === 0) {
    return;
  }

  try {
    const sound = loadedSounds.get(effect);

    if (sound) {
      await sound.setVolumeAsync(currentSettings.sfxVolume);
      await sound.setPositionAsync(0);
      await sound.playAsync();
    } else {
      // Placeholder: Log instead of playing when no sound file
      // console.log(`[SFX] Would play: ${effect}`);
    }
  } catch (error) {
    console.error(`Failed to play sound ${effect}:`, error);
  }
}

// Play merge sound
export async function playMergeSound(): Promise<void> {
  await playSound(SoundEffect.MERGE);
}

// Play crate open sound
export async function playCrateOpenSound(): Promise<void> {
  await playSound(SoundEffect.CRATE_OPEN);
}

// Play contract complete sound
export async function playContractCompleteSound(): Promise<void> {
  await playSound(SoundEffect.CONTRACT_COMPLETE);
}

// Play place animal sound
export async function playPlaceSound(): Promise<void> {
  await playSound(SoundEffect.PLACE_ANIMAL);
}

// Play collect coins sound
export async function playCollectSound(): Promise<void> {
  await playSound(SoundEffect.COLLECT_COINS);
}

// Play button tap sound
export async function playButtonTapSound(): Promise<void> {
  await playSound(SoundEffect.BUTTON_TAP);
}

// Play trait select sound
export async function playTraitSelectSound(): Promise<void> {
  await playSound(SoundEffect.TRAIT_SELECT);
}

// Play level up sound
export async function playLevelUpSound(): Promise<void> {
  await playSound(SoundEffect.LEVEL_UP);
}

// Play error sound
export async function playErrorSound(): Promise<void> {
  await playSound(SoundEffect.ERROR);
}

// Cleanup audio resources
export async function cleanupAudio(): Promise<void> {
  try {
    for (const sound of loadedSounds.values()) {
      await sound.unloadAsync();
    }
    loadedSounds.clear();
  } catch (error) {
    console.error('Failed to cleanup audio:', error);
  }
}

// Background music (placeholder for future implementation)
let backgroundMusic: Audio.Sound | null = null;

export async function playBackgroundMusic(): Promise<void> {
  // Placeholder for background music implementation
  // Would load and play a looping music track
}

export async function stopBackgroundMusic(): Promise<void> {
  if (backgroundMusic) {
    try {
      await backgroundMusic.stopAsync();
    } catch (error) {
      console.error('Failed to stop background music:', error);
    }
  }
}

export async function setMusicVolume(volume: number): Promise<void> {
  if (backgroundMusic) {
    try {
      await backgroundMusic.setVolumeAsync(volume);
    } catch (error) {
      console.error('Failed to set music volume:', error);
    }
  }
}
