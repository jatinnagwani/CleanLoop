
import { useRouter } from 'expo-router';
import {
    ArrowLeft,
    CalendarDays,
    CheckCircle2,
    Clock,
    Leaf,
    Recycle,
    Trash2,
} from 'lucide-react-native';
import { useState } from 'react';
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

const SCHEDULES = [
    {
        id: 'wet',
        title: 'Wet Waste',
        description: 'Food scraps, fruit peels and garden waste',
        day: 'Monday, Wednesday, Friday',
        time: 'Morning collection',
        icon: Leaf,
        color: colors.lime,
    },
    {
        id: 'dry',
        title: 'Dry Waste',
        description: 'Paper, cardboard, plastic and metal',
        day: 'Tuesday, Thursday, Saturday',
        time: 'Morning collection',
        icon: Recycle,
        color: colors.sage,
    },
    {
        id: 'hazardous',
        title: 'Domestic Hazardous Waste',
        description: 'Batteries, bulbs and household chemicals',
        day: 'Sunday',
        time: 'Check local collection availability',
        icon: Trash2,
        color: colors.warmSand,
    },
];

export default function ScheduleScreen() {
    const router = useRouter();
    const [completed, setCompleted] = useState<string[]>([]);

    const toggleCompleted = (id: string) => {
        setCompleted((current) =>
            current.includes(id)
                ? current.filter((item) => item !== id)
                : [...current, id]
        );
    };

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
                        <CalendarDays size={24} color={colors.lime} />
                    </View>
                    <Text style={styles.overline}>SMART HOUSEHOLD ROUTINES</Text>
                    <Text style={styles.title}>Collection Schedules</Text>
                    <Text style={styles.subtitle}>
                        Keep your waste segregation routine organized with a simple
                        weekly collection planner.
                    </Text>
                </View>

                <View style={styles.infoBanner}>
                    <Clock size={19} color={colors.pineGreen} />
                    <Text style={styles.infoText}>
                        Collection schedules may vary by location.
                        Please confirm pickup days and timings with your local municipal authority.
                    </Text>
                </View>

                <View style={styles.progressRow}>
                    <Text style={styles.progressTitle}>Weekly Checklist</Text>
                    <Text style={styles.progressCount}>
                        {completed.length}/{SCHEDULES.length} completed
                    </Text>
                </View>

                {SCHEDULES.map((item) => {
                    const Icon = item.icon;
                    const isCompleted = completed.includes(item.id);

                    return (
                        <Card
                            key={item.id}
                            variant="elevated"
                            style={styles.scheduleCard}
                        >
                            <View style={styles.cardHeader}>
                                <View
                                    style={[
                                        styles.categoryIcon,
                                        { backgroundColor: item.color + '30' },
                                    ]}
                                >
                                    <Icon size={22} color={colors.pineGreen} />
                                </View>

                                <View style={styles.categoryInfo}>
                                    <Text style={styles.categoryTitle}>{item.title}</Text>
                                    <Text style={styles.description}>
                                        {item.description}
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.scheduleDetails}>
                                <View style={styles.detailRow}>
                                    <CalendarDays size={16} color={colors.moss} />
                                    <Text style={styles.detailText}>{item.day}</Text>
                                </View>
                                <View style={styles.detailRow}>
                                    <Clock size={16} color={colors.moss} />
                                    <Text style={styles.detailText}>{item.time}</Text>
                                </View>
                            </View>

                            <TouchableOpacity
                                style={[
                                    styles.completeButton,
                                    isCompleted && styles.completedButton,
                                ]}
                                onPress={() => toggleCompleted(item.id)}
                                activeOpacity={0.8}
                            >
                                <CheckCircle2
                                    size={17}
                                    color={isCompleted ? colors.surface : colors.pineGreen}
                                />
                                <Text
                                    style={[
                                        styles.completeText,
                                        isCompleted && styles.completedText,
                                    ]}
                                >
                                    {isCompleted ? 'Marked Complete' : 'Mark as Complete'}
                                </Text>
                            </TouchableOpacity>
                        </Card>
                    );
                })}

                <View style={styles.footer}>
                    <Text style={styles.footerTitle}>A cleaner home starts here.</Text>
                    <Text style={styles.footerText}>
                        Segregate your waste, follow your local collection schedule
                        and help build a cleaner community.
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
        fontSize: 27,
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
    progressRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    progressTitle: {
        fontSize: 16,
        fontWeight: typography.weight.bold,
        color: colors.deepForest,
    },
    progressCount: {
        fontSize: 11,
        color: colors.moss,
        fontWeight: typography.weight.semibold,
    },
    scheduleCard: {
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
        marginBottom: spacing.md,
    },
    categoryIcon: {
        width: 44,
        height: 44,
        borderRadius: radii.md,
        alignItems: 'center',
        justifyContent: 'center',
    },
    categoryInfo: {
        flex: 1,
    },
    categoryTitle: {
        fontSize: 15,
        fontWeight: typography.weight.bold,
        color: colors.deepForest,
        marginBottom: 4,
    },
    description: {
        fontSize: 12,
        lineHeight: 17,
        color: colors.charcoal,
    },
    scheduleDetails: {
        backgroundColor: colors.backgroundSubtle,
        borderRadius: radii.md,
        padding: spacing.md,
        gap: spacing.sm,
        marginBottom: spacing.md,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    detailText: {
        fontSize: 12,
        color: colors.charcoal,
    },
    completeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,
        paddingVertical: spacing.md,
        borderRadius: radii.md,
        borderWidth: 1,
        borderColor: colors.pineGreen,
    },
    completedButton: {
        backgroundColor: colors.pineGreen,
    },
    completeText: {
        fontSize: 13,
        fontWeight: typography.weight.bold,
        color: colors.pineGreen,
    },
    completedText: {
        color: colors.surface,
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
