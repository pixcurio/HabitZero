"use client";

import * as React from 'react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import SegmentedProgressBar from "./segmented-progress-bar";
import type { Habit, HabitEvent } from "@/lib/types";
import { AlertTriangle, Forward } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from "@/hooks/use-toast";
import { Badge } from '../ui/badge';
import { handleIncrement, logUrgeResisted, logMissedDay, logRelapse } from '@/lib/habit-actions';
import { useLocalStorage } from '@/hooks/use-local-storage';

export default function HabitCard({ habit }: { habit: Habit }) {
  const { toast } = useToast();
  const [habits, setHabits] = useLocalStorage<Habit[]>('habits', []);
  const [events, setEvents] = useLocalStorage<HabitEvent[]>('habit-events', []);
  
  const isCompleted = habit.status === 'completed';

  const onIncrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const { updatedHabit, newEvent } = handleIncrement(habit);
    const goalReached = updatedHabit.status === 'completed';

    // Update habit state
    setHabits(habits.map(h => h.id === habit.id ? { ...h, ...updatedHabit } : h));
    // Add new event
    setEvents([...events, { ...newEvent, id: crypto.randomUUID() }]);

    if (goalReached && !isCompleted) {
      toast({
        title: `🎉 Goal Achieved!`,
        description: `You've completed your goal for "${habit.name}".`,
      });
    } else if (!goalReached) {
      toast({ title: "Won Today! 💪", description: "Another day, another step forward." });
    }
  };

  const onLogUrgeResisted = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const { newEvent } = logUrgeResisted(habit);
    setEvents([...events, { ...newEvent, id: crypto.randomUUID() }]);
    toast({ title: "Fought Urge! 🔥", description: "Great job. You're building strength!"});
  };

  const onLogMissedDay = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const { updatedHabit, newEvent } = logMissedDay(habit);
    setHabits(habits.map(h => h.id === habit.id ? { ...h, ...updatedHabit } : h));
    setEvents([...events, { ...newEvent, id: crypto.randomUUID() }]);
    toast({
        title: "Missed Day Logged",
        description: "Don't worry, one day doesn't break a habit. Keep going!",
    });
  };

  const onLogRelapse = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const { updatedHabit, newEvent } = logRelapse(habit);
    setHabits(habits.map(h => h.id === habit.id ? { ...h, ...updatedHabit } : h));
    setEvents([...events, { ...newEvent, id: crypto.randomUUID() }]);
    toast({
        title: "Relapse Logged",
        description: "It's okay. Every journey has its setbacks. Get back on track.",
        variant: "destructive",
    });
  };

  const renderQuickActions = () => {
      if (isCompleted) return null;

      if (habit.habitType === 'build') {
          return (
             <div className="flex justify-between items-center w-full">
                <Button variant="outline" size="sm" onClick={onLogMissedDay} className="text-destructive hover:text-destructive hover:bg-destructive/5">
                    <Forward className="mr-2 h-4 w-4" />
                    Missed
                </Button>
                <Button size="sm" onClick={onIncrement} className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold">
                    <span className="mr-2 text-lg">💪</span>
                    Won Today
                </Button>
            </div>
          );
      }
      if (habit.habitType === 'break') {
          return (
            <div className="flex justify-between items-center w-full">
                <Button variant="outline" size="sm" onClick={onLogRelapse} className="text-destructive hover:text-destructive hover:bg-destructive/5">
                    <AlertTriangle className="mr-2 h-4 w-4" />
                    Relapse
                </Button>
                <Button size="sm" onClick={onLogUrgeResisted} className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold">
                    <span className="mr-2 text-lg">🔥</span>
                    Fought Urge
                </Button>
            </div>
          );
      }
      return null;
  }

  // A simple insight based on streak.
  const insight = `Current streak: ${habit.currentStreakDays} day${habit.currentStreakDays === 1 ? '' : 's'}.`;

  return (
    <Link href={`/habit/${habit.id}`} className="flex h-full group">
        <Card className="flex flex-col h-full w-full transition-shadow duration-300 group-hover:shadow-lg dark:group-hover:shadow-primary/20">
        <CardHeader>
            <div className="flex justify-between items-start">
                <CardTitle className="font-heading text-xl pr-2">{habit.name}</CardTitle>
                <Badge variant={habit.habitType === 'build' ? 'default' : 'destructive'} className="capitalize shrink-0">
                    {habit.habitType}
                </Badge>
            </div>
            <CardDescription className={cn("transition-colors", isCompleted && "text-accent font-semibold")}>
                {isCompleted ? "Completed!" : insight}
            </CardDescription>
        </CardHeader>
        <CardContent className="flex-grow space-y-4">
            <div className="text-center">
                <span className="text-3xl font-bold text-primary">{habit.totalAccumulatedDays}</span>
                <span className="text-muted-foreground"> / {habit.targetDays} total days</span>
            </div>
            <SegmentedProgressBar 
                laps={habit.laps} 
                currentStreak={habit.currentStreakDays} 
                targetDays={habit.targetDays} 
                totalAccumulatedDays={habit.totalAccumulatedDays} 
            />
        </CardContent>
        <CardFooter className="flex items-center min-h-[64px]">
            {renderQuickActions()}
        </CardFooter>
        </Card>
    </Link>
  );
}
