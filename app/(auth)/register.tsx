import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lock,
  Mail,
  Recycle,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react-native';

import { colors, radii, spacing, typography, shadows } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/hooks';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FormErrors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export default function RegisterScreen() {
  const router = useRouter();
  const { signUp, isLoading: authLoading } = useAuth();
  const { width } = useWindowDimensions();
  const isCompact = width < 360;

  // Form states
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Validation and status states
  const [errors, setErrors] = useState<FormErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    const trimmedName = fullName.trim();
    if (!trimmedName) {
      newErrors.fullName = 'Full name is required.';
    } else if (trimmedName.length < 2) {
      newErrors.fullName = 'Please enter at least 2 characters.';
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      newErrors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      newErrors.password = 'Password is required.';
    } else if (password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters.';
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Confirmation password is required.';
    } else if (confirmPassword !== password) {
      newErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFullNameChange = (val: string) => {
    setFullName(val);
    if (apiError) setApiError(null);
    if (infoNotice) setInfoNotice(null);
    if (hasAttemptedSubmit) {
      const trimmed = val.trim();
      if (!trimmed) {
        setErrors((prev) => ({ ...prev, fullName: 'Full name is required.' }));
      } else if (trimmed.length < 2) {
        setErrors((prev) => ({ ...prev, fullName: 'Please enter at least 2 characters.' }));
      } else {
        setErrors((prev) => ({ ...prev, fullName: undefined }));
      }
    }
  };

  const handleEmailChange = (val: string) => {
    setEmail(val);
    if (apiError) setApiError(null);
    if (infoNotice) setInfoNotice(null);
    if (hasAttemptedSubmit) {
      const trimmed = val.trim();
      if (!trimmed) {
        setErrors((prev) => ({ ...prev, email: 'Email address is required.' }));
      } else if (!EMAIL_REGEX.test(trimmed)) {
        setErrors((prev) => ({ ...prev, email: 'Please enter a valid email address.' }));
      } else {
        setErrors((prev) => ({ ...prev, email: undefined }));
      }
    }
  };

  const handlePasswordChange = (val: string) => {
    setPassword(val);
    if (apiError) setApiError(null);
    if (infoNotice) setInfoNotice(null);
    if (hasAttemptedSubmit) {
      if (!val) {
        setErrors((prev) => ({ ...prev, password: 'Password is required.' }));
      } else if (val.length < 8) {
        setErrors((prev) => ({ ...prev, password: 'Password must be at least 8 characters.' }));
      } else {
        setErrors((prev) => ({ ...prev, password: undefined }));
      }

      if (confirmPassword && val !== confirmPassword) {
        setErrors((prev) => ({ ...prev, confirmPassword: 'Passwords do not match.' }));
      } else if (confirmPassword && val === confirmPassword) {
        setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
      }
    }
  };

  const handleConfirmPasswordChange = (val: string) => {
    setConfirmPassword(val);
    if (apiError) setApiError(null);
    if (infoNotice) setInfoNotice(null);
    if (hasAttemptedSubmit) {
      if (!val) {
        setErrors((prev) => ({ ...prev, confirmPassword: 'Confirmation password is required.' }));
      } else if (val !== password) {
        setErrors((prev) => ({ ...prev, confirmPassword: 'Passwords do not match.' }));
      } else {
        setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
      }
    }
  };

  const handleRegister = async () => {
    setHasAttemptedSubmit(true);
    setApiError(null);
    setInfoNotice(null);

    const isValid = validate();
    if (!isValid) {
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await signUp({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
      });

      // Handle unconfirmed email state: notify user without implying active session
      if (!result.session) {
        setInfoNotice(
          'Account created! A confirmation link has been sent to your email. Please verify your address before signing in.'
        );
      }
      // If result.session exists, onAuthStateChange('SIGNED_IN') handles session hydration
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to create account. Please verify your details and try again.';
      setApiError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/login');
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Top Bar with Navigation */}
          <View style={styles.topBar}>
            <TouchableOpacity
              onPress={handleGoBack}
              style={styles.backButton}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <ArrowLeft size={20} color={colors.deepForest} strokeWidth={2.4} />
            </TouchableOpacity>

            <View style={styles.brandRow}>
              <View style={styles.brandIconSurface}>
                <Recycle size={18} color={colors.lime} strokeWidth={2.4} />
              </View>
              <Text style={styles.brandText}>CleanLoop</Text>
            </View>

            <View style={styles.topBarSpacer} />
          </View>

          {/* Hero Surface Header */}
          <View style={styles.heroOuter}>
            <View style={[styles.heroCard, isCompact && styles.heroCardCompact]}>
              <View style={styles.heroBackdropAccent} />

              <View style={styles.pillBadge}>
                <Sparkles size={12} color={colors.lime} />
                <Text style={styles.pillBadgeText}>New Member Registration</Text>
              </View>

              <Text style={[styles.heroHeadline, isCompact && styles.heroHeadlineCompact]}>
                Start your{'\n'}
                <Text style={styles.heroHeadlineHighlight}>clean loop.</Text>
              </Text>

              <Text style={styles.heroDescription}>
                Set up your household profile to organize daily waste separation and local collection days.
              </Text>
            </View>
          </View>

          {/* Registration Form Card */}
          <View style={styles.formOuter}>
            <Card variant="elevated" style={styles.formCard}>
              {apiError ? (
                <View style={styles.apiErrorBanner}>
                  <AlertCircle size={16} color="#BA1A1A" strokeWidth={2.2} />
                  <Text style={styles.apiErrorText}>{apiError}</Text>
                </View>
              ) : null}

              {infoNotice ? (
                <View style={styles.infoBanner}>
                  <CheckCircle2 size={16} color={colors.pineGreen} strokeWidth={2.2} />
                  <Text style={styles.infoText}>{infoNotice}</Text>
                </View>
              ) : null}

              <Input
                label="Full Name"
                placeholder="e.g. Maya Sharma"
                value={fullName}
                onChangeText={handleFullNameChange}
                autoCapitalize="words"
                leftIcon={<User size={20} color={colors.moss} strokeWidth={2.2} />}
                error={errors.fullName}
              />

              <Input
                label="Email Address"
                placeholder="name@example.com"
                value={email}
                onChangeText={handleEmailChange}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                leftIcon={<Mail size={20} color={colors.moss} strokeWidth={2.2} />}
                error={errors.email}
              />

              <Input
                label="Password"
                placeholder="Minimum 8 characters"
                value={password}
                onChangeText={handlePasswordChange}
                isPassword
                leftIcon={<Lock size={20} color={colors.moss} strokeWidth={2.2} />}
                error={errors.password}
              />

              <Input
                label="Confirm Password"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChangeText={handleConfirmPasswordChange}
                isPassword
                leftIcon={<Lock size={20} color={colors.moss} strokeWidth={2.2} />}
                error={errors.confirmPassword}
              />

              <Button
                variant="primary"
                size="lg"
                fullWidth
                iconPosition="right"
                icon={<ArrowRight size={20} color={colors.textOnPrimary} strokeWidth={2.2} />}
                onPress={handleRegister}
                loading={isSubmitting || authLoading}
                style={styles.submitButton}
              >
                Create Account
              </Button>
            </Card>
          </View>

          {/* Bottom Switcher Link */}
          <View style={styles.footerLinkRow}>
            <Text style={styles.footerQuestion}>Already registered? </Text>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.push('/login')}
            >
              <Text style={styles.footerAction}>Sign In</Text>
            </TouchableOpacity>
          </View>

          {/* Security Note */}
          <View style={styles.securityNote}>
            <ShieldCheck size={14} color={colors.moss} strokeWidth={2.2} />
            <Text style={styles.securityNoteText}>
              Protected by Supabase Authentication & Row Level Security
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing['3xl'],
  },

  /* Top Bar */
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs + 2,
    paddingBottom: spacing.sm,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandIconSurface: {
    width: 30,
    height: 30,
    borderRadius: radii.sm,
    backgroundColor: colors.deepForest,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs + 2,
  },
  brandText: {
    ...typography.size.md,
    fontWeight: typography.weight.bold,
    color: colors.deepForest,
    letterSpacing: -0.3,
  },
  topBarSpacer: {
    width: 40,
  },

  /* Hero Section */
  heroOuter: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  heroCard: {
    backgroundColor: colors.deepForest,
    borderRadius: radii['2xl'],
    padding: spacing.xl,
    overflow: 'hidden',
    position: 'relative',
    ...shadows.lg,
  },
  heroCardCompact: {
    padding: spacing.lg,
    borderRadius: radii.xl,
  },
  heroBackdropAccent: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: colors.pineGreen,
    opacity: 0.45,
  },
  pillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(197, 216, 109, 0.25)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radii.full,
    gap: spacing.xs + 2,
    marginBottom: spacing.md,
  },
  pillBadgeText: {
    ...typography.size.xs,
    color: colors.lime,
    fontWeight: typography.weight.medium,
    letterSpacing: 0.2,
  },
  heroHeadline: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: typography.weight.bold,
    color: '#FFFFFF',
    letterSpacing: -0.6,
    marginBottom: spacing.sm,
  },
  heroHeadlineCompact: {
    fontSize: 24,
    lineHeight: 30,
  },
  heroHeadlineHighlight: {
    color: colors.lime,
  },
  heroDescription: {
    ...typography.size.sm,
    color: colors.sage,
    lineHeight: 20,
  },

  /* Form Section */
  formOuter: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xl,
  },
  formCard: {
    backgroundColor: colors.surface,
    borderRadius: radii['2xl'],
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    ...shadows.md,
  },
  apiErrorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEDEA',
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#FFDAD6',
    gap: spacing.xs + 2,
  },
  apiErrorText: {
    ...typography.size.sm,
    color: '#BA1A1A',
    flex: 1,
    lineHeight: 18,
    fontWeight: typography.weight.medium,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#C8E6C9',
    gap: spacing.xs + 2,
  },
  infoText: {
    ...typography.size.sm,
    color: colors.pineGreen,
    flex: 1,
    lineHeight: 18,
    fontWeight: typography.weight.medium,
  },
  submitButton: {
    marginTop: spacing.sm,
    height: 52,
  },

  /* Footer Navigation */
  footerLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  footerQuestion: {
    ...typography.size.sm,
    color: colors.charcoal,
    opacity: 0.85,
  },
  footerAction: {
    ...typography.size.sm,
    fontWeight: typography.weight.bold,
    color: colors.pineGreen,
    textDecorationLine: 'underline',
  },

  /* Security Note */
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs + 2,
    paddingHorizontal: spacing.lg,
  },
  securityNoteText: {
    fontSize: 11,
    lineHeight: 14,
    color: colors.moss,
    fontWeight: typography.weight.medium,
  },
});
