'use client';

import type { Habit, HabitEvent } from '@/lib/types';


export const handleIncrement = (habit: Habit): { updatedHabit: Partial<Habit>, newEvent: Omit<HabitEvent, 'id' | 'userId'> } => {
  const isCompleted = habit.status === 'completed';
  if (isCompleted) return { updatedHabit: {}, newEvent: {} as any };

  const newCurrentStreak = habit.currentStreakDays + 1;
  const newTotalAccumulatedDays = habit.totalAccumulatedDays + 1;

  const updates: Partial<Habit> = {
    currentStreakDays: newCurrentStreak,
    totalAccumulatedDays: newTotalAccumulatedDays,
    updatedAt: new Date().toISOString(),
  };

  const goalReached = newTotalAccumulatedDays >= habit.targetDays;
  if (goalReached) {
    updates.status = 'completed';
  }
  
  const newEvent: Omit<HabitEvent, 'id'> = {
    habitId: habit.id,
    type: 'done',
    createdAt: new Date().toISOString(),
  };

  return { updatedHabit: updates, newEvent };
};

const handleStreakReset = (habit: Habit): { updatedHabit: Partial<Habit> } => {
    const updates: Partial<Habit> = {
        negativeEventCount: habit.negativeEventCount + 1,
        updatedAt: new Date().toISOString(),
    };

    // If there was a streak, archive it as a lap
    if (habit.currentStreakDays > 0) {
        const newLap = { days: habit.currentStreakDays, endedAt: new Date().toISOString() };
        updates.laps = [...habit.laps, newLap];
    }

    updates.currentStreakDays = 0;
    
    return { updatedHabit: updates };
}

export const logCraving = (habit: Habit): { newEvent: Omit<HabitEvent, 'id'> } => {
    const newEvent: Omit<HabitEvent, 'id'> = {
        habitId: habit.id,
        type: 'craving',
        createdAt: new Date().toISOString(),
        // Placeholders for now, will be replaced with a modal form later.
        intensity: 5,
        resisted: true,
    };
    return { newEvent };
};

export const logRelapse = (habit: Habit): { updatedHabit: Partial<Habit>, newEvent: Omit<HabitEvent, 'id'> } => {
    const newEvent: Omit<HabitEvent, 'id'> = {
        habitId: habit.id,
        type: 'relapse',
        createdAt: new Date().toISOString(),
    };
    const { updatedHabit } = handleStreakReset(habit);
    return { updatedHabit, newEvent };
};

export const logMissedDay = (habit: Habit): { updatedHabit: Partial<Habit>, newEvent: Omit<HabitEvent, 'id'> } => {
    const newEvent: Omit<HabitEvent, 'id'> = {
        habitId: habit.id,
        type: 'missed',
        createdAt: new Date().toISOString(),
    };
    const { updatedHabit } = handleStreakReset(habit);
    return { updatedHabit, newEvent };
};
