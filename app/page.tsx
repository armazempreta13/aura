'use client';

import { useAppStore } from '@/lib/store';
import { Login } from '@/components/Login';
import { AppLayout } from '@/components/AppLayout';
import { Onboarding } from '@/components/Onboarding';

export default function Home() {
  const { user, profile, isAuthReady } = useAppStore();

  if (!isAuthReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  if (profile && (!profile.interests || profile.interests.length === 0)) {
    return <Onboarding />;
  }

  return <AppLayout />;
}
