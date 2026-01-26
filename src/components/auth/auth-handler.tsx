'use client';

import { useAuth, useUser } from '@/firebase';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';
import { useEffect } from 'react';
import { doc, serverTimestamp } from 'firebase/firestore';
import { useFirestore } from '@/firebase/provider';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';


export default function AuthHandler({ children }: { children: React.ReactNode }) {
    const { user, isUserLoading } = useUser();
    const auth = useAuth();
    const firestore = useFirestore();

    useEffect(() => {
        if (!isUserLoading && !user) {
            initiateAnonymousSignIn(auth);
        }
    }, [isUserLoading, user, auth]);

    // When a new user signs in, create their user document in Firestore.
    useEffect(() => {
        if (user) {
            const userRef = doc(firestore, 'users', user.uid);
            // Using set with merge to create the document if it doesn't exist,
            // and to avoid overwriting data on subsequent logins.
            setDocumentNonBlocking(userRef, {
                displayName: user.displayName || 'Anonymous User',
                timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
                onboardingCompleted: false,
                createdAt: serverTimestamp(),
            }, { merge: true });
        }
    }, [user, firestore]);

    if (isUserLoading) {
        return (
             <div className="flex items-center justify-center h-screen">
                <p>Loading...</p>
            </div>
        );
    }

    return <>{children}</>;
}
