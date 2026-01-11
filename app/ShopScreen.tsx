import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ZoneId } from '../game/state/types';
import { useGame } from '../components/GameContext';
import {
  isIAPConfigured,
  getProducts,
  purchaseProduct,
  restorePurchases,
  hasRemovedAds,
  Product,
  ProductId,
} from '../lib/iap';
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

type ShopScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Shop'>;
};

export function ShopScreen({ navigation }: ShopScreenProps) {
  const { state, dispatch } = useGame();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    const prods = await getProducts();
    setProducts(prods);
    setLoading(false);
  };

  const handlePurchase = async (productId: ProductId) => {
    Haptics.onButtonTap();

    if (!isIAPConfigured()) {
      Alert.alert('Coming Soon', 'In-app purchases are not yet available.');
      return;
    }

    const result = await purchaseProduct(productId);

    if (result.success && result.reward) {
      if (result.reward.coins) {
        // Add coins to game state
        dispatch({
          type: 'APPLY_OFFLINE_GAINS',
          summary: {
            duration: 0,
            coinsEarned: result.reward.coins,
            satisfactionAverage: 0,
            staffFocus: state.meta.staffFocus,
            bonusApplied: 1,
          },
        });
      }
      if (result.reward.gems) {
        // Would add gems - for now just show success
      }
      Alert.alert('Success', 'Purchase completed!');
    } else if (result.error) {
      Alert.alert('Error', result.error);
    }
  };

  const handleRestore = async () => {
    Haptics.onButtonTap();

    const result = await restorePurchases();
    if (result.success) {
      Alert.alert('Restored', `Restored ${result.restoredProducts.length} purchases.`);
    } else if (result.error) {
      Alert.alert('Error', result.error);
    }
  };

  const coinPacks = products.filter(p =>
    p.id.includes('coins') || p.id.includes('COIN')
  );
  const gemPacks = products.filter(p =>
    p.id.includes('gems') || p.id.includes('GEM')
  );
  const specialOffers = products.filter(p =>
    p.id.includes('premium') || p.id.includes('remove_ads') || p.id.includes('cosmetic')
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Shop</Text>
          <TouchableOpacity
            style={styles.restoreButton}
            onPress={handleRestore}
          >
            <Text style={styles.restoreButtonText}>Restore</Text>
          </TouchableOpacity>
        </View>

        {/* Current Balance */}
        <View style={styles.balanceContainer}>
          <View style={styles.balanceItem}>
            <Text style={styles.balanceIcon}>🪙</Text>
            <Text style={styles.balanceValue}>
              {state.economy.coins.toLocaleString()}
            </Text>
          </View>
          <View style={styles.balanceItem}>
            <Text style={styles.balanceIcon}>💎</Text>
            <Text style={styles.balanceValue}>
              {state.economy.gems.toLocaleString()}
            </Text>
          </View>
        </View>

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
        >
          {/* Special Offers */}
          {specialOffers.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Special Offers</Text>
              {specialOffers.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onPurchase={() => handlePurchase(product.id)}
                  highlight
                />
              ))}
            </View>
          )}

          {/* Coin Packs */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Coin Packs</Text>
            <View style={styles.productsGrid}>
              {coinPacks.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onPurchase={() => handlePurchase(product.id)}
                />
              ))}
            </View>
            {coinPacks.length === 0 && (
              <Text style={styles.comingSoon}>Coming Soon</Text>
            )}
          </View>

          {/* Gem Packs */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Gem Packs</Text>
            <View style={styles.productsGrid}>
              {gemPacks.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onPurchase={() => handlePurchase(product.id)}
                />
              ))}
            </View>
            {gemPacks.length === 0 && (
              <Text style={styles.comingSoon}>Coming Soon</Text>
            )}
          </View>

          {/* Ad-free status */}
          <View style={styles.section}>
            <View style={styles.adFreeStatus}>
              <Text style={styles.adFreeIcon}>
                {hasRemovedAds() ? '✅' : '📺'}
              </Text>
              <Text style={styles.adFreeText}>
                {hasRemovedAds() ? 'Ads Removed!' : 'Remove ads for an ad-free experience'}
              </Text>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

interface ProductCardProps {
  product: Product;
  onPurchase: () => void;
  highlight?: boolean;
}

function ProductCard({ product, onPurchase, highlight }: ProductCardProps) {
  const getProductIcon = () => {
    if (product.id.includes('coins') || product.id.includes('COIN')) return '🪙';
    if (product.id.includes('gems') || product.id.includes('GEM')) return '💎';
    if (product.id.includes('premium')) return '👑';
    if (product.id.includes('remove_ads')) return '🚫';
    if (product.id.includes('cosmetic')) return '🎨';
    return '📦';
  };

  return (
    <TouchableOpacity
      style={[styles.productCard, highlight && styles.productCardHighlight]}
      onPress={onPurchase}
    >
      <Text style={styles.productIcon}>{getProductIcon()}</Text>
      <Text style={styles.productName}>{product.name}</Text>
      <Text style={styles.productDescription}>{product.description}</Text>
      <View style={styles.priceButton}>
        <Text style={styles.priceText}>{product.price}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  backButton: {
    paddingVertical: 8,
  },
  backButtonText: {
    fontSize: 16,
    color: '#007bff',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  restoreButton: {
    paddingVertical: 8,
  },
  restoreButtonText: {
    fontSize: 14,
    color: '#007bff',
  },
  balanceContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    paddingVertical: 16,
    backgroundColor: '#fff',
    marginBottom: 8,
  },
  balanceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  balanceIcon: {
    fontSize: 24,
  },
  balanceValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  productCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  productCardHighlight: {
    backgroundColor: '#fff3cd',
    borderWidth: 2,
    borderColor: '#ffc107',
  },
  productIcon: {
    fontSize: 36,
    marginBottom: 8,
  },
  productName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 4,
  },
  productDescription: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
    marginBottom: 12,
  },
  priceButton: {
    backgroundColor: '#007bff',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  priceText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  comingSoon: {
    fontSize: 14,
    color: '#888',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: 20,
  },
  adFreeStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
  },
  adFreeIcon: {
    fontSize: 24,
  },
  adFreeText: {
    fontSize: 14,
    color: '#666',
  },
});
