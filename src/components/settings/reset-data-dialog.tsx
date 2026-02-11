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
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { Habit } from '@/lib/types';

export default function ResetDataDialog() {
    const { toast } = useToast();
    const router = useRouter();
    const [isDeleting, setIsDeleting] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [, setHabits] = useLocalStorage<Habit[]>('habits', []);
    const [, setTemplates] = useLocalStorage('habit-templates', []);
    const [, setEvents] = useLocalStorage('habit-events', []);


    const handleReset = async () => {
        setIsDeleting(true);
        try {
            // Clear all data from local storage
            setHabits([]);
            setTemplates([]);
            setEvents([]);
            
            toast({
                title: "Data Reset Successful",
                description: "All your habit data has been permanently deleted.",
            });
            router.push('/');

        } catch (error) {
            console.error("Error resetting data:", error);
            toast({
                variant: "destructive",
                title: "Reset Failed",
                description: "Could not reset your data. Please try again.",
            });
        } finally {
            setIsDeleting(false);
            setIsOpen(false);
        }
    };

    return (
        <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
            <AlertDialogTrigger asChild>
                <Button variant="destructive">Reset All Data</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action is permanent and cannot be undone. All your habits, progress, and event logs will be deleted forever from this device.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleReset} disabled={isDeleting}>
                        {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {isDeleting ? "Deleting..." : "Yes, Delete Everything"}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
