import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

// ---------------------------------------------------------------------------
// Lazy singleton — the client is created only on first access, NOT at module
// evaluation time.
//
// Why: Expo Router's static/server manifest export (expo export:embed) runs a
// separate Metro bundle pass in a Node.js environment
// (resolver.environment=node, transform.environment=node) to crawl routes.
// In that pass, EXPO_PUBLIC_* variables are NOT substituted by Metro's client
// inline-replacement, so process.env.EXPO_PUBLIC_* reads return undefined even
// when the variables are set in the EAS environment.
//
// A module-level `throw` during that import causes the server manifest bundle
// to crash with "Missing EXPO_PUBLIC_SUPABASE_URL", aborting the entire build.
//
// The lazy getter defers both validation and client construction until the
// first actual Supabase call, which only ever happens in the native/client
// runtime where the values are always present.
// ---------------------------------------------------------------------------

let _supabase: SupabaseClient | null = null;

function getSupabaseClient(): SupabaseClient {
  if (_supabase) return _supabase;

  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl) {
    throw new Error(
      'Missing EXPO_PUBLIC_SUPABASE_URL environment variable. Please define it in your .env file.'
    );
  }

  if (!supabaseAnonKey) {
    throw new Error(
      'Missing EXPO_PUBLIC_SUPABASE_ANON_KEY environment variable. Please define it in your .env file.'
    );
  }

  _supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  });

  return _supabase;
}

// Proxy so that every existing `supabase.auth.*` / `supabase.from(...)` call
// in the codebase continues to work without any changes. The Proxy intercepts
// property reads and delegates them to the lazy singleton.
export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    return (getSupabaseClient() as unknown as Record<string | symbol, unknown>)[prop];
  },
});

export default supabase;
