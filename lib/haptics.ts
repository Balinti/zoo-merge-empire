import * as Haptics from 'expo-haptics';
import { Settings } from '../game/state/types';

// Current settings reference
let currentSettings: Settings | null = null;

// Update settings reference
export function updateHapticsSettings(settings: Settings): void {
  currentSettings = settings;
}

// Check if haptics are enabled
function isEnabled(): boolean {
  return currentSettings?.hapticsEnabled ?? true;
}

// Light impact - for button taps, selections
export async function lightImpact(): Promise<void> {
  if (!isEnabled()) return;

  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch (error) {
    // Silently fail on unsupported devices
  }
}

// Medium impact - for merges, placing animals
export async function mediumImpact(): Promise<void> {
  if (!isEnabled()) return;

  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  } catch (error) {
    // Silently fail on unsupported devices
  }
}

// Heavy impact - for level ups, rare events
export async function heavyImpact(): Promise<void> {
  if (!isEnabled()) return;

  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  } catch (error) {
    // Silently fail on unsupported devices
  }
}

// Success notification - for contract completion, achievements
export async function successNotification(): Promise<void> {
  if (!isEnabled()) return;

  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch (error) {
    // Silently fail on unsupported devices
  }
}

// Warning notification - for warnings
export async function warningNotification(): Promise<void> {
  if (!isEnabled()) return;

  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  } catch (error) {
    // Silently fail on unsupported devices
  }
}

// Error notification - for errors, invalid actions
export async function errorNotification(): Promise<void> {
  if (!isEnabled()) return;

  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  } catch (error) {
    // Silently fail on unsupported devices
  }
}

// Selection changed - for scrolling, selecting items
export async function selectionChanged(): Promise<void> {
  if (!isEnabled()) return;

  try {
    await Haptics.selectionAsync();
  } catch (error) {
    // Silently fail on unsupported devices
  }
}

// Convenience functions for game events
export async function onMerge(): Promise<void> {
  await mediumImpact();
}

export async function onCrateOpen(): Promise<void> {
  await mediumImpact();
}

export async function onContractComplete(): Promise<void> {
  await successNotification();
}

export async function onPlaceAnimal(): Promise<void> {
  await lightImpact();
}

export async function onCollectCoins(): Promise<void> {
  await lightImpact();
}

export async function onButtonTap(): Promise<void> {
  await lightImpact();
}

export async function onTraitSelect(): Promise<void> {
  await mediumImpact();
}

export async function onLevelUp(): Promise<void> {
  await heavyImpact();
}

export async function onError(): Promise<void> {
  await errorNotification();
}

export async function onZoneUnlock(): Promise<void> {
  await heavyImpact();
}
