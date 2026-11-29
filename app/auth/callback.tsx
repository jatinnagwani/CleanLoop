import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Recycle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react-native';

import { colors, radii, spacing, typography, shadows } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { exchangeCodeForSession } from '@/services/auth';

type CallbackStatus = 'loading' | 'success' | 'error';

export default function AuthCallbackScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    code?: string;
    error?: string;
    error_code?: string;
    error_description?: string;
  }>();

  const { width } = useWindowDimensions();
  const isCompact = width < 360;

  const [status, setStatus] = useState<CallbackStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Prevent duplicate code exchanges on multiple renders or StrictMode mounts
  const exchangedCodeRef = useRef<string | null>(null);
  // useRef instead of a local variable so StrictMode's second effect setup can reset
  // it to true, allowing the original in-flight async exchange to update the UI once
  // it resolves (the duplicate-exchange guard prevents a second Supabase call).
  const isMountedRef = useRef(true);

  useEffect(() => {
    // Reset on every effect setup — this is what unblocks the original exchange
    // after StrictMode's remount, while still protecting against actual unmounts.
    isMountedRef.current = true;

    // 1. Check for incoming error parameters from Supabase redirect
    if (params.error || params.error_description) {
      const description =
        params.error_description ||
        params.error ||
        'The confirmation link is invalid or has expired.';
      setStatus('error');
      setErrorMessage(description);
      return () => {
        isMountedRef.current = false;
      };
    }

    const code = params.code;

    // 2. Guard against missing PKCE code parameter
    if (!code) {
      setStatus('error');
      setErrorMessage(
        'No verification code was found in the link. Please check your confirmation email and try again.'
      );
      return () => {
        isMountedRef.current = false;
      };
    }

    // 3. Prevent duplicate code exchanges (PKCE codes are single-use).
    // Even on early return, isMountedRef.current has already been reset to true above,
    // so the original async exchange (started in Effect 1) can still update the UI.
    if (exchangedCodeRef.current === code) {
      return () => {
        isMountedRef.current = false;
      };
    }
    exchangedCodeRef.current = code;

    // 4. Perform PKCE authorization code exchange
    async function exchangeCode() {
      try {
        await exchangeCodeForSession(code as string);

        if (!isMountedRef.current) return;

        // Note: Supabase exchangeCodeForSession dispatches a SIGNED_IN event,
        // which the global AuthContext listener automatically receives to hydrate session and profile.
        setStatus('success');
      } catch (err: unknown) {
        if (!isMountedRef.current) return;

        setStatus('error');
        const message =
          err instanceof Error
            ? err.message
            : 'This confirmation link has expired or has already been used. Please request a new confirmation email or sign in.';
        setErrorMessage(message);
      }
    }

    exchangeCode();

    return () => {
      isMountedRef.current = false;
    };
  }, [params.code, params.error, params.error_description]);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.container}>
        {/* Top Branding Mark */}
        <View style={styles.brandRow}>
          <View style={styles.brandIconSurface}>
            <Recycle size={20} color={colors.lime} strokeWidth={2.4} />
          </View>
          <Text style={styles.brandTitle}>CleanLoop</Text>
        </View>

        {/* Central Status Card */}
        <View style={styles.cardWrapper}>
          <Card variant="elevated" style={styles.statusCard}>
            {status === 'loading' && (
              <View style={styles.stateContent}>
                <View style={styles.indicatorContainer}>
                  <ActivityIndicator size="large" color={colors.pineGreen} />
                </View>

                <View style={styles.pillBadge}>
                  <Sparkles size={12} color={colors.pineGreen} />
                  <Text style={styles.pillBadgeText}>Security Verification</Text>
                </View>

                <Text style={[styles.headline, isCompact && styles.headlineCompact]}>
                  Verifying your account...
                </Text>

                <Text style={styles.description}>
                  Exchanging secure confirmation tokens with Supabase. Please wait a moment.
                </Text>
              </View>
            )}

            {status === 'success' && (
              <View style={styles.stateContent}>
                <View style={[styles.iconSurface, styles.iconSurfaceSuccess]}>
                  <CheckCircle2 size={36} color={colors.pineGreen} strokeWidth={2.2} />
                </View>

                <View style={styles.pillBadge}>
                  <ShieldCheck size={12} color={colors.pineGreen} strokeWidth={2.2} />
                  <Text style={styles.pillBadgeText}>Email Confirmed</Text>
                </View>

                <Text style={[styles.headline, isCompact && styles.headlineCompact]}>
                  Welcome to CleanLoop!
                </Text>

                <Text style={styles.description}>
                  Your email has been verified successfully. Your domestic waste management account is now active.
                </Text>

                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  iconPosition="right"
                  icon={<ArrowRight size={20} color={colors.textOnPrimary} strokeWidth={2.2} />}
                  onPress={() => router.replace('/')}
                  style={styles.actionButton}
                >
                  Continue to CleanLoop
                </Button>
              </View>
            )}

            {status === 'error' && (
              <View style={styles.stateContent}>
                <View style={[styles.iconSurface, styles.iconSurfaceError]}>
                  <AlertCircle size={36} color="#BA1A1A" strokeWidth={2.2} />
                </View>

                <View style={[styles.pillBadge, styles.pillBadgeError]}>
                  <AlertCircle size={12} color="#BA1A1A" strokeWidth={2.2} />
                  <Text style={[styles.pillBadgeText, styles.pillBadgeTextError]}>
                    Verification Failed
                  </Text>
                </View>

                <Text style={[styles.headline, isCompact && styles.headlineCompact]}>
                  Link Expired or Invalid
                </Text>

                <Text style={styles.errorDescription}>
                  {errorMessage ||
                    'This confirmation link has expired or has already been used. Please try signing in or registering again.'}
                </Text>

                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  onPress={() => router.replace('/login')}
                  style={styles.actionButton}
                >
                  Go to Sign In
                </Button>

                <Button
                  variant="outline"
                  size="md"
                  fullWidth
                  onPress={() => router.replace('/')}
                  style={styles.secondaryButton}
                >
                  Back to Home
                </Button>
              </View>
            )}
          </Card>
        </View>

        {/* Bottom Security Assurance */}
        <View style={styles.footerNote}>
          <ShieldCheck size={14} color={colors.moss} strokeWidth={2.2} />
          <Text style={styles.footerNoteText}>
            End-to-end encrypted domestic account management
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingTop: spacing.md,
  },
  brandIconSurface: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    backgroundColor: colors.deepForest,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  brandTitle: {
    ...typography.size.lg,
    fontWeight: typography.weight.bold,
    color: colors.deepForest,
    letterSpacing: -0.3,
  },
  cardWrapper: {
    paddingVertical: spacing.lg,
  },
  statusCard: {
    backgroundColor: colors.surface,
    borderRadius: radii['2xl'],
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    ...shadows.lg,
  },
  stateContent: {
    alignItems: 'center',
  },
  indicatorContainer: {
    width: 64,
    height: 64,
    borderRadius: radii.full,
    backgroundColor: 'rgba(36, 87, 70, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  iconSurface: {
    width: 68,
    height: 68,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  iconSurfaceSuccess: {
    backgroundColor: 'rgba(36, 87, 70, 0.1)',
  },
  iconSurfaceError: {
    backgroundColor: '#FFEDEA',
  },
  pillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(36, 87, 70, 0.08)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 1,
    borderRadius: radii.full,
    gap: spacing.xs + 2,
    marginBottom: spacing.md,
  },
  pillBadgeError: {
    backgroundColor: '#FFEDEA',
  },
  pillBadgeText: {
    ...typography.size.xs,
    color: colors.pineGreen,
    fontWeight: typography.weight.semibold,
    letterSpacing: 0.2,
  },
  pillBadgeTextError: {
    color: '#BA1A1A',
  },
  headline: {
    ...typography.size.xl,
    fontWeight: typography.weight.bold,
    color: colors.deepForest,
    textAlign: 'center',
    letterSpacing: -0.4,
    marginBottom: spacing.sm,
  },
  headlineCompact: {
    ...typography.size.lg,
  },
  description: {
    ...typography.size.sm,
    color: colors.charcoal,
    textAlign: 'center',
    lineHeight: 21,
    opacity: 0.85,
    marginBottom: spacing.xl,
  },
  errorDescription: {
    ...typography.size.sm,
    color: '#BA1A1A',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.xl,
    opacity: 0.9,
  },
  actionButton: {
    height: 52,
    marginBottom: spacing.sm,
  },
  secondaryButton: {
    height: 48,
  },
  footerNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs + 2,
    paddingBottom: spacing.sm,
  },
  footerNoteText: {
    fontSize: 11,
    lineHeight: 14,
    color: colors.moss,
    fontWeight: typography.weight.medium,
  },
});
