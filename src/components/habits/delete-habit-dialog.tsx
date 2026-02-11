'use client';

import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useToast } from '@/hooks/use-toast';
import { Loader2, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useLocalStorage } from '@/hooks/use-local-storage';
import type { Habit, HabitEvent } from '@/lib/types';

export default function DeleteHabitDialog({ habit }: { habit: Habit }) {
    const { toast } = useToast();
    const router = useRouter();
    const [isDeleting, setIsDeleting] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [habits, setHabits] = useLocalStorage<Habit[]>('habits', []);
    const [events, setEvents] = useLocalStorage<HabitEvent[]>('habit-events', []);


    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            // Filter out the habit to be deleted
            const updatedHabits = habits.filter(h => h.id !== habit.id);
            setHabits(updatedHabits);

            // Filter out events associated with the deleted habit
            const updatedEvents = events.filter(e => e.habitId !== habit.id);
            setEvents(updatedEvents);
            
            toast({
                title: "Habit Deleted",
                description: `"${habit.name}" has been permanently deleted.`,
            });
            router.push('/');

        } catch (error) {
            console.error("Error deleting habit:", error);
            toast({
                variant: "destructive",
                title: "Deletion Failed",
                description: "Could not delete the habit. Please try again.",
            });
        } finally {
            setIsDeleting(false);
            setIsOpen(false);
        }
    };

    return (
        <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
            <AlertDialogTrigger asChild>
                <Button variant="destructive">
                    <Trash2 className="mr-2 h-4 w-4" /> Delete Habit
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action is permanent and cannot be undone. This habit and all its associated progress will be deleted forever.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} disabled={isDeleting} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {isDeleting ? "Deleting..." : "Yes, Delete Habit"}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
