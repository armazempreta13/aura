'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { Sidebar } from './Sidebar';
import { RightPanel } from './RightPanel';
import { Feed } from './Feed';
import { CreatePost } from './CreatePost';
import { TopNav } from './TopNav';

export function AppLayout() {
  const { focusMode } = useAppStore();

  return (
    <div className="min-h-screen bg-background">
      <TopNav />

      {/* Main Layout */}
      <div className="pt-[64px] flex justify-center w-full max-w-[1440px] mx-auto">
        {/* Left Sidebar */}
        {!focusMode && (
          <div className="hidden xl:block w-[280px] fixed left-[max(0px,calc((100vw-1440px)/2))] top-[64px] h-[calc(100vh-64px)] overflow-y-auto p-6">
            <Sidebar />
          </div>
        )}

        {/* Main Content */}
        <main className={`w-full max-w-[640px] mt-6 px-4 pb-12 transition-all duration-300 ${focusMode ? 'mx-auto' : ''}`}>
          <CreatePost />
          <Feed />
        </main>

        {/* Right Panel */}
        {!focusMode && (
          <div className="hidden lg:block w-[320px] fixed right-[max(0px,calc((100vw-1440px)/2))] top-[64px] h-[calc(100vh-64px)] overflow-y-auto p-6">
            <RightPanel />
          </div>
        )}
      </div>
    </div>
  );
}
