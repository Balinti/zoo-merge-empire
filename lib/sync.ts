import { GameState, PendingOp } from '../game/state/types';
import { getSupabaseClient, isSupabaseConfigured, getCurrentUser } from './supabase';
import { v4 as uuidv4 } from 'uuid';

// Save game state to cloud
export async function syncToCloud(state: GameState): Promise<{ success: boolean; revision: number }> {
  if (!isSupabaseConfigured()) {
    return { success: false, revision: state.meta.localRevision };
  }

  const client = getSupabaseClient();
  const user = await getCurrentUser();

  if (!client || !user) {
    return { success: false, revision: state.meta.localRevision };
  }

  try {
    const { error } = await client
      .from('game_saves')
      .upsert({
        user_id: user.id,
        save_data: state,
        updated_at: new Date().toISOString(),
        client_revision: state.meta.localRevision,
      }, {
        onConflict: 'user_id',
      });

    if (error) {
      console.error('Cloud sync error:', error);
      return { success: false, revision: state.meta.localRevision };
    }

    return { success: true, revision: state.meta.localRevision };
  } catch (error) {
    console.error('Cloud sync exception:', error);
    return { success: false, revision: state.meta.localRevision };
  }
}

// Load game state from cloud
export async function syncFromCloud(): Promise<GameState | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const client = getSupabaseClient();
  const user = await getCurrentUser();

  if (!client || !user) {
    return null;
  }

  try {
    const { data, error } = await client
      .from('game_saves')
      .select('save_data')
      .eq('user_id', user.id)
      .single();

    if (error || !data) {
      return null;
    }

    return data.save_data as GameState;
  } catch (error) {
    console.error('Cloud load exception:', error);
    return null;
  }
}

// Process pending operations queue
export async function processPendingOps(state: GameState): Promise<PendingOp[]> {
  if (!isSupabaseConfigured()) {
    return state.meta.pendingOpsQueue;
  }

  const client = getSupabaseClient();
  const user = await getCurrentUser();

  if (!client || !user) {
    return state.meta.pendingOpsQueue;
  }

  const remainingOps: PendingOp[] = [];

  for (const op of state.meta.pendingOpsQueue) {
    try {
      let success = false;

      switch (op.type) {
        case 'achievement_unlock':
          const { error: achError } = await client
            .from('achievements')
            .insert({
              id: op.id,
              user_id: user.id,
              achievement_key: op.data.achievementKey,
              unlocked_at: new Date(op.createdAt).toISOString(),
            });
          success = !achError;
          break;

        case 'leaderboard_submit':
          const { error: lbError } = await client
            .from('high_scores')
            .insert({
              id: op.id,
              user_id: user.id,
              score: op.data.score as number,
              level: op.data.level as number,
              created_at: new Date(op.createdAt).toISOString(),
            });
          success = !lbError;
          break;

        case 'purchase_record':
          const { error: purchError } = await client
            .from('purchases')
            .insert({
              id: op.id,
              user_id: user.id,
              product_id: op.data.productId,
              platform: op.data.platform,
              purchased_at: new Date(op.createdAt).toISOString(),
            });
          success = !purchError;
          break;
      }

      if (!success) {
        remainingOps.push(op);
      }
    } catch (error) {
      // Keep failed ops in queue for retry
      remainingOps.push(op);
    }
  }

  return remainingOps;
}

// Create pending operation
export function createPendingOp(
  type: PendingOp['type'],
  data: Record<string, unknown>
): PendingOp {
  return {
    id: uuidv4(),
    type,
    data,
    createdAt: Date.now(),
  };
}

// Submit score to leaderboard
export async function submitScore(score: number, level: number): Promise<boolean> {
  if (!isSupabaseConfigured()) {
    return false;
  }

  const client = getSupabaseClient();
  const user = await getCurrentUser();

  if (!client || !user) {
    return false;
  }

  try {
    const { error } = await client
      .from('high_scores')
      .insert({
        user_id: user.id,
        score,
        level,
      });

    return !error;
  } catch (error) {
    return false;
  }
}

// Get leaderboard
export async function getLeaderboard(limit: number = 100): Promise<Array<{
  displayName: string;
  score: number;
  level: number;
}>> {
  if (!isSupabaseConfigured()) {
    return [];
  }

  const client = getSupabaseClient();

  if (!client) {
    return [];
  }

  try {
    const { data, error } = await client
      .from('high_scores')
      .select(`
        score,
        level,
        profiles!inner(display_name)
      `)
      .order('score', { ascending: false })
      .limit(limit);

    if (error || !data) {
      return [];
    }

    return data.map((row: any) => ({
      displayName: row.profiles?.display_name || 'Anonymous',
      score: row.score,
      level: row.level,
    }));
  } catch (error) {
    return [];
  }
}

// Unlock achievement
export async function unlockAchievement(achievementKey: string): Promise<boolean> {
  if (!isSupabaseConfigured()) {
    return false;
  }

  const client = getSupabaseClient();
  const user = await getCurrentUser();

  if (!client || !user) {
    return false;
  }

  try {
    const { error } = await client
      .from('achievements')
      .upsert({
        user_id: user.id,
        achievement_key: achievementKey,
        unlocked_at: new Date().toISOString(),
      }, {
        onConflict: 'user_id,achievement_key',
      });

    return !error;
  } catch (error) {
    return false;
  }
}

// Get user achievements
export async function getUserAchievements(): Promise<string[]> {
  if (!isSupabaseConfigured()) {
    return [];
  }

  const client = getSupabaseClient();
  const user = await getCurrentUser();

  if (!client || !user) {
    return [];
  }

  try {
    const { data, error } = await client
      .from('achievements')
      .select('achievement_key')
      .eq('user_id', user.id);

    if (error || !data) {
      return [];
    }

    return data.map((row: any) => row.achievement_key);
  } catch (error) {
    return [];
  }
}
