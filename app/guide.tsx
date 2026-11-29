
import { useRouter } from 'expo-router';
import {
    AlertTriangle,
    ArrowLeft,
    Battery,
    CheckCircle2,
    Leaf,
    Recycle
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
import { colors, radii, shadows, spacing, typography } from '@/constants/theme';

const CATEGORIES = [
    {
        title: 'Wet Waste',
        subtitle: 'Biodegradable household waste',
        icon: Leaf,
        color: colors.sage,
        examples: ['Fruit and vegetable peels', 'Leftover food', 'Tea leaves and coffee grounds', 'Garden leaves and flowers'],
        tip: 'Keep wet waste in a separate covered bin. Compost suitable organic waste where possible.',
    },
    {
        title: 'Dry Waste',
        subtitle: 'Recyclable and non-biodegradable waste',
        icon: Recycle,
        color: colors.lime,
        examples: ['Paper and cardboard', 'Plastic bottles and containers', 'Glass bottles and jars', 'Metal cans'],
        tip: 'Keep recyclables clean and dry. Separate materials before handing them to an authorised collector.',
    },
    {
        title: 'E-Waste',
        subtitle: 'Discarded electronic items',
        icon: Battery,
        color: colors.warmSand,
        examples: ['Old mobile phones', 'Chargers and cables', 'Computers and keyboards', 'Batteries and electronic accessories'],
        tip: 'Never mix e-waste with household garbage. Use an authorised e-waste collection or recycling centre.',
    },
    {
        title: 'Domestic Hazardous Waste',
        subtitle: 'Waste requiring special handling',
        icon: AlertTriangle,
        color: '#E8B7A5',
        examples: ['Paint and chemical containers', 'Expired household cleaning products', 'Used bulbs and tube lights', 'Sanitary and biomedical household waste'],
        tip: 'Keep hazardous waste separate, safely contained, and follow your local municipal disposal instructions.',
    },
];

export default function GuideScreen() {
    const router = useRouter();

    return (
        <SafeAreaView style={styles.safe}>
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.back()}
                    accessibilityRole="button"
                    accessibilityLabel="Go back"
                >
                    <ArrowLeft size={21} color={colors.deepForest} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Segregation Guide</Text>
                <View style={styles.headerSpacer} />
            </View>

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.hero}>
                    <Text style={styles.eyebrow}>KNOW YOUR WASTE</Text>
                    <Text style={styles.heroTitle}>Sort it right.{'\n'}Make a difference.</Text>
                    <Text style={styles.heroDescription}>
                        Learn how to identify common household waste and dispose of it responsibly.
                    </Text>
                </View>

                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Waste Categories</Text>
                    <Text style={styles.sectionSubtitle}>Four simple ways to segregate</Text>
                </View>

                {CATEGORIES.map((category) => {
                    const Icon = category.icon;

                    return (
                        <Card key={category.title} variant="elevated" style={styles.categoryCard}>
                            <View style={styles.categoryHeader}>
                                <View style={[styles.iconBox, { backgroundColor: category.color + '35' }]}>
                                    <Icon size={23} color={colors.deepForest} />
                                </View>
                                <View style={styles.categoryHeading}>
                                    <Text style={styles.categoryTitle}>{category.title}</Text>
                                    <Text style={styles.categorySubtitle}>{category.subtitle}</Text>
                                </View>
                            </View>

                            <Text style={styles.examplesHeading}>COMMON EXAMPLES</Text>

                            {category.examples.map((example) => (
                                <View key={example} style={styles.exampleRow}>
                                    <CheckCircle2 size={15} color={colors.pineGreen} />
                                    <Text style={styles.exampleText}>{example}</Text>
                                </View>
                            ))}

                            <View style={styles.tipBox}>
                                <Leaf size={16} color={colors.pineGreen} />
                                <Text style={styles.tipText}>{category.tip}</Text>
                            </View>
                        </Card>
                    );
                })}

                <View style={styles.footer}>
                    <Text style={styles.footerTitle}>Small steps. Cleaner homes.</Text>
                    <Text style={styles.footerText}>
                        Always follow your local municipal waste collection and disposal rules.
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
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
    },
    backButton: {
        width: 42,
        height: 42,
        borderRadius: radii.full,
        backgroundColor: colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: colors.borderSubtle,
    },
    headerTitle: {
        flex: 1,
        textAlign: 'center',
        fontSize: 17,
        fontWeight: typography.weight.bold,
        color: colors.deepForest,
    },
    headerSpacer: {
        width: 42,
    },
    content: {
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing['3xl'],
    },
    hero: {
        backgroundColor: colors.deepForest,
        borderRadius: radii['2xl'],
        padding: spacing.xl,
        marginBottom: spacing.xl,
        ...shadows.md,
    },
    eyebrow: {
        fontSize: 10,
        letterSpacing: 1.4,
        fontWeight: typography.weight.bold,
        color: colors.lime,
        marginBottom: spacing.md,
    },
    heroTitle: {
        fontSize: 30,
        lineHeight: 37,
        fontWeight: typography.weight.bold,
        color: '#FFFFFF',
        marginBottom: spacing.md,
    },
    heroDescription: {
        fontSize: 13,
        lineHeight: 20,
        color: colors.sage,
    },
    sectionHeader: {
        marginBottom: spacing.md,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: typography.weight.bold,
        color: colors.deepForest,
    },
    sectionSubtitle: {
        fontSize: 12,
        color: colors.moss,
        marginTop: 4,
    },
    categoryCard: {
        padding: spacing.lg,
        marginBottom: spacing.md,
        borderRadius: radii.xl,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.borderSubtle,
        ...shadows.sm,
    },
    categoryHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    iconBox: {
        width: 48,
        height: 48,
        borderRadius: radii.md,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: spacing.md,
    },
    categoryHeading: {
        flex: 1,
    },
    categoryTitle: {
        fontSize: 16,
        fontWeight: typography.weight.bold,
        color: colors.deepForest,
    },
    categorySubtitle: {
        fontSize: 11,
        color: colors.moss,
        marginTop: 3,
    },
    examplesHeading: {
        fontSize: 10,
        fontWeight: typography.weight.bold,
        letterSpacing: 1,
        color: colors.moss,
        marginBottom: spacing.sm,
    },
    exampleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        marginBottom: spacing.sm,
    },
    exampleText: {
        flex: 1,
        fontSize: 13,
        color: colors.charcoal,
    },
    tipBox: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: spacing.sm,
        backgroundColor: colors.backgroundSubtle,
        borderRadius: radii.md,
        padding: spacing.md,
        marginTop: spacing.md,
    },
    tipText: {
        flex: 1,
        fontSize: 12,
        lineHeight: 18,
        color: colors.deepForest,
    },
    footer: {
        alignItems: 'center',
        paddingVertical: spacing.xl,
    },
    footerTitle: {
        fontSize: 16,
        fontWeight: typography.weight.bold,
        color: colors.deepForest,
    },
    footerText: {
        fontSize: 12,
        lineHeight: 18,
        color: colors.moss,
        textAlign: 'center',
        marginTop: spacing.xs,
    },
});
