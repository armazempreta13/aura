import { create } from 'zustand';
import { User as FirebaseUser } from 'firebase/auth';

interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  bio?: string;
  interests: string[];
  followersCount: number;
  followingCount: number;
  profileVisibility?: 'public' | 'private';
  allowMessagesFromEveryone?: boolean;
  showOnlineStatus?: boolean;
  emailNotifications?: boolean;
  reduceMotion?: boolean;
  largeText?: boolean;
}

interface AppState {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  isAuthReady: boolean;
  focusMode: boolean;
  setUser: (user: FirebaseUser | null) => void;
  setProfile: (profile: UserProfile | null) => void;
  setAuthReady: (ready: boolean) => void;
  toggleFocusMode: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  profile: null,
  isAuthReady: false,
  focusMode: false,
  setUser: (user) => set({ user }),
  setProfile: (profile) => set({ profile }),
  setAuthReady: (ready) => set({ isAuthReady: ready }),
  toggleFocusMode: () => set((state) => ({ focusMode: !state.focusMode })),
}));
