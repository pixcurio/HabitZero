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
  const progress = habit.currentStreakDays;
  const goal = habit.targetDays;
  
  if (progress >= goal) return { goalReached: true, completed: habit.status === 'completed' };

  const habitRef = doc(firestore, `users/${habit.userId}/habits/${habit.id}`);
  const newProgress = progress + 1;
  
  // Optimistic update
  updateDocumentNonBlocking(habitRef, { currentStreakDays: newProgress });
  
  // Log the "done" event
  const eventsCollection = collection(firestore, `users/${habit.userId}/habits/${habit.id}/events`);
  const newEvent: Omit<HabitEvent, 'id'> = {
    habitId: habit.id,
    userId: habit.userId,
    type: 'done',
    createdAt: serverTimestamp(),
  };
  addDocumentNonBlocking(eventsCollection, newEvent);

  const goalReached = newProgress >= goal;
  if (goalReached) {
    updateDocumentNonBlocking(habitRef, { status: 'completed' });
  }
  return { goalReached, completed: false };
};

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
    const eventsCollection = collection(firestore, `users/${habit.userId}/habits/${habit.id}/events`);
    const newEvent: Omit<HabitEvent, 'id'> = {
        habitId: habit.id,
        userId: habit.userId,
        type: 'relapse',
        createdAt: serverTimestamp(),
    };
    addDocumentNonBlocking(eventsCollection, newEvent);
};

export const logMissedDay = (firestore: Firestore, habit: Habit) => {
    const eventsCollection = collection(firestore, `users/${habit.userId}/habits/${habit.id}/events`);
    const newEvent: Omit<HabitEvent, 'id'> = {
        habitId: habit.id,
        userId: habit.userId,
        type: 'missed',
        createdAt: serverTimestamp(),
    };
    addDocumentNonBlocking(eventsCollection, newEvent);
};
