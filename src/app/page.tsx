'use client';

import HabitCard from "@/components/habits/habit-card";
import type { Habit } from "@/lib/types";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useEffect, useState } from "react";

export default function Home() {
  const [habits, setHabits] = useLocalStorage<Habit[]>('habits', []);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading for better UX, even though local storage is synchronous
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-card rounded-lg border shadow-sm p-6 space-y-4">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <div className="pt-4 space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-3 w-full" />
                </div>
                <div className="pt-4 flex justify-between">
                  <Skeleton className="h-10 w-24" />
                  <Skeleton className="h-10 w-20" />
                </div>
            </div>
        ))}
      </div>
    );
  }

  if (!habits || habits.length === 0) {
    return (
        <div className="text-center py-20">
            <h2 className="text-2xl font-heading mb-2">Ready to build a better you?</h2>
            <p className="text-muted-foreground mb-6">Start by creating your first habit. It's the first step on a new journey.</p>
            <Button asChild size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Link href="/habit/new">
                    <PlusCircle className="mr-2 h-5 w-5" />
                    Create Your First Habit
                </Link>
            </Button>
        </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {habits.map((habit) => (
        <HabitCard key={habit.id} habit={habit} />
      ))}
    </div>
  );
}
