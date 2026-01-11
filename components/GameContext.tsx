import React, { createContext, useContext, useReducer, useEffect, useCallback, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import {
  GameState,
  GameAction,
  TICK_INTERVAL_MS,
} from '../game/state/types';
import { createInitialState } from '../game/state/initialState';
import { gameReducer } from '../game/engine/reducer';
import { processTick } from '../game/engine/tick';
import { calculateOfflineGains } from '../game/engine/offline';
import { loadGame, saveGame, debouncedSave, immediateSave } from '../lib/storage';
import { updateAudioSettings, initAudio } from '../lib/audio';
import { updateHapticsSettings } from '../lib/haptics';
import { isSupabaseConfigured, signInAnonymously, getCurrentUser } from '../lib/supabase';
import { syncToCloud } from '../lib/sync';

interface GameContextType {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  isLoading: boolean;
  saveNow: () => Promise<void>;
}

const GameContext = createContext<GameContextType | null>(null);

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}

interface GameProviderProps {
  children: React.ReactNode;
}

export function GameProvider({ children }: GameProviderProps) {
  const [state, baseDispatch] = useReducer(gameReducer, null, createInitialState);
  const [isLoading, setIsLoading] = React.useState(true);
  const tickIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);
  const stateRef = useRef<GameState>(state);

  // Keep stateRef in sync with current state
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Wrapped dispatch that triggers save after state updates
  const dispatch = useCallback((action: GameAction) => {
    baseDispatch(action);
    // Schedule save - the reducer will have updated state by next tick
    setTimeout(() => {
      debouncedSave(stateRef.current);
    }, 0);
  }, []);

  // Initialize game
  useEffect(() => {
    async function init() {
      try {
        // Initialize audio
        await initAudio();

        // Load saved game
        const savedState = await loadGame();

        // Check for offline gains
        const now = Date.now();
        const offlineGains = calculateOfflineGains(savedState, now);

        if (offlineGains.duration > 60 && offlineGains.coinsEarned > 0) {
          baseDispatch({ type: 'APPLY_OFFLINE_GAINS', summary: offlineGains });
        }

        // Hydrate state
        baseDispatch({ type: 'HYDRATE', state: savedState });

        // Update settings for audio/haptics
        updateAudioSettings(savedState.settings);
        updateHapticsSettings(savedState.settings);

        // Initialize Supabase if configured
        if (isSupabaseConfigured()) {
          const user = await getCurrentUser();
          if (!user) {
            const newUser = await signInAnonymously();
            if (newUser) {
              baseDispatch({
                type: 'SET_USER',
                userId: newUser.id,
                isAnonymous: newUser.is_anonymous ?? true,
              });
            }
          } else {
            baseDispatch({
              type: 'SET_USER',
              userId: user.id,
              isAnonymous: user.is_anonymous ?? false,
            });
          }
        }

        setIsLoading(false);
      } catch (error) {
        console.error('Failed to initialize game:', error);
        setIsLoading(false);
      }
    }

    init();
  }, []);

  // Start game tick
  useEffect(() => {
    if (isLoading) return;

    tickIntervalRef.current = setInterval(() => {
      const currentState = stateRef.current;
      const newState = processTick(currentState, Date.now());
      baseDispatch({ type: 'HYDRATE', state: newState });
    }, TICK_INTERVAL_MS);

    return () => {
      if (tickIntervalRef.current) {
        clearInterval(tickIntervalRef.current);
      }
    };
  }, [isLoading]);

  // Handle app state changes (background/foreground)
  useEffect(() => {
    const subscription = AppState.addEventListener('change', async (nextAppState) => {
      const currentState = stateRef.current;
      if (
        appStateRef.current.match(/active/) &&
        nextAppState.match(/inactive|background/)
      ) {
        // App going to background - save immediately
        await immediateSave(currentState);

        // Sync to cloud if configured
        if (isSupabaseConfigured()) {
          await syncToCloud(currentState);
        }
      } else if (
        appStateRef.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        // App coming to foreground - calculate offline gains
        const now = Date.now();
        const offlineGains = calculateOfflineGains(currentState, now);

        if (offlineGains.duration > 60 && offlineGains.coinsEarned > 0) {
          baseDispatch({ type: 'APPLY_OFFLINE_GAINS', summary: offlineGains });
        }
      }

      appStateRef.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, []);

  // Update audio/haptics settings when they change
  useEffect(() => {
    updateAudioSettings(state.settings);
    updateHapticsSettings(state.settings);
  }, [state.settings]);

  // Save now function for manual saves
  const saveNow = useCallback(async () => {
    const currentState = stateRef.current;
    await immediateSave(currentState);
    if (isSupabaseConfigured()) {
      await syncToCloud(currentState);
    }
  }, []);

  const value: GameContextType = {
    state,
    dispatch,
    isLoading,
    saveNow,
  };

  return (
    <GameContext.Provider value={value}>
      {children}
    </GameContext.Provider>
  );
}
