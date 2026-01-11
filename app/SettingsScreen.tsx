import React from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Switch,
  Alert,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ZoneId } from '../game/state/types';
import { useGame } from '../components/GameContext';
import { isSupabaseConfigured, signOut, isAnonymousUser } from '../lib/supabase';
import { restorePurchases, hasRemovedAds } from '../lib/iap';
import { deleteSave } from '../lib/storage';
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

type SettingsScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Settings'>;
};

export function SettingsScreen({ navigation }: SettingsScreenProps) {
  const { state, dispatch, saveNow } = useGame();
  const { settings } = state;

  const handleToggleMute = (value: boolean) => {
    dispatch({ type: 'UPDATE_SETTINGS', settings: { mute: value } });
    Haptics.onButtonTap();
  };

  const handleToggleHaptics = (value: boolean) => {
    dispatch({ type: 'UPDATE_SETTINGS', settings: { hapticsEnabled: value } });
    if (value) {
      Haptics.onButtonTap();
    }
  };

  const handleMusicVolumeChange = (increase: boolean) => {
    const newVolume = Math.max(0, Math.min(1, settings.musicVolume + (increase ? 0.1 : -0.1)));
    dispatch({ type: 'UPDATE_SETTINGS', settings: { musicVolume: newVolume } });
    Haptics.onButtonTap();
  };

  const handleSfxVolumeChange = (increase: boolean) => {
    const newVolume = Math.max(0, Math.min(1, settings.sfxVolume + (increase ? 0.1 : -0.1)));
    dispatch({ type: 'UPDATE_SETTINGS', settings: { sfxVolume: newVolume } });
    Haptics.onButtonTap();
  };

  const handleRestorePurchases = async () => {
    Haptics.onButtonTap();
    const result = await restorePurchases();
    if (result.success) {
      Alert.alert('Success', `Restored ${result.restoredProducts.length} purchases.`);
    } else {
      Alert.alert('Error', result.error || 'Failed to restore purchases.');
    }
  };

  const handleSignOut = async () => {
    Haptics.onButtonTap();
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out? Your local progress will be preserved.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await signOut();
            dispatch({ type: 'SET_USER', userId: '', isAnonymous: true });
          },
        },
      ]
    );
  };

  const handleResetProgress = () => {
    Haptics.onButtonTap();
    Alert.alert(
      'Reset Progress',
      'Are you sure you want to reset all progress? This cannot be undone!',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await deleteSave();
            Alert.alert('Reset Complete', 'Please restart the app to begin fresh.');
          },
        },
      ]
    );
  };

  const handleSaveNow = async () => {
    Haptics.onButtonTap();
    await saveNow();
    Alert.alert('Saved', 'Your progress has been saved.');
  };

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
          <Text style={styles.title}>Settings</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.scrollView}>
          {/* Audio Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Audio</Text>

            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Mute All</Text>
              </View>
              <Switch
                value={settings.mute}
                onValueChange={handleToggleMute}
                trackColor={{ false: '#ddd', true: '#007bff' }}
              />
            </View>

            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Music Volume</Text>
                <Text style={styles.settingValue}>
                  {Math.round(settings.musicVolume * 100)}%
                </Text>
              </View>
              <View style={styles.volumeControls}>
                <TouchableOpacity
                  style={styles.volumeButton}
                  onPress={() => handleMusicVolumeChange(false)}
                >
                  <Text style={styles.volumeButtonText}>−</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.volumeButton}
                  onPress={() => handleMusicVolumeChange(true)}
                >
                  <Text style={styles.volumeButtonText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>SFX Volume</Text>
                <Text style={styles.settingValue}>
                  {Math.round(settings.sfxVolume * 100)}%
                </Text>
              </View>
              <View style={styles.volumeControls}>
                <TouchableOpacity
                  style={styles.volumeButton}
                  onPress={() => handleSfxVolumeChange(false)}
                >
                  <Text style={styles.volumeButtonText}>−</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.volumeButton}
                  onPress={() => handleSfxVolumeChange(true)}
                >
                  <Text style={styles.volumeButtonText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Haptics Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Haptics</Text>

            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Vibration Feedback</Text>
              </View>
              <Switch
                value={settings.hapticsEnabled}
                onValueChange={handleToggleHaptics}
                trackColor={{ false: '#ddd', true: '#007bff' }}
              />
            </View>
          </View>

          {/* Account Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Account</Text>

            <View style={styles.accountStatus}>
              <Text style={styles.accountIcon}>
                {state.meta.isAnonymous ? '👤' : '✓'}
              </Text>
              <Text style={styles.accountText}>
                {state.meta.isAnonymous
                  ? 'Playing as Guest'
                  : 'Signed In'}
              </Text>
            </View>

            {isSupabaseConfigured() && !state.meta.isAnonymous && (
              <TouchableOpacity
                style={styles.actionButton}
                onPress={handleSignOut}
              >
                <Text style={styles.actionButtonText}>Sign Out</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleRestorePurchases}
            >
              <Text style={styles.actionButtonText}>Restore Purchases</Text>
            </TouchableOpacity>
          </View>

          {/* Data Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Data</Text>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleSaveNow}
            >
              <Text style={styles.actionButtonText}>Save Now</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.dangerButton]}
              onPress={handleResetProgress}
            >
              <Text style={[styles.actionButtonText, styles.dangerText]}>
                Reset All Progress
              </Text>
            </TouchableOpacity>
          </View>

          {/* Info Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Version</Text>
              <Text style={styles.infoValue}>1.0.0</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Games Played</Text>
              <Text style={styles.infoValue}>{state.meta.gamesPlayed}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Ads Removed</Text>
              <Text style={styles.infoValue}>{hasRemovedAds() ? 'Yes' : 'No'}</Text>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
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
    minWidth: 60,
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
  placeholder: {
    minWidth: 60,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#888',
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingInfo: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    color: '#333',
  },
  settingValue: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  volumeControls: {
    flexDirection: 'row',
    gap: 8,
  },
  volumeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  volumeButtonText: {
    fontSize: 20,
    color: '#333',
  },
  accountStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    marginBottom: 8,
  },
  accountIcon: {
    fontSize: 24,
  },
  accountText: {
    fontSize: 16,
    color: '#333',
  },
  actionButton: {
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginVertical: 4,
  },
  actionButtonText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  dangerButton: {
    backgroundColor: '#f8d7da',
  },
  dangerText: {
    color: '#721c24',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
  },
  infoValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
});
