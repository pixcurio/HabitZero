export type Habit = {
  id: string;
  name: string;
  goal: number;
  unit: string;
  frequency: 'daily' | 'weekly';
  progress: number;
  insight: string;
  history: { date: string; value: number }[];
};
