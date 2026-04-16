import { Suspense } from 'react';
import { MessagesContent } from '@/components/MessagesContent';

export const dynamic = 'force-dynamic';

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>}>
      <MessagesContent />
    </Suspense>
  );
}
