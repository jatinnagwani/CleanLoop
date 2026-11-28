import type { AuthError, Session, User } from '@supabase/supabase-js';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  getSession as authGetSession,
  signIn as authSignIn,
  signOut as authSignOut,
  signUp as authSignUp,
  getCurrentProfile,
} from '@/services/auth';
import { supabase } from '@/services/supabase';
import type {
  AuthContextValue,
  AuthResult,
  Profile,
  SignInCredentials,
  SignUpPayload,
} from '@/types';

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<AuthError | Error | null>(null);

  // Tracking refs to prevent race conditions and memory leaks
  const isMountedRef = useRef<boolean>(true);
  const currentUserIdRef = useRef<string | null>(null);
  const profileRequestIdRef = useRef<number>(0);
  const hasReceivedAuthEventRef = useRef<boolean>(false);

  // Timers: track both scheduled initial fetches and bounded retry delays
  const scheduleTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryTimeoutsRef = useRef<Map<number, () => void>>(new Map());

  /**
   * Clears all pending asynchronous timers and resolves any pending retry delays
   * so no async operation remains suspended indefinitely.
   */
  const clearAllTimers = useCallback(() => {
    if (scheduleTimeoutRef.current) {
      clearTimeout(scheduleTimeoutRef.current);
      scheduleTimeoutRef.current = null;
    }

    retryTimeoutsRef.current.forEach((cancel) => cancel());
    retryTimeoutsRef.current.clear();
  }, []);

  /**
   * Bounded profile fetch with retry mechanism.
   * Handles asynchronous profile provisioning by the PostgreSQL database trigger.
   * Safe against indefinite suspension via cancellation-aware delay.
   */
  const fetchProfileWithRetry = useCallback(
    async (targetUserId: string, maxRetries = 3, delayMs = 600): Promise<Profile | null> => {
      const requestId = ++profileRequestIdRef.current;

      for (let attempt = 1; attempt <= maxRetries; attempt++) {
        // Abort if unmounted or user has switched/logged out
        if (!isMountedRef.current || currentUserIdRef.current !== targetUserId) {
          return null;
        }

        try {
          const profileData = await getCurrentProfile(targetUserId);

          // Verify request freshness before applying state
          if (
            isMountedRef.current &&
            currentUserIdRef.current === targetUserId &&
            requestId === profileRequestIdRef.current
          ) {
            if (profileData) {
              setProfile(profileData);
              return profileData;
            }
          }
        } catch (fetchErr) {
          // Non-crashing profile fetch warning
          console.warn(`[AuthContext] Error fetching profile attempt ${attempt}:`, fetchErr);
        }

        // Wait before subsequent retry if attempts remain and user is unchanged
        if (attempt < maxRetries) {
          await new Promise<void>((resolve) => {
            let timer: ReturnType<typeof setTimeout> | null = null;
            let settled = false;

            const finish = () => {
              if (settled) return;

              settled = true;

              if (timer) {
                clearTimeout(timer);
                timer = null;
              }

              retryTimeoutsRef.current.delete(requestId);
              resolve();
            };

            retryTimeoutsRef.current.set(requestId, finish);

            timer = setTimeout(finish, delayMs);
          });

          // Re-validate after sleep before proceeding to next attempt
          if (
            !isMountedRef.current ||
            currentUserIdRef.current !== targetUserId ||
            requestId !== profileRequestIdRef.current
          ) {
            return null;
          }
        }
      }

      // If attempts exhausted and user still matches without a profile
      if (
        isMountedRef.current &&
        currentUserIdRef.current === targetUserId &&
        requestId === profileRequestIdRef.current
      ) {
        setProfile(null);
      }

      return null;
    },
    []
  );

  /**
   * Schedules profile fetching outside synchronous Supabase auth callbacks.
   */
  const scheduleProfileFetch = useCallback(
    (userId: string, retries: number) => {
      clearAllTimers();

      scheduleTimeoutRef.current = setTimeout(() => {
        scheduleTimeoutRef.current = null;
        if (isMountedRef.current && currentUserIdRef.current === userId) {
          fetchProfileWithRetry(userId, retries);
        }
      }, 0);
    },
    [clearAllTimers, fetchProfileWithRetry]
  );

  // Initial session hydration on mount & Auth listener setup
  useEffect(() => {
    isMountedRef.current = true;
    hasReceivedAuthEventRef.current = false;

    const hydrateSession = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const initialSession = await authGetSession();

        // Guard against race: if an auth event fired while getSession() was resolving,
        // do not overwrite the newer state.
        if (!isMountedRef.current || hasReceivedAuthEventRef.current) {
          return;
        }

        setSession(initialSession);
        setUser(initialSession?.user ?? null);

        if (initialSession?.user) {
          currentUserIdRef.current = initialSession.user.id;
          await fetchProfileWithRetry(initialSession.user.id, 2);
        } else {
          currentUserIdRef.current = null;
          setProfile(null);
        }
      } catch (err) {
        if (!isMountedRef.current || hasReceivedAuthEventRef.current) return;
        const errObj = err instanceof Error ? err : new Error(String(err));
        setError(errObj);
      } finally {
        // Only mark loading complete if no newer auth event has superseded this hydration
        if (isMountedRef.current && !hasReceivedAuthEventRef.current) {
          setIsLoading(false);
        }
      }
    };

    hydrateSession();

    // Listen to real-time auth state events
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (!isMountedRef.current) return;

      // Mark that an explicit auth event occurred so initial hydration will not supersede it
      hasReceivedAuthEventRef.current = true;

      switch (event) {
        case 'SIGNED_IN': {
          setSession(newSession);
          setUser(newSession?.user ?? null);
          setError(null);

          if (newSession?.user) {
            // If user switched, invalidate older profile requests immediately
            if (currentUserIdRef.current !== newSession.user.id) {
              clearAllTimers();
              profileRequestIdRef.current++;
              setProfile(null);
            }
            currentUserIdRef.current = newSession.user.id;
            scheduleProfileFetch(newSession.user.id, 3);
          }

          setIsLoading(false);
          break;
        }

        case 'SIGNED_OUT': {
          clearAllTimers();
          profileRequestIdRef.current++;
          currentUserIdRef.current = null;
          setSession(null);
          setUser(null);
          setProfile(null);
          setIsLoading(false);
          break;
        }

        case 'TOKEN_REFRESHED': {
          setSession(newSession);
          setUser(newSession?.user ?? null);
          break;
        }

        case 'USER_UPDATED': {
          setSession(newSession);
          setUser(newSession?.user ?? null);

          if (newSession?.user) {
            // User-switch protection: invalidate older timers & profile requests if ID changed
            if (currentUserIdRef.current !== newSession.user.id) {
              clearAllTimers();
              profileRequestIdRef.current++;
              setProfile(null);
            }
            currentUserIdRef.current = newSession.user.id;
            scheduleProfileFetch(newSession.user.id, 1);
          } else {
            clearAllTimers();
            profileRequestIdRef.current++;
            currentUserIdRef.current = null;
            setProfile(null);
          }
          break;
        }

        default: {
          // Handles other events such as INITIAL_SESSION in Supabase v2
          setSession(newSession);
          setUser(newSession?.user ?? null);

          if (newSession?.user) {
            if (currentUserIdRef.current !== newSession.user.id) {
              clearAllTimers();
              profileRequestIdRef.current++;
              setProfile(null);
            }
            currentUserIdRef.current = newSession.user.id;
            scheduleProfileFetch(newSession.user.id, 1);
          } else {
            clearAllTimers();
            profileRequestIdRef.current++;
            currentUserIdRef.current = null;
            setProfile(null);
          }

          setIsLoading(false);
          break;
        }
      }
    });

    return () => {
      isMountedRef.current = false;
      clearAllTimers();
      profileRequestIdRef.current++;
      subscription.unsubscribe();
    };
  }, [clearAllTimers, fetchProfileWithRetry, scheduleProfileFetch]);

  // Sign In action: on success, onAuthStateChange('SIGNED_IN') updates state and loading.
  // On failure or missing session, error is explicitly handled and loading is cleared.
  const signIn = useCallback(async (credentials: SignInCredentials): Promise<AuthResult> => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await authSignIn(credentials);

      // Do not silently treat a sign-in response without an active session as authenticated
      if (!result.session) {
        const noSessionError = new Error(
          'Sign in was successful but no active session was established. Please verify your credentials or email confirmation.'
        );
        if (isMountedRef.current) {
          setError(noSessionError);
          setIsLoading(false);
        }
        throw noSessionError;
      }

      return result;
    } catch (err) {
      const errObj = err instanceof Error ? err : new Error(String(err));
      if (isMountedRef.current) {
        setError(errObj);
        setIsLoading(false);
      }
      throw errObj;
    }
  }, []);

  // Sign Up action: handles both immediate session and unconfirmed email states.
  // On failure, catch block clears loading to avoid hanging states.
  const signUp = useCallback(async (payload: SignUpPayload): Promise<AuthResult> => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await authSignUp(payload);
      // When email confirmation is required, session is null and no SIGNED_IN event fires.
      // Clear loading state here so UI can prompt user to check their email.
      if (!result.session && isMountedRef.current) {
        setIsLoading(false);
      }
      return result;
    } catch (err) {
      const errObj = err instanceof Error ? err : new Error(String(err));
      if (isMountedRef.current) {
        setError(errObj);
        setIsLoading(false);
      }
      throw errObj;
    }
  }, []);

  // Sign Out action: clears state and pending timers.
  const signOut = useCallback(async (): Promise<void> => {
    const previousUserId = currentUserIdRef.current;

    setIsLoading(true);
    setError(null);
    clearAllTimers();
    profileRequestIdRef.current++;
    currentUserIdRef.current = null;

    try {
      await authSignOut();

      if (isMountedRef.current) {
        setSession(null);
        setUser(null);
        setProfile(null);
        setIsLoading(false);
      }
    } catch (err) {
      const errObj = err instanceof Error ? err : new Error(String(err));

      if (isMountedRef.current) {
        currentUserIdRef.current = previousUserId;
        setError(errObj);
        setIsLoading(false);
      }

      throw errObj;
    }
  }, [clearAllTimers]);

  // Manual Profile Refresh
  const refreshProfile = useCallback(async (): Promise<void> => {
    const currentId = currentUserIdRef.current;
    if (!currentId) {
      setProfile(null);
      return;
    }

    try {
      await fetchProfileWithRetry(currentId, 1);
    } catch (err) {
      console.warn('[AuthContext] Manual refreshProfile failed:', err);
    }
  }, [fetchProfileWithRetry]);

  const value: AuthContextValue = {
    session,
    user,
    profile,
    isLoading,
    error,
    signIn,
    signUp,
    signOut,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook to consume AuthContext directly from within the context file if desired.
 */
export function useAuthContext(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
}
