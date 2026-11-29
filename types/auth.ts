import type { Session, User, AuthError } from '@supabase/supabase-js';
import type { Profile } from './profile';

/**
 * Credentials required for authenticating with password.
 */
export interface SignInCredentials {
  email: string;
  password: string;
}

/**
 * Payload required for registering a new CleanLoop resident account.
 */
export interface SignUpPayload {
  email: string;
  password: string;
  fullName: string;
  emailRedirectTo?: string;
}

/**
 * Complete auth state for session and user profile management.
 */
export interface AuthState {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  isLoading: boolean;
  error: AuthError | Error | null;
}

/**
 * Result returned by authentication operations (signIn, signUp).
 */
export interface AuthResult {
  user: User | null;
  session: Session | null;
}

/**
 * Interface exposed by the global Authentication Context.
 */
export interface AuthContextValue extends AuthState {
  signIn: (credentials: SignInCredentials) => Promise<AuthResult>;
  signUp: (payload: SignUpPayload) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

