'use client';

import { Home, Compass, Bell, MessageSquare, User, Settings, LogOut, Users, Bookmark, Store, Calendar, PlaySquare, Clock, Hash } from 'lucide-react';
import { auth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { useAppStore } from '@/lib/store';

export function Sidebar() {
  const { profile } = useAppStore();

  const navItems = [
    { icon: Compass, label: 'Explore' },
    { icon: Users, label: 'Communities' },
    { icon: Hash, label: 'Topics' },
    { icon: Bookmark, label: 'Saved Items' },
    { icon: Calendar, label: 'Events' },
  ];

  return (
    <div className="flex flex-col gap-2">
      {profile && (
        <button className="flex items-center gap-3 w-full p-2.5 rounded-xl hover:bg-white hover:shadow-sm transition-all group">
          <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden shrink-0 ring-2 ring-transparent group-hover:ring-primary/20 transition-all">
            {profile.photoURL ? (
              <img src={profile.photoURL} alt={profile.displayName} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground font-medium text-sm">
                {profile.displayName.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className="flex flex-col items-start">
            <span className="font-semibold text-[15px] text-foreground">{profile.displayName}</span>
            <span className="text-[12px] text-muted-foreground">View Profile</span>
          </div>
        </button>
      )}

      <div className="mt-4 mb-2 px-3">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Menu</h3>
      </div>

      {navItems.map((item) => (
        <button
          key={item.label}
          className="flex items-center gap-3 w-full p-2.5 rounded-xl text-muted-foreground hover:bg-white hover:text-primary hover:shadow-sm transition-all group"
        >
          <div className="w-8 h-8 rounded-lg bg-muted/50 group-hover:bg-primary/10 flex items-center justify-center transition-colors">
            <item.icon className="w-5 h-5" />
          </div>
          <span className="font-medium text-[14px]">{item.label}</span>
        </button>
      ))}

      <hr className="my-4 border-border" />

      <button 
        onClick={() => signOut(auth)}
        className="flex items-center gap-3 w-full p-2.5 rounded-xl text-muted-foreground hover:bg-red-50 hover:text-red-600 transition-all group"
      >
        <div className="w-8 h-8 rounded-lg bg-muted/50 group-hover:bg-red-100 flex items-center justify-center transition-colors">
          <LogOut className="w-5 h-5" />
        </div>
        <span className="font-medium text-[14px]">Log Out</span>
      </button>
    </div>
  );
}
