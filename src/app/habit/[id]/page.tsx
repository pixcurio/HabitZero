'use client';

import HabitDetail from "@/components/habits/habit-detail";
import type { Habit, HabitTemplate } from "@/lib/types";
import { useParams, notFound } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useEffect, useState } from "react";

export default function HabitDetailPage() {
    const params = useParams();
    const id = params.id as string;
    
    const [habits, setHabits] = useLocalStorage<Habit[]>('habits', []);
    const [templates, setTemplates] = useLocalStorage<HabitTemplate[]>('habit-templates', []);
    
    const [isLoading, setIsLoading] = useState(true);
    
    const habit = habits.find(h => h.id === id) || null;
    const template = habit ? templates.find(t => t.id === habit.templateId) || null : null;

    useEffect(() => {
        const timer = setTimeout(() => setIsLoading(false), 300);
        return () => clearTimeout(timer);
    }, []);


    if (isLoading) {
        return (
            <div className="space-y-8">
                <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <Skeleton className="h-9 w-64 mb-2" />
                        <Skeleton className="h-5 w-96" />
                    </div>
                    <div className="flex gap-2">
                        <Skeleton className="h-10 w-24" />
                        <Skeleton className="h-10 w-24" />
                    </div>
                </header>
                <div className="space-y-6">
                    <Skeleton className="h-60" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Skeleton className="h-60" />
                        <Skeleton className="h-60" />
                    </div>
                    <Skeleton className="h-80" />
                </div>
            </div>
        );
    }

    if (!habit) {
        notFound();
    }
    
    return <HabitDetail habit={habit} template={template || null} />;
}
