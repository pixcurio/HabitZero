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
import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from "@/hooks/use-toast";

export default function HabitCard({ habit }: { habit: Habit }) {
  const [progress, setProgress] = React.useState(habit.progress);
  const { toast } = useToast();
  const isCompleted = progress >= habit.goal;

  const handleIncrement = () => {
    if (progress < habit.goal) {
      setProgress(p => p + 1);
    }
  };

  const handleDecrement = () => {
    if (progress > 0) {
      setProgress(p => p - 1);
    }
  };

  React.useEffect(() => {
    if (progress === habit.goal && habit.progress < habit.goal) {
        toast({
            title: `🎉 Goal Achieved!`,
            description: `You've completed your goal for "${habit.name}".`,
        });
    }
  }, [progress, habit.goal, habit.name, habit.progress, toast]);

  return (
    <Card className="flex flex-col h-full transition-shadow duration-300 hover:shadow-lg dark:hover:shadow-primary/20">
      <CardHeader>
        <CardTitle className="font-headline text-xl">{habit.name}</CardTitle>
        <CardDescription className={cn("transition-colors", isCompleted && "text-accent font-semibold")}>
            {isCompleted ? "Completed for today!" : habit.insight}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        <div className="text-center">
            <span className="text-3xl font-bold text-primary">{progress}</span>
            <span className="text-muted-foreground"> / {habit.goal} {habit.unit}</span>
        </div>
        <SegmentedProgressBar value={progress} max={habit.goal} />
      </CardContent>
      <CardFooter className="flex justify-between items-center">
        <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={handleDecrement} disabled={progress === 0}>
                <Minus className="h-4 w-4" />
                <span className="sr-only">Decrement</span>
            </Button>
            <Button variant="outline" size="icon" onClick={handleIncrement} disabled={isCompleted}>
                <Plus className="h-4 w-4" />
                <span className="sr-only">Increment</span>
            </Button>
        </div>
        <Button variant="ghost" asChild>
          <Link href={`/habit/${habit.id}`}>Details</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
