import { Platform } from 'react-native';

// Product IDs
export enum ProductId {
  REMOVE_ADS = 'com.zoomerge.empire.remove_ads',
  COIN_PACK_SMALL = 'com.zoomerge.empire.coins_small',
  COIN_PACK_MEDIUM = 'com.zoomerge.empire.coins_medium',
  COIN_PACK_LARGE = 'com.zoomerge.empire.coins_large',
  GEM_PACK_SMALL = 'com.zoomerge.empire.gems_small',
  GEM_PACK_MEDIUM = 'com.zoomerge.empire.gems_medium',
  PREMIUM_UNLOCK = 'com.zoomerge.empire.premium',
  COSMETIC_BUNDLE = 'com.zoomerge.empire.cosmetic_bundle',
}

// Product metadata
export interface Product {
  id: ProductId;
  name: string;
  description: string;
  price: string; // Formatted price from store
  priceNumber: number; // Numeric price for sorting
  type: 'consumable' | 'non_consumable' | 'subscription';
  reward?: {
    coins?: number;
    gems?: number;
  };
}

// Product catalog (placeholder - real prices come from store)
const PRODUCT_CATALOG: Record<ProductId, Omit<Product, 'price' | 'priceNumber'>> = {
  [ProductId.REMOVE_ADS]: {
    id: ProductId.REMOVE_ADS,
    name: 'Remove Ads',
    description: 'Permanently remove all advertisements',
    type: 'non_consumable',
  },
  [ProductId.COIN_PACK_SMALL]: {
    id: ProductId.COIN_PACK_SMALL,
    name: 'Coin Pack (Small)',
    description: '1,000 coins',
    type: 'consumable',
    reward: { coins: 1000 },
  },
  [ProductId.COIN_PACK_MEDIUM]: {
    id: ProductId.COIN_PACK_MEDIUM,
    name: 'Coin Pack (Medium)',
    description: '5,000 coins + bonus',
    type: 'consumable',
    reward: { coins: 5500 },
  },
  [ProductId.COIN_PACK_LARGE]: {
    id: ProductId.COIN_PACK_LARGE,
    name: 'Coin Pack (Large)',
    description: '15,000 coins + big bonus',
    type: 'consumable',
    reward: { coins: 18000 },
  },
  [ProductId.GEM_PACK_SMALL]: {
    id: ProductId.GEM_PACK_SMALL,
    name: 'Gem Pack (Small)',
    description: '50 gems',
    type: 'consumable',
    reward: { gems: 50 },
  },
  [ProductId.GEM_PACK_MEDIUM]: {
    id: ProductId.GEM_PACK_MEDIUM,
    name: 'Gem Pack (Medium)',
    description: '150 gems + bonus',
    type: 'consumable',
    reward: { gems: 175 },
  },
  [ProductId.PREMIUM_UNLOCK]: {
    id: ProductId.PREMIUM_UNLOCK,
    name: 'Premium Pass',
    description: 'Unlock all zones, remove ads, and get bonus rewards',
    type: 'non_consumable',
  },
  [ProductId.COSMETIC_BUNDLE]: {
    id: ProductId.COSMETIC_BUNDLE,
    name: 'Cosmetic Bundle',
    description: 'Exclusive animal skins and decorations',
    type: 'non_consumable',
  },
};

// Check if IAP is configured
export function isIAPConfigured(): boolean {
  // IAP requires native setup, check if we're in a supported environment
  // In Expo managed workflow, IAP needs EAS Build with proper configuration
  return false; // Placeholder - would check for actual IAP availability
}

// IAP state
let initialized = false;
let purchasedProducts: Set<ProductId> = new Set();

// Initialize IAP
export async function initIAP(): Promise<boolean> {
  if (!isIAPConfigured()) {
    console.log('[IAP] Not configured, skipping initialization');
    return false;
  }

  // Placeholder implementation
  // In production, would use expo-in-app-purchases:
  // await InAppPurchases.connectAsync();
  // const { responseCode, results } = await InAppPurchases.getProductsAsync([...]);

  initialized = true;
  console.log('[IAP] Would initialize IAP');
  return true;
}

// Get available products
export async function getProducts(): Promise<Product[]> {
  if (!isIAPConfigured()) {
    // Return catalog with placeholder prices for UI display
    return Object.values(PRODUCT_CATALOG).map(product => ({
      ...product,
      price: 'Coming Soon',
      priceNumber: 0,
    }));
  }

  // Placeholder - would fetch real prices from store
  return Object.values(PRODUCT_CATALOG).map(product => ({
    ...product,
    price: '$0.99',
    priceNumber: 0.99,
  }));
}

// Purchase a product
export async function purchaseProduct(productId: ProductId): Promise<{
  success: boolean;
  error: string | null;
  reward?: { coins?: number; gems?: number };
}> {
  if (!isIAPConfigured()) {
    return { success: false, error: 'In-app purchases not available' };
  }

  // Placeholder implementation
  // In production, would use expo-in-app-purchases:
  // await InAppPurchases.purchaseItemAsync(productId);

  console.log(`[IAP] Would purchase: ${productId}`);

  const product = PRODUCT_CATALOG[productId];
  if (product?.type === 'non_consumable') {
    purchasedProducts.add(productId);
  }

  return {
    success: true,
    error: null,
    reward: product?.reward,
  };
}

// Check if product is purchased (for non-consumables)
export function isProductPurchased(productId: ProductId): boolean {
  return purchasedProducts.has(productId);
}

// Check if ads are removed
export function hasRemovedAds(): boolean {
  return purchasedProducts.has(ProductId.REMOVE_ADS) ||
         purchasedProducts.has(ProductId.PREMIUM_UNLOCK);
}

// Check if premium is unlocked
export function hasPremium(): boolean {
  return purchasedProducts.has(ProductId.PREMIUM_UNLOCK);
}

// Restore purchases
export async function restorePurchases(): Promise<{
  success: boolean;
  restoredProducts: ProductId[];
  error: string | null;
}> {
  if (!isIAPConfigured()) {
    return { success: false, restoredProducts: [], error: 'In-app purchases not available' };
  }

  // Placeholder implementation
  // In production, would use expo-in-app-purchases:
  // const { responseCode, results } = await InAppPurchases.getPurchaseHistoryAsync();

  console.log('[IAP] Would restore purchases');

  return {
    success: true,
    restoredProducts: [],
    error: null,
  };
}

// Finish a transaction (required after purchase)
export async function finishTransaction(purchaseToken: string): Promise<boolean> {
  if (!isIAPConfigured()) {
    return false;
  }

  // Placeholder - would finish the transaction
  console.log(`[IAP] Would finish transaction: ${purchaseToken}`);
  return true;
}

// Get platform (for recording purchases)
export function getPlatform(): 'ios' | 'android' | 'web' {
  return Platform.OS as 'ios' | 'android' | 'web';
}

// Disconnect IAP (cleanup)
export async function disconnectIAP(): Promise<void> {
  if (!initialized) return;

  // Placeholder - would disconnect
  // await InAppPurchases.disconnectAsync();

  initialized = false;
  console.log('[IAP] Would disconnect IAP');
}
