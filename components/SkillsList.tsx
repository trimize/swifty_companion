import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { ThemedView } from './ThemedView';
import { ThemedText } from './ThemedText';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';

type Skill = {
    id: number;
    name: string;
    level: number;
};

type SkillsListProps = {
    skills: Skill[];
};

const ProgressBar = ({ level, colorScheme }: { level: number, colorScheme: 'light' | 'dark' }) => {
    const wholeLevel = Math.floor(level);
    const decimalPart = level - wholeLevel;

    return (
        <View style={styles.progressContainer}>
            <ThemedText style={styles.levelNumber}>{wholeLevel}</ThemedText>
            <View style={styles.progressBarContainer}>
                <View
                    style={[
                        styles.progressBar,
                        { backgroundColor: colorScheme === 'dark' ? '#2C2C2E' : '#E5E5EA' },
                    ]}
                >
                    <View
                        style={[
                            styles.progressFill,
                            {
                                width: `${decimalPart * 100}%`,
                                backgroundColor: Colors[colorScheme ?? 'light'].tint,
                            },
                        ]}
                    />
                </View>
            </View>
            <ThemedText style={styles.levelDecimal}>{level.toFixed(2)}</ThemedText>
        </View>
    );
};

export const SkillsList = ({ skills }: SkillsListProps) => {
    const colorScheme = useColorScheme();

    if (!skills || skills.length === 0) {
        return null;
    }

    return (
        <ThemedView
            style={[
                styles.skillsCard,
                {
                    backgroundColor: colorScheme === 'dark' ? '#1C1C1E' : '#FFFFFF',
                    shadowColor: colorScheme === 'dark' ? '#000' : '#000',
                },
            ]}
        >
            <ThemedText style={styles.skillsTitle}>Skills</ThemedText>
            {skills.map((skill) => (
                <View key={skill.id} style={styles.skillItem}>
                    <View style={styles.skillInfo}>
                        <ThemedText style={styles.skillName}>{skill.name}</ThemedText>
                        <ProgressBar level={skill.level} colorScheme={colorScheme ?? 'light'} />
                    </View>
                </View>
            ))}
        </ThemedView>
    );
};

const styles = StyleSheet.create({
    skillsCard: {
        marginTop: 20,
        marginBottom: 20,
        borderRadius: 16,
        padding: 24,
        ...Platform.select({
            ios: {
                shadowOffset: {
                    width: 0,
                    height: 2,
                },
                shadowOpacity: 0.1,
                shadowRadius: 8,
            },
            android: {
                elevation: 4,
            },
        }),
    },
    skillsTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    skillItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    skillInfo: {
        flex: 1,
    },
    skillName: {
        fontSize: 16,
        fontWeight: '500',
        marginBottom: 8,
    },
    progressContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    levelNumber: {
        fontSize: 14,
        fontWeight: 'bold',
        width: 20,
    },
    progressBarContainer: {
        flex: 1,
        height: 8,
        borderRadius: 4,
        overflow: 'hidden',
    },
    progressBar: {
        flex: 1,
    },
    progressFill: {
        height: '100%',
        borderRadius: 4,
    },
    levelDecimal: {
        fontSize: 14,
        fontWeight: '500',
        opacity: 0.7,
        width: 40,
        textAlign: 'right',
    },
});
