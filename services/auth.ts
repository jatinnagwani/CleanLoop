import type { Session, User } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import { supabase } from './supabase';
import type { SignInCredentials, SignUpPayload, AuthResult, Profile } from '@/types';

/**
 * Generates the deep link redirect URI targeting the auth/callback route.
 * Uses the configured 'cleanloop' scheme from app.json.
 */
export function getAuthCallbackUrl(): string {
  return Linking.createURL('auth/callback', { scheme: 'cleanloop' });
}

/**
 * Authenticates an existing user using email and password.
 *
 * @param credentials User email and password.
 * @returns Object containing authenticated User and Session.
 * @throws AuthError or Error if authentication fails.
 */
export async function signIn({ email, password }: SignInCredentials): Promise<AuthResult> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) {
    throw error;
  }

  return {
    user: data.user,
    session: data.session,
  };
}

/**
 * Registers a new resident account and passes the full name to raw_user_meta_data
 * so the database trigger `on_auth_user_created` can automatically create the profile.
 * Generates and passes the email confirmation deep link redirect URI.
 *
 * @param payload Registration details (email, password, fullName, optional emailRedirectTo).
 * @returns Object containing the created User and optional Session (if auto-confirmed).
 * @throws AuthError or Error if registration fails.
 */
export async function signUp({
  email,
  password,
  fullName,
  emailRedirectTo,
}: SignUpPayload): Promise<AuthResult> {
  const trimmedName = fullName.trim();
  const trimmedEmail = email.trim();
  const redirectUrl = emailRedirectTo ?? getAuthCallbackUrl();

  const { data, error } = await supabase.auth.signUp({
    email: trimmedEmail,
    password,
    options: {
      data: {
        full_name: trimmedName,
      },
      emailRedirectTo: redirectUrl,
    },
  });

  if (error) {
    throw error;
  }

  return {
    user: data.user,
    session: data.session,
  };
}

/**
 * Exchanges a PKCE authorization code for an authenticated session.
 *
 * @param code The authorization code received from the email confirmation deep link.
 * @returns Object containing the authenticated User and Session.
 * @throws AuthError or Error if the code is invalid, expired, or already used.
 */
export async function exchangeCodeForSession(code: string): Promise<AuthResult> {
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    throw error;
  }

  return {
    user: data.user,
    session: data.session,
  };
}

/**
 * Signs out the currently authenticated user and clears persistent session storage.
 *
 * @throws AuthError or Error if sign out fails.
 */
export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw error;
  }
}

/**
 * Retrieves the currently active Supabase auth session from local storage or memory.
 *
 * @returns The active Session or null if not authenticated.
 * @throws AuthError or Error if retrieving session fails.
 */
export async function getSession(): Promise<Session | null> {
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    throw error;
  }
  return data.session;
}

/**
 * Fetches the database profile for the currently authenticated user from `public.profiles`.
 * If a specific userId is passed, it fetches that user's profile.
 *
 * @param userId Optional specific user UUID. Defaults to the currently authenticated user.
 * @returns The Profile object or null if not found/unauthenticated.
 * @throws Error if fetching profile fails.
 */
export async function getCurrentProfile(userId?: string): Promise<Profile | null> {
  let targetId = userId;

  if (!targetId) {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) {
      throw userError;
    }

    if (!user) {
      return null;
    }

    targetId = user.id;
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', targetId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data as Profile | null;
}
