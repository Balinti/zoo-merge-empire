import Constants from 'expo-constants';

const ADMOB_REWARDED_AD_ID = Constants.expoConfig?.extra?.admobRewardedAdId;
const ADMOB_INTERSTITIAL_AD_ID = Constants.expoConfig?.extra?.admobInterstitialAdId;

// Check if ads are configured
export function isAdsConfigured(): boolean {
  return Boolean(ADMOB_REWARDED_AD_ID || ADMOB_INTERSTITIAL_AD_ID);
}

// Check if rewarded ads are available
export function isRewardedAdAvailable(): boolean {
  return Boolean(ADMOB_REWARDED_AD_ID);
}

// Check if interstitial ads are available
export function isInterstitialAdAvailable(): boolean {
  return Boolean(ADMOB_INTERSTITIAL_AD_ID);
}

// Ad cooldown tracking
let lastInterstitialTime = 0;
let gamesSinceLastInterstitial = 0;
const INTERSTITIAL_COOLDOWN_MS = 60 * 1000; // 1 minute minimum
const GAMES_BETWEEN_INTERSTITIALS = 3;

// Reset ad tracking on app start
export function resetAdTracking(): void {
  gamesSinceLastInterstitial = 0;
}

// Increment games counter
export function incrementGamesPlayed(): void {
  gamesSinceLastInterstitial++;
}

// Check if we should show interstitial
export function shouldShowInterstitial(): boolean {
  if (!isInterstitialAdAvailable()) return false;

  const now = Date.now();
  const cooldownPassed = now - lastInterstitialTime > INTERSTITIAL_COOLDOWN_MS;
  const enoughGames = gamesSinceLastInterstitial >= GAMES_BETWEEN_INTERSTITIALS;

  return cooldownPassed && enoughGames;
}

// Placeholder for showing rewarded ad
// In a real implementation, this would use expo-ads-admob
export async function showRewardedAd(): Promise<{ rewarded: boolean; error: string | null }> {
  if (!isRewardedAdAvailable()) {
    return { rewarded: false, error: 'Ads not configured' };
  }

  // Placeholder implementation
  // In production, would use:
  // const { AdMobRewarded } = require('expo-ads-admob');
  // await AdMobRewarded.setAdUnitID(ADMOB_REWARDED_AD_ID);
  // await AdMobRewarded.requestAdAsync();
  // await AdMobRewarded.showAdAsync();

  console.log('[Ads] Would show rewarded ad');

  // Simulate ad completion for development
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ rewarded: true, error: null });
    }, 1000);
  });
}

// Placeholder for showing interstitial ad
export async function showInterstitialAd(): Promise<{ shown: boolean; error: string | null }> {
  if (!isInterstitialAdAvailable()) {
    return { shown: false, error: 'Ads not configured' };
  }

  if (!shouldShowInterstitial()) {
    return { shown: false, error: 'Cooldown not passed' };
  }

  // Placeholder implementation
  // In production, would use:
  // const { AdMobInterstitial } = require('expo-ads-admob');
  // await AdMobInterstitial.setAdUnitID(ADMOB_INTERSTITIAL_AD_ID);
  // await AdMobInterstitial.requestAdAsync();
  // await AdMobInterstitial.showAdAsync();

  console.log('[Ads] Would show interstitial ad');

  lastInterstitialTime = Date.now();
  gamesSinceLastInterstitial = 0;

  return { shown: true, error: null };
}

// Request rewarded ad for trait reroll
export async function requestTraitRerollAd(): Promise<{ rewarded: boolean; error: string | null }> {
  return showRewardedAd();
}

// Request rewarded ad for offline bonus
export async function requestOfflineBonusAd(): Promise<{ rewarded: boolean; error: string | null }> {
  return showRewardedAd();
}

// Request rewarded ad for extra crate
export async function requestExtraCrateAd(): Promise<{ rewarded: boolean; error: string | null }> {
  return showRewardedAd();
}

// Consent management (placeholder)
let userConsentStatus: 'unknown' | 'granted' | 'denied' = 'unknown';

export function getConsentStatus(): typeof userConsentStatus {
  return userConsentStatus;
}

export function setConsentStatus(status: typeof userConsentStatus): void {
  userConsentStatus = status;
}

export async function requestConsent(): Promise<boolean> {
  // Placeholder for consent request
  // In production, would use appropriate consent SDK
  console.log('[Ads] Would request consent');
  return true;
}

// Initialize ads (called on app start)
export async function initAds(): Promise<void> {
  if (!isAdsConfigured()) {
    console.log('[Ads] Ads not configured, skipping initialization');
    return;
  }

  // Placeholder for ad initialization
  // In production, would initialize AdMob SDK
  console.log('[Ads] Would initialize ads');
}
