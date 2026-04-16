'use client';

import { Search, Home, Compass, Users, Bookmark, MessageCircle } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { FocusModeToggle } from './FocusModeToggle';
import { NotificationsDropdown } from './NotificationsDropdown';
import { ProfileDropdown } from './ProfileDropdown';
import { Logo } from './Logo';
import Link from 'next/link';

export function TopNav() {
  const { profile } = useAppStore();

  return (
    <header className="fixed top-0 left-0 right-0 h-[64px] bg-white/80 backdrop-blur-lg border-b border-border z-50 flex items-center justify-between px-6 transition-all duration-300">
      {/* Left: Logo & Search */}
      <div className="flex items-center gap-4 w-[280px]">
        <Link href="/">
          <Logo className="h-9" />
        </Link>
        <div className="relative hidden md:block group">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
            <Search className="w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          </div>
          <input 
            type="text" 
            placeholder="Explore Aura..." 
            className="bg-muted/50 hover:bg-muted focus:bg-white border border-transparent focus:border-primary/30 rounded-full py-2 pl-10 pr-4 text-[14px] focus:outline-none focus:ring-4 focus:ring-primary/10 w-[240px] transition-all duration-300" 
          />
        </div>
      </div>
      
      {/* Center: Nav Icons */}
      <div className="hidden md:flex items-center justify-center gap-2 flex-1 max-w-[500px]">
        <Link href="/" className="flex-1 h-[44px] flex items-center justify-center text-primary bg-primary/10 rounded-xl transition-colors">
          <Home className="w-6 h-6" />
        </Link>
        <button className="flex-1 h-[44px] flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground rounded-xl transition-colors">
          <Compass className="w-6 h-6" />
        </button>
        <button className="flex-1 h-[44px] flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground rounded-xl transition-colors">
          <Users className="w-6 h-6" />
        </button>
        <button className="flex-1 h-[44px] flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground rounded-xl transition-colors">
          <Bookmark className="w-6 h-6" />
        </button>
      </div>

      {/* Right: Profile & Actions */}
      <div className="flex items-center justify-end gap-3 w-[280px]">
        <FocusModeToggle />
        <div className="flex items-center gap-2">
          <Link href="/messages" className="w-10 h-10 rounded-full bg-muted/50 hover:bg-muted flex items-center justify-center text-foreground transition-colors">
            <MessageCircle className="w-5 h-5" />
          </Link>
          <NotificationsDropdown />
        </div>
        <ProfileDropdown />
      </div>
    </header>
  );
}
