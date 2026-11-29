import { useRouter } from 'expo-router';
import {
  ArrowUpRight,
  CalendarCheck,
  CheckCircle2,
  Leaf,
  MapPin,
  Recycle,
  Sparkles,
  Trash2,
} from 'lucide-react-native';
import { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { colors, radii, shadows, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/hooks';

const ECO_TIPS = [
  'Rinse and dry recyclable containers before putting them in the recycling bin.',
  'Keep batteries and electronic waste separate from regular household waste.',
  'Use reusable cloth bags instead of single-use plastic bags.',
  'Keep wet waste in a separate covered bin to reduce odour and pests.',
  'Compost suitable fruit and vegetable peels instead of throwing them away.',
];

const HIGHLIGHTS = [
  {
    icon: Trash2,
    tag: 'Categorization',
    title: 'Waste Segregation Guide',
    desc: 'Clear rules and practical guides to separate wet, dry, recyclable, and domestic hazardous waste correctly.',
    accent: colors.lime,
  },


  {
    icon: CalendarCheck,
    tag: 'Routines',
    title: 'Collection Schedules',
    desc: 'Stay organized with household pickup reminders, collection days, and local municipal timings.',
    accent: colors.sage,
  },
  {
    icon: MapPin,
    tag: 'Local Facilities',
    title: 'Drop-off & Composting',
    desc: 'Find verified local recycling drop-offs, scrap collectors, and guidance for managing kitchen compost at home.',
    accent: colors.warmSand,
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const { width } = useWindowDimensions();
  const [tipIndex, setTipIndex] = useState(0);

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.email ||
    'User';

  const userInitial = displayName.trim().charAt(0).toUpperCase();
  const isCompact = width < 360;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Navigation Bar - Responsive & robust on small screens */}
        <View style={[styles.navBar, isCompact && styles.navBarCompact]}>
          <View style={styles.brandContainer}>
            <View style={styles.brandIconSurface}>
              <Recycle size={18} color={colors.lime} strokeWidth={2.4} />
            </View>
            <View style={styles.brandTextGroup}>
              <Text style={styles.brandTitle} numberOfLines={1}>CleanLoop</Text>
              <Text style={styles.brandSubtitle} numberOfLines={1}>
                {isCompact ? 'DOMESTIC WASTE' : 'DOMESTIC WASTE GUIDE'}
              </Text>
            </View>
          </View>

          {user ? (
            <TouchableOpacity
              style={styles.accountBadge}
              activeOpacity={0.7}
              onPress={() => router.push('/profile')}
              accessibilityRole="button"
              accessibilityLabel="Open profile"
            >
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarInitial}>{userInitial}</Text>
              </View>
              <Text style={styles.accountText}>Signed In</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.statusPill}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText} numberOfLines={1}>Active Cycle</Text>
            </View>
          )}
        </View>

        {/* Hero Arch Showcase Card */}
        <View style={styles.heroOuter}>
          <View style={[styles.heroCard, isCompact && styles.heroCardCompact]}>
            {/* Ambient Background Graphic Accent */}
            <View style={styles.heroBackdropAccent} />

            <View style={styles.heroBadgeRow}>
              <View style={styles.pillBadge}>
                <Sparkles size={12} color={colors.lime} />
                <Text style={styles.pillBadgeText}>Mindful Domestic Living</Text>
              </View>
            </View>

            <Text style={[styles.heroHeadline, isCompact && styles.heroHeadlineCompact]}>
              Waste less.{'\n'}
              <Text style={styles.heroHeadlineHighlight}>Sort better.</Text>
            </Text>

            <Text style={styles.heroDescription}>
              CleanLoop helps households build practical waste management habits through
              clear segregation steps, collection schedules, and local disposal guidance.
            </Text>

            {/* Practical Household Guidance Snippet */}
            <View style={styles.impactSnippet}>
              <View style={styles.impactIconBubble}>
                <Leaf size={16} color={colors.lime} strokeWidth={2.4} />
              </View>
              <View style={styles.impactTextGroup}>
                <Text style={styles.impactTitle}>Responsible Segregation</Text>
                <Text style={styles.impactSubtitle} numberOfLines={2}>
                  Separate organic, recyclable & domestic hazardous waste
                </Text>
              </View>
              <CheckCircle2 size={16} color={colors.sage} />
            </View>
          </View>
        </View>

        {/* Daily Eco Tip */}
        <View style={styles.ecoTipWrapper}>
          <Card variant="elevated" style={styles.ecoTipCard}>
            <View style={styles.ecoTipHeader}>
              <View style={styles.ecoTipIcon}>
                <Sparkles size={18} color={colors.lime} />
              </View>

              <Text style={styles.ecoTipLabel}>DAILY ECO TIP</Text>

              <Text style={styles.ecoTipCount}>
                {tipIndex + 1}/{ECO_TIPS.length}
              </Text>
            </View>

            <Text style={styles.ecoTipText}>
              {ECO_TIPS[tipIndex]}
            </Text>

            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.nextTipButton}
              onPress={() =>
                setTipIndex((current) => (current + 1) % ECO_TIPS.length)
              }
            >
              <Text style={styles.nextTipText}>Next tip</Text>
              <ArrowUpRight size={16} color={colors.lime} />
            </TouchableOpacity>
          </Card>
        </View>



        {/* Section Headline */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionOverline}>CORE CAPABILITIES</Text>
          <Text style={styles.sectionHeading}>Built for everyday home management</Text>
        </View>

        {/* Feature Cards with refined surfaces and micro-details */}
        <View style={styles.featuresContainer}>
          {HIGHLIGHTS.map((item, index) => {
            const Icon = item.icon;
            return (
              <TouchableOpacity
                key={index}
                activeOpacity={0.85}
                onPress={() => {
                  if (item.title === 'Waste Segregation Guide') {
                    router.push('/guide');
                  } else if (item.title === 'Collection Schedules') {
                    router.push('/schedule');
                  } else if (item.title === 'Drop-off & Composting') {
                    router.push('/compost');
                  }
                }}
              >
                <Card variant="elevated" style={styles.featureCard}>
                  <View style={styles.cardHeader}>
                    <View style={[styles.iconWrapper, { backgroundColor: item.accent + '22' }]}>
                      <Icon size={20} color={colors.pineGreen} strokeWidth={2.2} />
                    </View>
                    <View style={styles.cardTagPill}>
                      <Text style={styles.cardTagText}>{item.tag}</Text>
                    </View>
                  </View>

                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardDesc}>{item.desc}</Text>
                </Card>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Action Panel / Bottom Call to Action */}
        {!user && (
          <View style={styles.ctaWrapper}>
            <View style={styles.ctaContainer}>
              <View style={styles.ctaTextContainer}>
                <Text style={styles.ctaPromptTitle}>Ready to begin your loop?</Text>
                <Text style={styles.ctaPromptSub}>
                  Start organizing your home waste today.
                </Text>
              </View>

              <Button
                variant="primary"
                size="lg"
                fullWidth
                iconPosition="right"
                icon={
                  <ArrowUpRight
                    size={20}
                    color={colors.textOnPrimary}
                    strokeWidth={2.2}
                  />
                }
                style={styles.primaryActionButton}
                onPress={() => router.push('/register')}
              >
                Get Started
              </Button>

              <View style={styles.loginActionRow}>
                <Text style={styles.loginPromptText}>
                  Already have an account?{' '}
                </Text>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => router.push('/login')}
                  accessibilityRole="button"
                  accessibilityLabel="Log in to your account"
                >
                  <Text style={styles.loginActionLink}>Log In</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing['3xl'],
  },

  /* Top Navigation */
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs + 2,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  navBarCompact: {
    paddingHorizontal: spacing.md,
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
    marginRight: spacing.xs,
  },
  brandIconSurface: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.deepForest,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
    flexShrink: 0,
    ...shadows.sm,
  },
  brandTextGroup: {
    flex: 1,
    minWidth: 0,
  },
  brandTitle: {
    ...typography.size.md,
    fontWeight: typography.weight.bold,
    color: colors.deepForest,
    letterSpacing: -0.3,
  },
  brandSubtitle: {
    fontSize: 10,
    lineHeight: 13,
    fontWeight: typography.weight.semibold,
    color: colors.moss,
    letterSpacing: 0.6,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 1,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    flexShrink: 0,
    ...shadows.sm,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: radii.full,
    backgroundColor: colors.lime,
    marginRight: spacing.xs + 2,
  },
  statusText: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: typography.weight.semibold,
    color: colors.deepForest,
  },
  accountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    gap: spacing.xs,
    flexShrink: 0,
    ...shadows.sm,
  },
  avatarCircle: {
    width: 30,
    height: 30,
    borderRadius: radii.full,
    backgroundColor: colors.deepForest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    color: colors.lime,
    fontSize: 14,
    fontWeight: typography.weight.bold,
  },
  accountText: {
    fontSize: 11,
    fontWeight: typography.weight.semibold,
    color: colors.deepForest,
  },

  /* Hero Section */
  heroOuter: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xs,
    marginBottom: spacing.xl,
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
    top: -50,
    right: -50,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: colors.pineGreen,
    opacity: 0.45,
  },
  heroBadgeRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  pillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(197, 216, 109, 0.25)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radii.full,
    gap: spacing.xs + 2,
  },
  pillBadgeText: {
    ...typography.size.xs,
    color: colors.lime,
    fontWeight: typography.weight.medium,
    letterSpacing: 0.2,
  },
  heroHeadline: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: typography.weight.bold,
    color: '#FFFFFF',
    letterSpacing: -0.8,
    marginBottom: spacing.md,
  },
  heroHeadlineCompact: {
    fontSize: 28,
    lineHeight: 34,
  },
  heroHeadlineHighlight: {
    color: colors.lime,
  },
  heroDescription: {
    ...typography.size.sm,
    color: colors.sage,
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  impactSnippet: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: radii.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  impactIconBubble: {
    width: 30,
    height: 30,
    borderRadius: radii.full,
    backgroundColor: colors.pineGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm + 2,
    flexShrink: 0,
  },
  impactTextGroup: {
    flex: 1,
    marginRight: spacing.xs,
  },
  impactTitle: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: typography.weight.bold,
    color: '#FFFFFF',
  },
  impactSubtitle: {
    fontSize: 11,
    lineHeight: 15,
    color: colors.sage,
  },

  /* Section Header */
  sectionHeader: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionOverline: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: typography.weight.bold,
    color: colors.moss,
    letterSpacing: 1.2,
    marginBottom: spacing.xs,
  },
  sectionHeading: {
    ...typography.size.lg,
    fontWeight: typography.weight.bold,
    color: colors.deepForest,
    letterSpacing: -0.3,
  },

  /* Features List */
  featuresContainer: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  featureCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    ...shadows.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTagPill: {
    backgroundColor: colors.backgroundSubtle,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  cardTagText: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: typography.weight.semibold,
    color: colors.moss,
  },
  cardTitle: {
    ...typography.size.md,
    fontWeight: typography.weight.bold,
    color: colors.deepForest,
    marginBottom: spacing.xs,
    letterSpacing: -0.2,
  },
  cardDesc: {
    ...typography.size.sm,
    color: colors.charcoal,
    lineHeight: 20,
    opacity: 0.82,
  },

  /* CTA Bottom */
  ctaWrapper: {
    paddingHorizontal: spacing.lg,
  },
  ctaContainer: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii['2xl'],
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    ...shadows.md,
  },
  ctaTextContainer: {
    marginBottom: spacing.lg,
    alignItems: 'center',
  },
  ctaPromptTitle: {
    ...typography.size.md,
    fontWeight: typography.weight.bold,
    color: colors.deepForest,
    marginBottom: 4,
  },
  ctaPromptSub: {
    ...typography.size.sm,
    color: colors.moss,
    textAlign: 'center',
  },
  primaryActionButton: {
    height: 52,
  },
  loginActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.xs,
  },
  loginPromptText: {
    ...typography.size.sm,
    color: colors.charcoal,
    opacity: 0.8,
  },
  loginActionLink: {
    ...typography.size.sm,
    fontWeight: typography.weight.bold,
    color: colors.pineGreen,
    textDecorationLine: 'underline',
  },
  /* Daily Eco Tip */
  ecoTipWrapper: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xl,
  },
  ecoTipCard: {
    backgroundColor: colors.deepForest,
    borderRadius: radii.xl,
    padding: spacing.lg,
  },
  ecoTipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  ecoTipIcon: {
    width: 34,
    height: 34,
    borderRadius: radii.md,
    backgroundColor: colors.pineGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ecoTipLabel: {
    flex: 1,
    fontSize: 11,
    fontWeight: typography.weight.bold,
    color: colors.lime,
    letterSpacing: 1,
  },
  ecoTipCount: {
    fontSize: 12,
    color: colors.sage,
  },
  ecoTipText: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: typography.weight.medium,
    color: '#FFFFFF',
    marginBottom: spacing.md,
  },
  nextTipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
  },
  nextTipText: {
    fontSize: 13,
    fontWeight: typography.weight.bold,
    color: colors.lime,
  },
});
