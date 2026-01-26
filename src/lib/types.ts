import type { Timestamp } from 'firebase/firestore';

export type User = {
    id: string;
    displayName: string;
    timezone: string;
    createdAt: Timestamp;
    onboardingCompleted: boolean;
    preferences?: {
        microSupportCadence?: string;
    };
};

export type Habit = {
    id:string;
    userId: string;
    name: string;
    habitType: 'break' | 'build';
    normalizedType: string;
    difficultyScore: number;
    difficultyLevel: 'Simple' | 'Moderate' | 'Deep';
    targetDays: number;
    currentStreakDays: number;
    totalAccumulatedDays: number;
    laps: {
        days: number;
        endedAt: Timestamp;
    }[];
    negativeEventCount: number;
    relapseRiskScore: number;
    relapseRiskLevel?: 'low' | 'moderate' | 'high';
    templateId: string;
    status: 'active' | 'completed' | 'paused';
    createdAt: Timestamp;
    updatedAt: Timestamp;
};

export type HabitTemplate = {
    id: string;
    habitType: 'break' | 'build';
    normalizedType: string;
    difficultyLevel: 'Simple' | 'Moderate' | 'Deep';
    difficultyScoreRange: {
        min: number;
        max: number;
    };
    defaultTargetDays: number;
    cueRoutineRewardTemplate: string;
    motivationFrictionTemplate: string;
    identityNotesTemplate: string;
    relapseRiskProfile: string;
    recommendedReplacements: string[];
    recommendedSupportingActions?: string[];
    microSupportMessages: string[];
    triggerTags: string[];
    cravingQuestions: string[];
    relapseOrMissQuestions: string[];
    strategyBlocks: string[];
    version: number;
    createdAt: Timestamp;
    updatedAt: Timestamp;
};

export type HabitEvent = {
    id: string;
    habitId: string;
    userId: string;
    type: 'craving' | 'relapse' | 'missed' | 'done' | 'urge';
    intensity?: number;
    triggerTags?: string[];
    resisted?: boolean;
    note?: string;
    createdAt: Timestamp;
};
