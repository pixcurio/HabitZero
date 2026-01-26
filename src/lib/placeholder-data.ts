import type { Habit } from './types';

export const placeholderHabits: Habit[] = [
  {
    id: '1',
    name: 'Read for 30 Minutes',
    goal: 30,
    unit: 'minutes',
    frequency: 'daily',
    progress: 15,
    insight: 'Halfway there! Keep up the momentum.',
    history: [
      { date: '2024-07-20', value: 30 },
      { date: '2024-07-21', value: 20 },
      { date: '2024-07-22', value: 15 },
    ],
  },
  {
    id: '2',
    name: 'Drink 8 Glasses of Water',
    goal: 8,
    unit: 'glasses',
    frequency: 'daily',
    progress: 8,
    insight: "Goal achieved! You're hydrated and healthy.",
    history: [
      { date: '2024-07-20', value: 8 },
      { date: '2024-07-21', value: 6 },
      { date: '2024-07-22', value: 8 },
    ],
  },
  {
    id: '3',
    name: 'Morning Meditation',
    goal: 1,
    unit: 'session',
    frequency: 'daily',
    progress: 0,
    insight: 'Start your day with a moment of calm.',
    history: [
      { date: '2024-07-20', value: 1 },
      { date: '2024-07-21', value: 1 },
      { date: '2024-07-22', value: 0 },
    ],
  },
  {
    id: '4',
    name: 'Workout 3 times a week',
    goal: 3,
    unit: 'workouts',
    frequency: 'weekly',
    progress: 2,
    insight: 'Just one more session to hit your weekly goal!',
    history: [
      { date: '2024-07-15', value: 1 },
      { date: '2024-07-17', value: 1 },
      { date: '2024-07-19', value: 1 },
      { date: '2024-07-22', value: 1 },
      { date: '2024-07-24', value: 1 },
    ],
  },
];
