import { createClient, SupabaseClient, User } from '@supabase/supabase-js';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SUPABASE_URL = Constants.expoConfig?.extra?.supabaseUrl;
const SUPABASE_ANON_KEY = Constants.expoConfig?.extra?.supabaseAnonKey;

// Check if Supabase is configured
export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

// Create Supabase client (lazy initialization)
let supabaseClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    return null;
  }

  if (!supabaseClient) {
    supabaseClient = createClient(SUPABASE_URL!, SUPABASE_ANON_KEY!, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    });
  }

  return supabaseClient;
}

// Sign in anonymously
export async function signInAnonymously(): Promise<User | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const { data, error } = await client.auth.signInAnonymously();

    if (error) {
      console.error('Anonymous sign in error:', error);
      return null;
    }

    return data.user;
  } catch (error) {
    console.error('Anonymous sign in exception:', error);
    return null;
  }
}

// Sign up with email (link to existing anonymous account)
export async function signUpWithEmail(email: string, password: string): Promise<{ user: User | null; error: string | null }> {
  const client = getSupabaseClient();
  if (!client) {
    return { user: null, error: 'Supabase not configured' };
  }

  try {
    // Check if we have a current anonymous session
    const { data: sessionData } = await client.auth.getSession();

    if (sessionData?.session?.user?.is_anonymous) {
      // Try to link the anonymous account to the email
      const { data, error } = await client.auth.updateUser({
        email,
        password,
      });

      if (error) {
        return { user: null, error: error.message };
      }

      return { user: data.user, error: null };
    } else {
      // No anonymous session, do regular signup
      const { data, error } = await client.auth.signUp({
        email,
        password,
      });

      if (error) {
        return { user: null, error: error.message };
      }

      return { user: data.user, error: null };
    }
  } catch (error: any) {
    return { user: null, error: error.message || 'An error occurred' };
  }
}

// Sign in with email
export async function signInWithEmail(email: string, password: string): Promise<{ user: User | null; error: string | null }> {
  const client = getSupabaseClient();
  if (!client) {
    return { user: null, error: 'Supabase not configured' };
  }

  try {
    const { data, error } = await client.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { user: null, error: error.message };
    }

    return { user: data.user, error: null };
  } catch (error: any) {
    return { user: null, error: error.message || 'An error occurred' };
  }
}

// Sign out
export async function signOut(): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return true;

  try {
    await client.auth.signOut();
    return true;
  } catch (error) {
    console.error('Sign out error:', error);
    return false;
  }
}

// Get current user
export async function getCurrentUser(): Promise<User | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const { data } = await client.auth.getUser();
    return data.user;
  } catch (error) {
    return null;
  }
}

// Get current session
export async function getSession() {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const { data } = await client.auth.getSession();
    return data.session;
  } catch (error) {
    return null;
  }
}

// Check if user is anonymous
export async function isAnonymousUser(): Promise<boolean> {
  const user = await getCurrentUser();
  return user?.is_anonymous ?? true;
}
