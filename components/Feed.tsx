'use client';

import { useEffect, useState } from 'react';
import { collection, query, orderBy, limit, onSnapshot, where } from 'firebase/firestore';
import { db } from '@/firebase';
import { PostCard } from './PostCard';
import { useAppStore } from '@/lib/store';
import { Sparkles } from 'lucide-react';

export function Feed({ userId }: { userId?: string }) {
  const { profile, focusMode, isAuthReady } = useAppStore();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthReady) return;

    // Fetch recent posts
    let q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(50));
    
    if (userId) {
      // Fetch without orderBy to avoid composite index requirement, sort client-side
      q = query(collection(db, 'posts'), where('authorId', '==', userId), limit(50));
    }
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      let fetchedPosts = snapshot.docs.map(doc => ({
        id: doc.id,
        ...(doc.data() as any)
      }));

      if (userId) {
        // Sort client-side for profile view
        fetchedPosts.sort((a, b) => {
          const dateA = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : 0;
          const dateB = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : 0;
          return dateB - dateA;
        });
      } else if (profile && profile.interests && profile.interests.length > 0) {
        fetchedPosts = fetchedPosts.map(post => {
          let score = 0;
          
          // Boost score if post content contains user interests
          profile.interests.forEach(interest => {
            if (post.content?.toLowerCase().includes(interest.toLowerCase())) {
              score += 10;
            }
            if (post.hashtags?.includes(interest)) {
              score += 15;
            }
          });

          // Boost score based on engagement
          score += (post.likesCount || 0) * 2;
          score += (post.commentsCount || 0) * 3;

          // Time decay (newer posts get a slight boost)
          const postDate = post.createdAt?.toDate ? post.createdAt.toDate() : new Date();
          const hoursOld = (Date.now() - postDate.getTime()) / (1000 * 60 * 60);
          score -= hoursOld * 0.5;

          return { ...post, relevanceScore: score };
        });

        // Sort by relevance score
        fetchedPosts.sort((a, b) => b.relevanceScore - a.relevanceScore);
      }

      setPosts(fetchedPosts);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching posts:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [profile, userId, isAuthReady]);

  if (loading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-secondary/20 rounded-3xl p-6 h-48 animate-pulse border border-border"></div>
        ))}
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>No posts yet. Be the first to share something!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {!focusMode && !userId && (
        <div className="flex items-center gap-2 text-sm font-medium text-primary bg-primary/10 px-4 py-2 rounded-full w-fit mb-4">
          <Sparkles className="w-4 h-4" />
          Feed sorted by Intelligent Interests
        </div>
      )}
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
