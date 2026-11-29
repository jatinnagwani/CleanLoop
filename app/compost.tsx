
import { useRouter } from 'expo-router';
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    Leaf,
    Recycle,
    Sprout,
} from 'lucide-react-native';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card } from '@/components/ui/Card';
import { colors, radii, spacing, typography } from '@/constants/theme';

const DROP_OFF_ITEMS = [
    {
        title: 'Paper & Cardboard',
        description: 'Keep paper clean and dry. Flatten cardboard before recycling.',
    },
    {
        title: 'Plastic, Metal & Glass',
        description: 'Rinse containers, separate materials and follow local recycling rules.',
    },
    {
        title: 'E-waste & Batteries',
        description: 'Keep these separate. Take them only to authorized collection points.',
    },
];

const COMPOST_STEPS = [
    'Collect fruit peels, vegetable scraps and garden waste.',
    'Add dry leaves, shredded paper or other suitable brown material.',
    'Layer green and brown materials in a compost container.',
    'Keep the mixture slightly moist and turn it regularly for airflow.',
];

export default function CompostScreen() {
    const router = useRouter();

    return (
        <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.back()}
                    activeOpacity={0.7}
                >
                    <ArrowLeft size={20} color={colors.deepForest} />
                    <Text style={styles.backText}>Back to Home</Text>
                </TouchableOpacity>

                <View style={styles.heading}>
                    <View style={styles.headingIcon}>
                        <Recycle size={25} color={colors.lime} />
                    </View>
                    <Text style={styles.overline}>RECYCLE. REUSE. REGENERATE.</Text>
                    <Text style={styles.title}>Drop-off & Composting</Text>
                    <Text style={styles.subtitle}>
                        Give recyclable materials a second life and turn suitable
                        kitchen waste into useful compost.
                    </Text>
                </View>

                <View style={styles.infoBanner}>
                    <AlertCircle size={19} color={colors.pineGreen} />
                    <Text style={styles.infoText}>
                        Recycling rules and drop-off facilities vary by location.
                        Check with your local municipal authority before visiting a centre.
                    </Text>
                </View>

                <View style={styles.sectionHeading}>
                    <Recycle size={21} color={colors.pineGreen} />
                    <Text style={styles.sectionTitle}>Before You Drop Off</Text>
                </View>

                {DROP_OFF_ITEMS.map((item, index) => (
                    <Card key={index} variant="elevated" style={styles.card}>
                        <View style={styles.cardHeader}>
                            <View style={styles.numberIcon}>
                                <Text style={styles.number}>{index + 1}</Text>
                            </View>
                            <Text style={styles.cardTitle}>{item.title}</Text>
                        </View>
                        <Text style={styles.cardDescription}>{item.description}</Text>
                    </Card>
                ))}

                <View style={styles.sectionHeading}>
                    <Sprout size={21} color={colors.pineGreen} />
                    <Text style={styles.sectionTitle}>Simple Home Composting</Text>
                </View>

                <Card variant="elevated" style={styles.compostCard}>
                    <View style={styles.compostIntro}>
                        <View style={styles.compostIcon}>
                            <Leaf size={24} color={colors.lime} />
                        </View>
                        <View style={styles.compostIntroText}>
                            <Text style={styles.cardTitle}>Start Small, Grow Green</Text>
                            <Text style={styles.cardDescription}>
                                Follow these basic steps to get started.
                            </Text>
                        </View>
                    </View>

                    {COMPOST_STEPS.map((step, index) => (
                        <View key={index} style={styles.stepRow}>
                            <CheckCircle2 size={19} color={colors.moss} />
                            <Text style={styles.stepText}>{step}</Text>
                        </View>
                    ))}

                    <View style={styles.tipBox}>
                        <Text style={styles.tipTitle}>Composting Tip</Text>
                        <Text style={styles.tipText}>
                            Avoid adding meat, dairy, oils and cooked food scraps to a
                            basic home compost bin. Keep the compost moist, not soggy.
                        </Text>
                    </View>
                </Card>

                <View style={styles.footer}>
                    <Text style={styles.footerTitle}>Waste less. Give more back.</Text>
                    <Text style={styles.footerText}>
                        Small everyday actions can help create a cleaner and greener
                        community.
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: {
        flex: 1,
        backgroundColor: colors.background,
    },
    content: {
        padding: spacing.lg,
        paddingBottom: spacing['3xl'],
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        marginBottom: spacing.xl,
    },
    backText: {
        fontSize: 13,
        fontWeight: typography.weight.semibold,
        color: colors.deepForest,
    },
    heading: {
        marginBottom: spacing.xl,
    },
    headingIcon: {
        width: 48,
        height: 48,
        borderRadius: radii.lg,
        backgroundColor: colors.deepForest,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.md,
    },
    overline: {
        fontSize: 10,
        fontWeight: typography.weight.bold,
        color: colors.moss,
        letterSpacing: 1.2,
        marginBottom: spacing.xs,
    },
    title: {
        fontSize: 26,
        fontWeight: typography.weight.bold,
        color: colors.deepForest,
        marginBottom: spacing.sm,
    },
    subtitle: {
        fontSize: 14,
        lineHeight: 21,
        color: colors.charcoal,
    },
    infoBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        backgroundColor: colors.surfaceMuted,
        borderRadius: radii.lg,
        padding: spacing.md,
        marginBottom: spacing.xl,
    },
    infoText: {
        flex: 1,
        fontSize: 12,
        lineHeight: 18,
        color: colors.charcoal,
    },
    sectionHeading: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        marginBottom: spacing.md,
        marginTop: spacing.sm,
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: typography.weight.bold,
        color: colors.deepForest,
    },
    card: {
        backgroundColor: colors.surface,
        borderRadius: radii.xl,
        padding: spacing.lg,
        marginBottom: spacing.md,
        borderWidth: 1,
        borderColor: colors.borderSubtle,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        marginBottom: spacing.sm,
    },
    numberIcon: {
        width: 34,
        height: 34,
        borderRadius: radii.md,
        backgroundColor: colors.surfaceMuted,
        alignItems: 'center',
        justifyContent: 'center',
    },
    number: {
        fontSize: 14,
        fontWeight: typography.weight.bold,
        color: colors.pineGreen,
    },
    cardTitle: {
        flex: 1,
        fontSize: 15,
        fontWeight: typography.weight.bold,
        color: colors.deepForest,
    },
    cardDescription: {
        fontSize: 12,
        lineHeight: 19,
        color: colors.charcoal,
    },
    compostCard: {
        backgroundColor: colors.surface,
        borderRadius: radii.xl,
        padding: spacing.lg,
        marginBottom: spacing.md,
        borderWidth: 1,
        borderColor: colors.borderSubtle,
    },
    compostIntro: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        marginBottom: spacing.lg,
    },
    compostIcon: {
        width: 46,
        height: 46,
        borderRadius: radii.md,
        backgroundColor: colors.deepForest,
        alignItems: 'center',
        justifyContent: 'center',
    },
    compostIntroText: {
        flex: 1,
        gap: 4,
    },
    stepRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: spacing.sm,
        marginBottom: spacing.md,
    },
    stepText: {
        flex: 1,
        fontSize: 12,
        lineHeight: 19,
        color: colors.charcoal,
    },
    tipBox: {
        backgroundColor: colors.surfaceMuted,
        borderRadius: radii.md,
        padding: spacing.md,
        marginTop: spacing.sm,
    },
    tipTitle: {
        fontSize: 13,
        fontWeight: typography.weight.bold,
        color: colors.pineGreen,
        marginBottom: spacing.xs,
    },
    tipText: {
        fontSize: 12,
        lineHeight: 18,
        color: colors.charcoal,
    },
    footer: {
        backgroundColor: colors.deepForest,
        borderRadius: radii.xl,
        padding: spacing.xl,
        marginTop: spacing.md,
    },
    footerTitle: {
        fontSize: 17,
        fontWeight: typography.weight.bold,
        color: colors.lime,
        marginBottom: spacing.sm,
    },
    footerText: {
        fontSize: 13,
        lineHeight: 20,
        color: colors.sage,
    },
});
