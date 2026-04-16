'use client';

import { ReactNode } from 'react';
import { useAppStore } from '@/lib/store';
import { Login } from '@/components/Login';

export function RequireAuth({ children }: { children: ReactNode }) {
  const { profile, isAuthReady } = useAppStore();

  if (!isAuthReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!profile) {
    return <Login />;
  }

  return children;
}
