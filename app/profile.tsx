
import { useRouter } from 'expo-router';
import { ArrowLeft, LogOut, Mail, ShieldCheck, UserRound } from 'lucide-react-native';
import { useState } from 'react';
import {
    Alert,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { colors, radii, shadows, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/hooks';

export default function ProfileScreen() {
    const router = useRouter();
    const { user, profile, signOut, isLoading } = useAuth();
    const [isSigningOut, setIsSigningOut] = useState(false);

    const name =
        profile?.full_name ||
        user?.user_metadata?.full_name ||
        'CleanLoop User';

    const email = profile?.email || user?.email || 'Not available';
    const role = profile?.role || 'resident';

    const handleLogout = () => {
        Alert.alert('Log out', 'Are you sure you want to log out?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Log Out',
                style: 'destructive',
                onPress: async () => {
                    try {
                        setIsSigningOut(true);
                        await signOut();
                        router.replace('/');
                    } catch {
                        Alert.alert('Logout failed', 'Please try again.');
                    } finally {
                        setIsSigningOut(false);
                    }
                },
            },
        ]);
    };

    return (
        <SafeAreaView style={styles.safe}>
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => router.back()}
                    style={styles.backButton}
                    accessibilityRole="button"
                    accessibilityLabel="Go back"
                >
                    <ArrowLeft size={21} color={colors.deepForest} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>My Profile</Text>
                <View style={styles.headerSpacer} />
            </View>

            <View style={styles.content}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                        {name.trim().charAt(0).toUpperCase()}
                    </Text>
                </View>

                <Text style={styles.name}>{name}</Text>
                <Text style={styles.subtitle}>CleanLoop Member</Text>

                <Card variant="elevated" style={styles.detailsCard}>
                    <View style={styles.detailRow}>
                        <View style={styles.detailIcon}>
                            <UserRound size={19} color={colors.pineGreen} />
                        </View>
                        <View style={styles.detailText}>
                            <Text style={styles.detailLabel}>Full Name</Text>
                            <Text style={styles.detailValue}>{name}</Text>
                        </View>
                    </View>

                    <View style={styles.separator} />

                    <View style={styles.detailRow}>
                        <View style={styles.detailIcon}>
                            <Mail size={19} color={colors.pineGreen} />
                        </View>
                        <View style={styles.detailText}>
                            <Text style={styles.detailLabel}>Email Address</Text>
                            <Text style={styles.detailValue}>{email}</Text>
                        </View>
                    </View>

                    <View style={styles.separator} />

                    <View style={styles.detailRow}>
                        <View style={styles.detailIcon}>
                            <ShieldCheck size={19} color={colors.pineGreen} />
                        </View>
                        <View style={styles.detailText}>
                            <Text style={styles.detailLabel}>Account Role</Text>
                            <Text style={styles.detailValue}>
                                {role.charAt(0).toUpperCase() + role.slice(1)}
                            </Text>
                        </View>
                    </View>
                </Card>

                <Button
                    variant="outline"
                    size="lg"
                    fullWidth
                    icon={<LogOut size={18} color={colors.deepForest} />}
                    loading={isSigningOut || isLoading}
                    disabled={isSigningOut || isLoading}
                    onPress={handleLogout}
                >
                    Log Out
                </Button>

                <Text style={styles.footer}>Making every household a cleaner place.</Text>
            </View>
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
        fontSize: 18,
        fontWeight: typography.weight.bold,
        color: colors.deepForest,
    },
    headerSpacer: {
        width: 42,
    },
    content: {
        flex: 1,
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
        paddingTop: spacing['2xl'],
    },
    avatar: {
        width: 88,
        height: 88,
        borderRadius: radii.full,
        backgroundColor: colors.deepForest,
        alignItems: 'center',
        justifyContent: 'center',
        ...shadows.md,
    },
    avatarText: {
        color: colors.lime,
        fontSize: 38,
        fontWeight: typography.weight.bold,
    },
    name: {
        marginTop: spacing.md,
        fontSize: 23,
        fontWeight: typography.weight.bold,
        color: colors.deepForest,
        textAlign: 'center',
    },
    subtitle: {
        marginTop: spacing.xs,
        color: colors.moss,
        fontSize: 13,
    },
    detailsCard: {
        width: '100%',
        marginTop: spacing['2xl'],
        marginBottom: spacing.xl,
        padding: spacing.lg,
        backgroundColor: colors.surface,
        borderRadius: radii.xl,
        borderWidth: 1,
        borderColor: colors.borderSubtle,
        ...shadows.sm,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingVertical: spacing.sm,
    },
    detailIcon: {
        width: 40,
        height: 40,
        borderRadius: radii.md,
        backgroundColor: colors.backgroundSubtle,
        alignItems: 'center',
        justifyContent: 'center',
    },
    detailText: {
        flex: 1,
    },
    detailLabel: {
        fontSize: 11,
        color: colors.moss,
        marginBottom: 4,
    },
    detailValue: {
        fontSize: 14,
        fontWeight: typography.weight.semibold,
        color: colors.deepForest,
    },
    separator: {
        height: 1,
        backgroundColor: colors.borderSubtle,
        marginVertical: spacing.xs,
    },
    footer: {
        marginTop: spacing.xl,
        color: colors.moss,
        fontSize: 12,
        textAlign: 'center',
    },
});
