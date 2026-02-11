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
import { useFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { collection, query, getDocs, deleteDoc } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ResetDataDialog() {
    const { firestore, user } = useFirebase();
    const { toast } = useToast();
    const router = useRouter();
    const [isDeleting, setIsDeleting] = useState(false);
    const [isOpen, setIsOpen] = useState(false);

    const handleReset = async () => {
        if (!user || !firestore) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "You must be logged in to perform this action.",
            });
            return;
        }

        setIsDeleting(true);
        try {
            const habitsQuery = query(collection(firestore, 'users', user.uid, 'habits'));
            const habitsSnapshot = await getDocs(habitsQuery);

            for (const habitDoc of habitsSnapshot.docs) {
                // Delete events subcollection first
                const eventsQuery = query(collection(habitDoc.ref, 'events'));
                const eventsSnapshot = await getDocs(eventsQuery);
                const eventDeletes = eventsSnapshot.docs.map(doc => deleteDoc(doc.ref));
                await Promise.all(eventDeletes);
                
                // Then delete the habit document itself
                await deleteDoc(habitDoc.ref);
            }
            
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
                        This action is permanent and cannot be undone. All your habits, progress, and event logs will be deleted forever.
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
