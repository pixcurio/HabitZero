'use client';

import HabitDetail from "@/components/habits/habit-detail";
import { useDoc, useFirebase, useMemoFirebase } from "@/firebase";
import type { Habit } from "@/lib/types";
import { doc } from "firebase/firestore";
import { useParams, notFound } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";

export default function HabitDetailPage() {
    const params = useParams();
    const id = params.id as string;
    const { firestore, user } = useFirebase();

    const habitRef = useMemoFirebase(() => {
        if (!firestore || !user || !id) return null;
        return doc(firestore, 'users', user.uid, 'habits', id);
    }, [firestore, user, id]);

    const { data: habit, isLoading } = useDoc<Habit>(habitRef);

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
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Skeleton className="md:col-span-1 h-60" />
                    <Skeleton className="md:col-span-2 h-80" />
                </div>
            </div>
        );
    }

    if (!habit) {
        notFound();
    }
    
    return <HabitDetail habit={habit} />;
}
