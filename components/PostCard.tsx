'use client';

import { useState, useEffect } from 'react';
import { Heart, MessageCircle, Share2, MoreHorizontal, Globe, Users, Lock, Bookmark, Trash2, ThumbsUp, CheckCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useAppStore } from '@/lib/store';
import { db } from '@/firebase';
import { collection, query, where, onSnapshot, doc, setDoc, deleteDoc, updateDoc, increment, addDoc, serverTimestamp, orderBy } from 'firebase/firestore';

const REACTIONS = [
  { id: 'like', icon: '👍', label: 'Like', color: 'text-primary', bgColor: 'bg-primary/10' },
  { id: 'love', icon: '❤️', label: 'Love', color: 'text-red-500', bgColor: 'bg-red-500/10' },
  { id: 'insightful', icon: '💡', label: 'Insightful', color: 'text-yellow-500', bgColor: 'bg-yellow-500/10' },
  { id: 'funny', icon: '😂', label: 'Funny', color: 'text-orange-500', bgColor: 'bg-orange-500/10' },
];

import { Lightbox } from './Lightbox';
import Link from 'next/link';

export function PostCard({ post }: { post: any }) {
  const { profile } = useAppStore();
  const [userReaction, setUserReaction] = useState<string | null>(null);
  const [commentReactions, setCommentReactions] = useState<Record<string, string>>({});
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [replyingTo, setReplyingTo] = useState<{id: string, name: string} | null>(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const date = post.createdAt?.toDate ? post.createdAt.toDate() : new Date();

  // Listen for all likes by this user on this post (including comments)
  useEffect(() => {
    if (!profile || !post.id) return;
    
    const q = query(
      collection(db, 'likes'),
      where('postId', '==', post.id),
      where('userId', '==', profile.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      let pReaction = null;
      const cReactions: Record<string, string> = {};
      
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.commentId) {
          cReactions[data.commentId] = data.type;
        } else {
          pReaction = data.type;
        }
      });
      
      setUserReaction(pReaction);
      setCommentReactions(cReactions);
    });

    return () => unsubscribe();
  }, [profile, post.id]);

  // Listen for comments when section is open
  useEffect(() => {
    if (!showComments || !post.id) return;

    const q = query(
      collection(db, 'comments'),
      where('postId', '==', post.id),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const commentsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setComments(commentsData);
    });

    return () => unsubscribe();
  }, [showComments, post.id]);

  const handlePostReaction = async (type: string) => {
    if (!profile || !post.id) return;

    const postRef = doc(db, 'posts', post.id);
    const likeRef = doc(db, 'likes', `${post.id}_${profile.uid}`);

    try {
      const updateData: any = {};
      // Heal legacy data to pass strict security rules
      if (!post.visibility) updateData.visibility = 'public';
      if (post.commentsCount === undefined) updateData.commentsCount = 0;
      if (post.sharesCount === undefined) updateData.sharesCount = 0;
      if (post.likesCount === undefined) updateData.likesCount = 0;
      if (!post.authorName) updateData.authorName = 'Anonymous';

      if (userReaction === type) {
        // Remove reaction
        await deleteDoc(likeRef);
        updateData.likesCount = increment(-1);
        updateData[`reactionCounts.${type}`] = increment(-1);
        await updateDoc(postRef, updateData);
      } else {
        // Add or change reaction
        await setDoc(likeRef, {
          postId: post.id,
          userId: profile.uid,
          type: type,
          createdAt: serverTimestamp()
        });
        if (!userReaction) {
          updateData.likesCount = increment(1);
        } else {
          updateData[`reactionCounts.${userReaction}`] = increment(-1);
        }
        updateData[`reactionCounts.${type}`] = increment(1);
        
        if (Object.keys(updateData).length > 0) {
          await updateDoc(postRef, updateData);
        }

        // Create notification for like
        if (post.authorId !== profile.uid) {
          addDoc(collection(db, 'notifications'), {
            userId: post.authorId,
            actorId: profile.uid,
            actorName: profile.displayName,
            actorPhoto: profile.photoURL || '',
            type: 'like',
            postId: post.id,
            read: false,
            createdAt: serverTimestamp()
          });
        }
      }
    } catch (error: any) {
      console.error('Error toggling reaction:', error);
      alert(`Failed to react: ${error.message}`);
    }
  };

  const handleCommentReaction = async (commentId: string, type: string, currentReaction: string | null, currentLikesCount: number = 0) => {
    if (!profile || !post.id) return;

    const commentRef = doc(db, 'comments', commentId);
    const likeRef = doc(db, 'likes', `${post.id}_${commentId}_${profile.uid}`);

    try {
      const updateData: any = {};
      if (currentLikesCount === undefined) updateData.likesCount = 0;

      if (currentReaction === type) {
        // Remove reaction
        await deleteDoc(likeRef);
        updateData.likesCount = increment(-1);
        updateData[`reactionCounts.${type}`] = increment(-1);
        await updateDoc(commentRef, updateData);
      } else {
        // Add or change reaction
        await setDoc(likeRef, {
          postId: post.id,
          commentId: commentId,
          userId: profile.uid,
          type: type,
          createdAt: serverTimestamp()
        });
        if (!currentReaction) {
          updateData.likesCount = increment(1);
        } else {
          updateData[`reactionCounts.${currentReaction}`] = increment(-1);
        }
        updateData[`reactionCounts.${type}`] = increment(1);
        
        if (Object.keys(updateData).length > 0) {
          await updateDoc(commentRef, updateData);
        }
      }
    } catch (error: any) {
      console.error('Error toggling comment reaction:', error);
      alert(`Failed to react: ${error.message}`);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !post.id || !newComment.trim() || isSubmittingComment) return;

    setIsSubmittingComment(true);
    try {
      await addDoc(collection(db, 'comments'), {
        postId: post.id,
        authorId: profile.uid,
        authorName: profile.displayName || 'User',
        authorPhoto: profile.photoURL || '',
        content: newComment.trim(),
        likesCount: 0,
        replyToId: replyingTo?.id || null,
        replyToName: replyingTo?.name || null,
        createdAt: serverTimestamp()
      });
      
      const updateData: any = {
        commentsCount: increment(1)
      };
      // Heal legacy data
      if (!post.visibility) updateData.visibility = 'public';
      if (post.likesCount === undefined) updateData.likesCount = 0;
      if (post.sharesCount === undefined) updateData.sharesCount = 0;
      if (!post.authorName) updateData.authorName = 'Anonymous';

      await updateDoc(doc(db, 'posts', post.id), updateData);
      setNewComment('');

      // Create notification for comment
      if (post.authorId !== profile.uid) {
        addDoc(collection(db, 'notifications'), {
          userId: post.authorId,
          actorId: profile.uid,
          actorName: profile.displayName,
          actorPhoto: profile.photoURL || '',
          type: 'comment',
          postId: post.id,
          read: false,
          createdAt: serverTimestamp()
        });
      }
    } catch (error: any) {
      console.error('Error adding comment:', error);
      alert(`Failed to add comment: ${error.message}`);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleDeletePost = async () => {
    if (!profile || post.authorId !== profile.uid) return;
    
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await deleteDoc(doc(db, 'posts', post.id));
      } catch (error: any) {
        console.error('Error deleting post:', error);
        alert(`Failed to delete post: ${error.message}`);
      }
    }
  };

  const activePostReaction = REACTIONS.find(r => r.id === userReaction);

  const getTopReactions = (reactionCounts: Record<string, number> | undefined) => {
    if (!reactionCounts) return [];
    return Object.entries(reactionCounts)
      .filter(([_, count]) => count > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([id]) => REACTIONS.find(r => r.id === id))
      .filter(Boolean);
  };

  return (
    <div className="bg-white rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] mb-6 border border-border/50 overflow-hidden">
      <div className="p-5 pb-3">
        <div className="flex justify-between items-start mb-4">
          <div className="flex gap-3 items-center">
            <Link href={`/profile/${post.authorId}`} className="w-11 h-11 rounded-full bg-gray-200 overflow-hidden shrink-0 ring-2 ring-transparent hover:ring-primary/30 transition-all">
              {post.authorPhoto ? (
                <img src={post.authorPhoto} alt={post.authorName} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground font-medium text-sm">
                  {post.authorName?.charAt(0).toUpperCase() || 'U'}
                </div>
              )}
            </Link>
            <div className="flex flex-col">
              <Link href={`/profile/${post.authorId}`} className="font-semibold text-[15px] text-foreground hover:text-primary transition-colors cursor-pointer leading-tight flex items-center gap-1">
                {post.authorName}
                {post.authorName === 'Philippe Boechat' && <CheckCircle className="w-4 h-4 text-blue-500 fill-blue-500/20" />}
              </Link>
              <div className="flex items-center gap-1.5 text-[12px] text-muted-foreground mt-0.5">
                <span className="hover:underline cursor-pointer">{formatDistanceToNow(date, { addSuffix: true })}</span>
                <span>·</span>
                {post.visibility === 'public' ? <Globe className="w-3 h-3" /> : post.visibility === 'friends' ? <Users className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
              </div>
            </div>
          </div>
          
          <div className="relative">
            <button 
              onClick={() => setShowMenu(!showMenu)}
              className="w-8 h-8 rounded-full hover:bg-muted flex items-center justify-center text-muted-foreground transition-colors"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>
            
            {showMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)}></div>
                <div className="absolute right-0 mt-1 w-48 bg-white rounded-xl shadow-lg border border-border/50 z-20 overflow-hidden py-1">
                  {profile?.uid === post.authorId ? (
                    <button 
                      onClick={handleDeletePost}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" /> Delete Post
                    </button>
                  ) : (
                    <div className="px-4 py-2 text-sm text-muted-foreground">No actions available</div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
        
        <p className="text-[15px] text-foreground mb-2 whitespace-pre-wrap leading-relaxed">
          {post.content}
        </p>
      </div>
      
      {post.imageUrl && (
        <div 
          className="w-full bg-muted/30 cursor-pointer overflow-hidden group"
          onClick={() => setIsLightboxOpen(true)}
        >
          <img 
            src={post.imageUrl} 
            alt="Post content" 
            className="w-full object-cover max-h-[500px] group-hover:scale-[1.02] transition-transform duration-500" 
          />
        </div>
      )}

      <Lightbox 
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        imageUrl={post.imageUrl}
        authorName={post.authorName}
        authorPhoto={post.authorPhoto}
        content={post.content}
        likesCount={post.likesCount}
        commentsCount={post.commentsCount}
      />

      <div className="px-5 py-3">
        <div className="flex justify-between text-[13px] text-muted-foreground pb-3 mb-2 border-b border-border/50">
          <div className="flex items-center gap-1.5 cursor-pointer hover:text-primary transition-colors">
            {getTopReactions(post.reactionCounts).length > 0 ? (
              <div className="flex -space-x-1">
                {getTopReactions(post.reactionCounts).map((r, i) => (
                  <div key={r?.id} style={{ zIndex: 30 - i * 10 }} className={`w-5 h-5 rounded-full ${r?.bgColor} flex items-center justify-center text-[11px] ring-2 ring-white relative`}>
                    {r?.icon}
                  </div>
                ))}
              </div>
            ) : (
              <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <Heart className="w-3 h-3 fill-current" />
              </div>
            )}
            <span className="font-medium">{post.likesCount || 0}</span>
          </div>
          <div className="flex gap-4 font-medium">
            <span 
              className="cursor-pointer hover:text-foreground transition-colors"
              onClick={() => setShowComments(!showComments)}
            >
              {post.commentsCount || 0} Comments
            </span>
            <span className="cursor-pointer hover:text-foreground transition-colors">{post.sharesCount || 0} Shares</span>
          </div>
        </div>
        
        <div className="flex justify-between pt-1">
          <div className="flex gap-2">
            <div className="relative group">
              {/* Reaction Popover */}
              <div className="absolute bottom-full left-0 pb-2 hidden group-hover:block z-50">
                <div className="bg-white border border-border/50 shadow-lg rounded-full px-2 py-1 flex gap-1 animate-in fade-in slide-in-from-bottom-2 duration-200">
                  {REACTIONS.map(r => (
                    <button
                      key={r.id}
                      onClick={(e) => { e.stopPropagation(); handlePostReaction(r.id); }}
                      className="w-10 h-10 hover:scale-125 transition-transform origin-bottom flex items-center justify-center text-2xl"
                      title={r.label}
                    >
                      {r.icon}
                    </button>
                  ))}
                </div>
              </div>
              
              <button 
                onClick={() => activePostReaction ? handlePostReaction(activePostReaction.id) : handlePostReaction('like')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-[14px] transition-colors ${
                  activePostReaction ? `${activePostReaction.color} ${activePostReaction.bgColor}` : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                {activePostReaction ? (
                  <span className="text-lg leading-none">{activePostReaction.icon}</span>
                ) : (
                  <ThumbsUp className="w-5 h-5" />
                )}
                {activePostReaction ? activePostReaction.label : 'Like'}
              </button>
            </div>

            <button 
              onClick={() => setShowComments(!showComments)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground font-medium text-[14px] transition-colors"
            >
              <MessageCircle className="w-5 h-5" /> Comment
            </button>
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-2 px-4 py-2 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground font-medium text-[14px] transition-colors">
              <Share2 className="w-5 h-5" /> Share
            </button>
            <button className="w-10 h-10 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors">
              <Bookmark className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="px-5 pb-4 pt-2 bg-muted/10 border-t border-border/50">
          {/* Comment List */}
          <div className="flex flex-col gap-3 mb-4 max-h-[300px] overflow-y-auto">
            {comments.length === 0 ? (
              <div className="text-center text-sm text-muted-foreground py-4">No comments yet. Be the first!</div>
            ) : (
              comments.map(comment => {
                const cReactionId = commentReactions[comment.id];
                const cActiveReaction = REACTIONS.find(r => r.id === cReactionId);

                return (
                  <div key={comment.id} className={`flex gap-2 ${comment.replyToId ? 'ml-10 mt-1' : ''}`}>
                    <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden shrink-0 mt-1">
                      {comment.authorPhoto ? (
                        <img src={comment.authorPhoto} alt={comment.authorName} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground font-medium text-xs">
                          {comment.authorName?.charAt(0).toUpperCase() || 'U'}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col">
                      <div className="bg-white border border-border/50 rounded-2xl rounded-tl-sm px-3 py-2 shadow-sm relative">
                        <div className="font-semibold text-[13px] text-foreground leading-tight">{comment.authorName}</div>
                        {comment.replyToName && (
                          <div className="text-[12px] text-primary font-medium mt-0.5">@{comment.replyToName}</div>
                        )}
                        <div className="text-[14px] text-foreground mt-0.5">{comment.content}</div>
                        
                        {/* Comment Reaction Badge */}
                        {(comment.likesCount > 0 || cActiveReaction) && (
                          <div className="absolute -bottom-2 -right-2 bg-white border border-border/50 shadow-sm rounded-full px-1.5 py-0.5 flex items-center gap-1 text-[11px] font-medium z-10">
                            <div className="flex -space-x-1">
                              {getTopReactions(comment.reactionCounts).length > 0 ? (
                                getTopReactions(comment.reactionCounts).map((r, i) => (
                                  <span key={r?.id} style={{ zIndex: 30 - i * 10 }} className="text-[10px] leading-none relative">{r?.icon}</span>
                                ))
                              ) : (
                                <span>{cActiveReaction ? cActiveReaction.icon : '👍'}</span>
                              )}
                            </div>
                            {comment.likesCount > 0 && <span>{comment.likesCount}</span>}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex gap-3 text-[12px] text-muted-foreground ml-2 mt-1 font-medium items-center">
                        <div className="relative group">
                          {/* Comment Reaction Popover */}
                          <div className="absolute bottom-full left-0 pb-1 hidden group-hover:block z-50">
                            <div className="bg-white border border-border/50 shadow-lg rounded-full px-1 py-0.5 flex gap-1 animate-in fade-in slide-in-from-bottom-2 duration-200">
                              {REACTIONS.map(r => (
                                <button
                                  key={r.id}
                                  onClick={(e) => { e.stopPropagation(); handleCommentReaction(comment.id, r.id, cReactionId, comment.likesCount); }}
                                  className="w-8 h-8 hover:scale-125 transition-transform origin-bottom flex items-center justify-center text-xl"
                                  title={r.label}
                                >
                                  {r.icon}
                                </button>
                              ))}
                            </div>
                          </div>
                          <span 
                            onClick={() => cActiveReaction ? handleCommentReaction(comment.id, cActiveReaction.id, cReactionId, comment.likesCount) : handleCommentReaction(comment.id, 'like', cReactionId, comment.likesCount)}
                            className={`cursor-pointer transition-colors ${cActiveReaction ? cActiveReaction.color : 'hover:text-foreground'}`}
                          >
                            {cActiveReaction ? cActiveReaction.label : 'Like'}
                          </span>
                        </div>
                        
                        <span 
                          className="hover:text-foreground cursor-pointer"
                          onClick={() => setReplyingTo({ id: comment.id, name: comment.authorName })}
                        >
                          Reply
                        </span>
                        <span className="font-normal">{comment.createdAt?.toDate ? formatDistanceToNow(comment.createdAt.toDate(), { addSuffix: true }) : 'Just now'}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Add Comment Input */}
          <div className="flex flex-col gap-2 mt-2">
            {replyingTo && (
              <div className="flex items-center justify-between bg-muted/50 px-3 py-1.5 rounded-lg text-[13px] text-muted-foreground ml-10">
                <span>Replying to <span className="font-semibold text-foreground">{replyingTo.name}</span></span>
                <button onClick={() => setReplyingTo(null)} className="hover:text-foreground">✕</button>
              </div>
            )}
            <div className="flex gap-2">
              <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden shrink-0">
                {profile?.photoURL ? (
                  <img src={profile.photoURL} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground font-medium text-xs">
                    {profile?.displayName?.charAt(0).toUpperCase() || 'U'}
                  </div>
                )}
              </div>
              <form onSubmit={handleCommentSubmit} className="flex-1 flex items-center bg-white rounded-full px-3 py-1 border border-border/50 focus-within:border-primary/30 shadow-sm transition-colors">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder={replyingTo ? "Write a reply..." : "Write a comment..."}
                  className="flex-1 bg-transparent text-[14px] focus:outline-none py-1.5"
                />
                <button 
                  type="submit" 
                  disabled={!newComment.trim() || isSubmittingComment}
                  className="text-primary font-semibold text-sm disabled:opacity-50 px-2"
                >
                  Post
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
