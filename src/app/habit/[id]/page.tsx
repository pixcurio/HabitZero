'use client';

import HabitDetail from "@/components/habits/habit-detail";
import { useDoc, useFirebase, useMemoFirebase } from "@/firebase";
import type { Habit, HabitTemplate } from "@/lib/types";
import { doc } from "firebase/firestore";
import { useParams, notFound } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";

export default function HabitDetailPage() {
    const params = useParams();
    const id = params.id as string;
    const { firestore, user, isUserLoading: isUserAuthLoading } = useFirebase();

    const habitRef = useMemoFirebase(() => {
        if (!firestore || !user || !id) return null;
        return doc(firestore, 'users', user.uid, 'habits', id);
    }, [firestore, user, id]);

    const { data: habit, isLoading: isHabitLoading } = useDoc<Habit>(habitRef);

    const templateRef = useMemoFirebase(() => {
        if (!firestore || !habit?.templateId) return null;
        return doc(firestore, 'habitTemplates', habit.templateId);
    }, [firestore, habit]);

    const { data: template, isLoading: isTemplateLoading } = useDoc<HabitTemplate>(templateRef);

    if (isUserAuthLoading || isHabitLoading) {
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

    if (!user || !habit) {
        notFound();
    }
    
    return <HabitDetail habit={habit} template={template || null} isTemplateLoading={isTemplateLoading} />;
}
