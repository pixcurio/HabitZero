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
import type { Habit } from "@/lib/types";
import { Plus, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from "@/hooks/use-toast";
import { Badge } from '../ui/badge';
import { doc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';

export default function HabitCard({ habit }: { habit: Habit }) {
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const progress = habit.currentStreakDays;
  const goal = habit.targetDays;
  const isCompleted = habit.status === 'completed';

  const habitRef = doc(firestore, `users/${habit.userId}/habits/${habit.id}`);

  // This is a placeholder for optimistic updates. 
  // The full logic will eventually be handled by a Cloud Function.
  const handleIncrement = () => {
    if (progress < goal) {
      const newProgress = progress + 1;
      updateDocumentNonBlocking(habitRef, { currentStreakDays: newProgress });
      
      if (newProgress >= goal) {
        updateDocumentNonBlocking(habitRef, { status: 'completed' });
        toast({
            title: `🎉 Goal Achieved!`,
            description: `You've completed your goal for "${habit.name}".`,
        });
      }
    }
  };

  const renderQuickActions = () => {
      if (isCompleted) return null;

      if (habit.habitType === 'build') {
          return (
             <Button variant="outline" size="sm" onClick={handleIncrement}>
                <Plus className="mr-2 h-4 w-4" />
                Mark as Done
            </Button>
          );
      }
      if (habit.habitType === 'break') {
          return (
            <Button variant="outline" size="sm" onClick={() => {
              // Placeholder for logging a craving
              toast({ title: "Craving Logged (not implemented)"});
            }}>
                <Zap className="mr-2 h-4 w-4 text-yellow-500" />
                Log Craving
            </Button>
          );
      }
      return null;
  }

  // A simple insight based on streak. This can be replaced by AI-generated insights later.
  const insight = `Current streak: ${habit.currentStreakDays} day${habit.currentStreakDays === 1 ? '' : 's'}.`;

  return (
    <Card className="flex flex-col h-full transition-shadow duration-300 hover:shadow-lg dark:hover:shadow-primary/20">
      <CardHeader>
        <div className="flex justify-between items-start">
            <CardTitle className="font-headline text-xl pr-2">{habit.name}</CardTitle>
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
      <CardFooter className="flex justify-between items-center min-h-[64px]">
        <div className="flex gap-2">
            {renderQuickActions()}
        </div>
        <Button variant="ghost" asChild>
          <Link href={`/habit/${habit.id}`}>Details</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
