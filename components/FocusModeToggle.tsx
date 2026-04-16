'use client';

import { useAppStore } from '@/lib/store';

export function FocusModeToggle() {
  const { focusMode, toggleFocusMode } = useAppStore();

  return (
    <button
      onClick={toggleFocusMode}
      className={`px-3 py-1.5 rounded-md font-semibold text-[15px] transition-colors ${
        focusMode ? 'bg-primary/10 text-primary' : 'hover:bg-black/5 text-muted-foreground'
      }`}
    >
      {focusMode ? 'Exit Focus' : 'Focus Mode'}
    </button>
  );
}
