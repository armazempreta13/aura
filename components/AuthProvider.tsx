'use client';

import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/firebase';
import { useAppStore } from '@/lib/store';
import { handleFirestoreError, OperationType } from '@/lib/firebase-errors';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setUser, setProfile, setAuthReady } = useAppStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      
      if (firebaseUser) {
        try {
          // Fetch or create user profile
          const userRef = doc(db, 'users', firebaseUser.uid);
          const userSnap = await getDoc(userRef);
          
          if (userSnap.exists()) {
            setProfile(userSnap.data() as any);
          } else {
            // Create new profile
            const newProfile = {
              uid: firebaseUser.uid,
              email: firebaseUser.email || '',
              displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
              photoURL: firebaseUser.photoURL || '',
              interests: [],
              followersCount: 0,
              followingCount: 0,
              profileVisibility: 'public',
              allowMessagesFromEveryone: true,
              showOnlineStatus: true,
              emailNotifications: true,
              reduceMotion: false,
              largeText: false,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            };
            await setDoc(userRef, newProfile);
            setProfile(newProfile as any);
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `users/${firebaseUser.uid}`);
        }
      } else {
        setProfile(null);
      }
      
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, [setUser, setProfile, setAuthReady]);

  return <>{children}</>;
}
