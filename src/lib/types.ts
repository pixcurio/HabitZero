
export type User = {
    id: string;
    displayName: string;
    timezone: string;
    createdAt: string;
    onboardingCompleted: boolean;
    preferences?: {
        microSupportCadence?: string;
    };
};

export type Habit = {
    id:string;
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
        endedAt: string;
    }[];
    negativeEventCount: number;
    relapseRiskScore: number;
    relapseRiskLevel: 'low' | 'moderate' | 'high';
    templateId: string;
    status: 'active' | 'completed' | 'paused';
    createdAt: string;
    updatedAt: string;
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
    createdAt: string;
    updatedAt: string;
};

export type HabitEvent = {
    id: string;
    habitId: string;
    type: 'craving' | 'relapse' | 'missed' | 'done' | 'urge';
    intensity?: number;
    triggerTags?: string[];
    resisted?: boolean;
    note?: string;
    createdAt: string;
};
