'use client';

import {
  collection,
  serverTimestamp,
  doc,
  Firestore,
} from 'firebase/firestore';
import { addDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import type { Habit, HabitEvent } from '@/lib/types';


export const handleIncrement = (firestore: Firestore, habit: Habit) => {
  const isCompleted = habit.status === 'completed';
  if (isCompleted) return { goalReached: true, completed: true };

  const habitRef = doc(firestore, `users/${habit.userId}/habits/${habit.id}`);
  
  const newCurrentStreak = habit.currentStreakDays + 1;
  const newTotalAccumulatedDays = habit.totalAccumulatedDays + 1;

  const updates: Partial<Habit> = {
    currentStreakDays: newCurrentStreak,
    totalAccumulatedDays: newTotalAccumulatedDays,
    updatedAt: serverTimestamp(),
  };

  const goalReached = newTotalAccumulatedDays >= habit.targetDays;
  if (goalReached) {
    updates.status = 'completed';
  }

  updateDocumentNonBlocking(habitRef, updates);
  
  const eventsCollection = collection(firestore, `users/${habit.userId}/habits/${habit.id}/events`);
  const newEvent: Omit<HabitEvent, 'id'> = {
    habitId: habit.id,
    userId: habit.userId,
    type: 'done',
    createdAt: serverTimestamp(),
  };
  addDocumentNonBlocking(eventsCollection, newEvent);

  return { goalReached, completed: false };
};

const handleStreakReset = (firestore: Firestore, habit: Habit) => {
    const habitRef = doc(firestore, `users/${habit.userId}/habits/${habit.id}`);
    
    const updates: Partial<Habit> = {
        negativeEventCount: habit.negativeEventCount + 1,
        updatedAt: serverTimestamp(),
    };

    // If there was a streak, archive it as a lap
    if (habit.currentStreakDays > 0) {
        const newLap = { days: habit.currentStreakDays, endedAt: serverTimestamp() };
        updates.laps = [...habit.laps, newLap];
    }

    updates.currentStreakDays = 0;

    updateDocumentNonBlocking(habitRef, updates);
}

export const logCraving = (firestore: Firestore, habit: Habit) => {
    const eventsCollection = collection(firestore, `users/${habit.userId}/habits/${habit.id}/events`);
    const newEvent: Omit<HabitEvent, 'id'> = {
        habitId: habit.id,
        userId: habit.userId,
        type: 'craving',
        createdAt: serverTimestamp(),
        // Placeholders for now, will be replaced with a modal form later.
        intensity: 5,
        resisted: true,
    };
    addDocumentNonBlocking(eventsCollection, newEvent);
};

export const logRelapse = (firestore: Firestore, habit: Habit) => {
    // Log the event first
    const eventsCollection = collection(firestore, `users/${habit.userId}/habits/${habit.id}/events`);
    const newEvent: Omit<HabitEvent, 'id'> = {
        habitId: habit.id,
        userId: habit.userId,
        type: 'relapse',
        createdAt: serverTimestamp(),
    };
    addDocumentNonBlocking(eventsCollection, newEvent);

    // Then, handle the streak reset logic
    handleStreakReset(firestore, habit);
};

export const logMissedDay = (firestore: Firestore, habit: Habit) => {
    // Log the event first
    const eventsCollection = collection(firestore, `users/${habit.userId}/habits/${habit.id}/events`);
    const newEvent: Omit<HabitEvent, 'id'> = {
        habitId: habit.id,
        userId: habit.userId,
        type: 'missed',
        createdAt: serverTimestamp(),
    };
    addDocumentNonBlocking(eventsCollection, newEvent);

    // Then, handle the streak reset logic
    handleStreakReset(firestore, habit);
};
