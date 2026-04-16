'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAppStore } from '@/lib/store';
import { TopNav } from '@/components/TopNav';
import { Settings, MapPin, Link as LinkIcon, Calendar, Image as ImageIcon, Heart, MessageSquare, CheckCircle, Briefcase, GraduationCap, Heart as HeartIcon } from 'lucide-react';
import { Feed } from '@/components/Feed';
import { CreatePost } from '@/components/CreatePost';
import { EditProfileModal } from '@/components/EditProfileModal';
import { FollowersList } from '@/components/FollowersList';
import { db } from '@/firebase';
import { doc, getDoc, collection, query, where, getDocs, onSnapshot, setDoc, deleteDoc, serverTimestamp, increment, updateDoc } from 'firebase/firestore';
import { format } from 'date-fns';
import { handleFirestoreError, OperationType } from '@/lib/firebase-errors';

export default function ProfilePage() {
  const params = useParams();
  const router = useRouter();
  const userId = params.id as string;
  const { profile: currentUser, isAuthReady } = useAppStore();
  
  const [viewedUser, setViewedUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('posts');
  const [isFollowing, setIsFollowing] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);
  const [postsCount, setPostsCount] = useState(0);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const isOwner = currentUser?.uid === userId;
  const isVIP = viewedUser?.displayName === 'Philippe Boechat';

  useEffect(() => {
    if (!userId || !isAuthReady) return;

    const fetchUser = async () => {
      try {
        const docRef = doc(db, 'users', userId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setViewedUser(data);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `users/${userId}`);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [userId, isAuthReady]);

  // Fetch photos and posts count
  useEffect(() => {
    if (!userId || !isAuthReady) return;
    const q = query(collection(db, 'posts'), where('authorId', '==', userId));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setPostsCount(snapshot.size);
      
      const fetchedPhotos: string[] = [];
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.imageUrl) fetchedPhotos.push(data.imageUrl);
      });
      setPhotos(fetchedPhotos.slice(0, 6)); // Get up to 6 photos
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'posts');
    });
    return () => unsubscribe();
  }, [userId, isAuthReady]);

  // Check follow status
  useEffect(() => {
    if (!currentUser || !userId || isOwner || !isAuthReady) return;
    const followRef = doc(db, 'follows', `${currentUser.uid}_${userId}`);
    const unsubscribe = onSnapshot(followRef, (doc) => {
      setIsFollowing(doc.exists());
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `follows/${currentUser.uid}_${userId}`);
    });
    return () => unsubscribe();
  }, [currentUser, userId, isOwner, isAuthReady]);

  const handleFollowToggle = async () => {
    if (!currentUser || !userId) return;
    const followRef = doc(db, 'follows', `${currentUser.uid}_${userId}`);
    const userRef = doc(db, 'users', userId);
    const currentUserRef = doc(db, 'users', currentUser.uid);

    try {
      if (isFollowing) {
        await deleteDoc(followRef);
        await updateDoc(userRef, { followersCount: increment(-1) });
        await updateDoc(currentUserRef, { followingCount: increment(-1) });
      } else {
        await setDoc(followRef, {
          followerId: currentUser.uid,
          followingId: userId,
          createdAt: serverTimestamp()
        });
        await updateDoc(userRef, { followersCount: increment(1) });
        await updateDoc(currentUserRef, { followingCount: increment(1) });

        // Create notification for follow
        await setDoc(doc(collection(db, 'notifications')), {
          userId: userId,
          actorId: currentUser.uid,
          actorName: currentUser.displayName,
          actorPhoto: currentUser.photoURL || '',
          type: 'follow',
          read: false,
          createdAt: serverTimestamp()
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'follows/notifications');
    }
  };

  const handleSaveProfile = (updatedData: any) => {
    setViewedUser({ ...viewedUser, ...updatedData });
    // Also update current user in store if it's the owner
    if (isOwner) {
      useAppStore.setState({ profile: { ...currentUser, ...updatedData } });
    }
  };

  const handleMessageClick = async () => {
    if (!currentUser || !userId) return;
    
    // Check if chat exists
    const q = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', currentUser.uid)
    );
    const snapshot = await getDocs(q);
    
    let existingChatId = null;
    snapshot.docs.forEach(doc => {
      const data = doc.data();
      if (data.participants.includes(userId)) {
        existingChatId = doc.id;
      }
    });

    if (existingChatId) {
      router.push(`/messages?chatId=${existingChatId}`);
    } else {
      // Create new chat
      const newChatRef = doc(collection(db, 'chats'));
      await setDoc(newChatRef, {
        participants: [currentUser.uid, userId],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      router.push(`/messages?chatId=${newChatRef.id}`);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>;
  }

  if (!viewedUser) {
    return <div className="min-h-screen bg-background flex items-center justify-center">User not found</div>;
  }

  return (
    <div className="min-h-screen bg-background pb-12">
      <TopNav />

      <main className="pt-[64px] flex flex-col items-center w-full">
        
        {/* Modern Header Section */}
        <div className="w-full max-w-[800px] mx-auto px-4 sm:px-6 pt-8 pb-4">
          <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-border/50 overflow-hidden relative">
            
            {/* Abstract Gradient Background or Cover Photo */}
            {viewedUser.coverURL ? (
              <div className="absolute top-0 left-0 right-0 h-[180px]">
                <img src={viewedUser.coverURL} alt="Cover" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/20"></div>
              </div>
            ) : (
              <div className={`absolute top-0 left-0 right-0 h-[180px] opacity-80 ${isVIP ? 'bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500' : 'bg-gradient-to-br from-primary/20 via-accent/20 to-purple-500/20'}`}>
                <div className="absolute inset-0 backdrop-blur-[100px]"></div>
              </div>
            )}

            <div className="relative pt-[100px] px-8 pb-8 flex flex-col items-center text-center">
              {/* Avatar */}
              <div className={`w-[140px] h-[140px] rounded-full border-4 border-white bg-gray-100 overflow-hidden shadow-xl mb-4 ring-4 ${isVIP ? 'ring-yellow-400/50' : 'ring-primary/5'}`}>
                {viewedUser.photoURL ? (
                  <img src={viewedUser.photoURL} alt={viewedUser.displayName || 'Profile'} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-primary font-bold text-5xl bg-gradient-to-br from-primary/10 to-accent/10">
                    {viewedUser.displayName?.charAt(0).toUpperCase() || 'U'}
                  </div>
                )}
              </div>

              {/* Name & Bio */}
              <h1 className="text-3xl font-extrabold text-foreground tracking-tight mb-2 flex items-center justify-center gap-2">
                {viewedUser.displayName}
                {isVIP && <CheckCircle className="w-6 h-6 text-blue-500 fill-blue-500/20" />}
              </h1>
              <p className="text-muted-foreground text-[15px] max-w-[400px] mb-6 leading-relaxed">
                {viewedUser.bio || 'Exploring the digital frontier. Passionate about design, technology, and building communities. 🚀'}
              </p>

              {/* Stats & Info */}
              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-[14px] text-muted-foreground mb-8">
                {viewedUser.location && (
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4" />
                    <span>{viewedUser.location}</span>
                  </div>
                )}
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  <span>Joined {viewedUser.createdAt ? format(viewedUser.createdAt.toDate ? viewedUser.createdAt.toDate() : new Date(viewedUser.createdAt), 'MMMM yyyy') : 'Recently'}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 w-full sm:w-auto">
                {!isOwner && (
                  <>
                    <button 
                      onClick={handleFollowToggle}
                      className={`flex-1 sm:flex-none px-8 py-2.5 rounded-full font-semibold text-[15px] transition-all shadow-sm ${
                        isFollowing 
                          ? 'bg-muted hover:bg-gray-200 text-foreground' 
                          : 'bg-primary hover:bg-primary/90 text-white hover:shadow-md hover:-translate-y-0.5'
                      }`}
                    >
                      {isFollowing ? 'Following' : 'Follow'}
                    </button>
                    <button 
                      onClick={handleMessageClick}
                      className="flex-1 sm:flex-none bg-muted hover:bg-gray-200 text-foreground px-8 py-2.5 rounded-full font-semibold text-[15px] transition-all"
                    >
                      Message
                    </button>
                  </>
                )}
                {isOwner && (
                  <button 
                    onClick={() => setIsEditModalOpen(true)}
                    className="flex-1 sm:flex-none bg-muted hover:bg-gray-200 text-foreground px-8 py-2.5 rounded-full font-semibold text-[15px] transition-all"
                  >
                    Edit Profile
                  </button>
                )}
                <button className="w-11 h-11 bg-muted hover:bg-gray-200 text-foreground rounded-full flex items-center justify-center transition-all">
                  <Settings className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Stats Bar */}
            <div className="grid grid-cols-3 border-t border-border/50 divide-x divide-border/50 bg-muted/10">
              <div className="py-4 text-center hover:bg-muted/30 transition-colors cursor-pointer">
                <div className="text-xl font-bold text-foreground">{viewedUser.followersCount || 0}</div>
                <div className="text-[13px] font-medium text-muted-foreground uppercase tracking-wider mt-0.5">Followers</div>
              </div>
              <div className="py-4 text-center hover:bg-muted/30 transition-colors cursor-pointer">
                <div className="text-xl font-bold text-foreground">{viewedUser.followingCount || 0}</div>
                <div className="text-[13px] font-medium text-muted-foreground uppercase tracking-wider mt-0.5">Following</div>
              </div>
              <div className="py-4 text-center hover:bg-muted/30 transition-colors cursor-pointer">
                <div className="text-xl font-bold text-foreground">{postsCount}</div>
                <div className="text-[13px] font-medium text-muted-foreground uppercase tracking-wider mt-0.5">Posts</div>
              </div>
            </div>
          </div>
        </div>

        {/* Modern Tab Navigation */}
        <div className="w-full max-w-[800px] mx-auto px-4 sm:px-6 mt-4 mb-6">
          <div className="flex items-center gap-2 p-1 bg-muted/50 rounded-2xl">
            {[
              { id: 'posts', label: 'Posts', icon: MessageSquare },
              { id: 'media', label: 'Media', icon: ImageIcon },
              { id: 'likes', label: 'Likes', icon: Heart },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-[14px] transition-all ${
                    isActive 
                      ? 'bg-white text-foreground shadow-sm' 
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-primary' : ''}`} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Area */}
        <div className="w-full max-w-[1000px] mx-auto px-4 flex flex-col lg:flex-row gap-6">
          
          {/* Left Column (Sidebar Info) */}
          <div className="w-full lg:w-[340px] flex flex-col gap-6 shrink-0">
            
            {/* Intro Card */}
            <div className="bg-white rounded-3xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-border/50 p-6">
              <h2 className="text-lg font-extrabold text-foreground mb-4">Intro</h2>
              
              <div className="flex flex-col gap-4 text-[14px] text-muted-foreground">
                {viewedUser.education && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary"><GraduationCap className="w-4 h-4" /></div>
                    <span>Studied at <strong className="text-foreground">{viewedUser.education}</strong></span>
                  </div>
                )}
                {viewedUser.work && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary"><Briefcase className="w-4 h-4" /></div>
                    <span>Works at <strong className="text-foreground">{viewedUser.work}</strong></span>
                  </div>
                )}
                {viewedUser.location && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary"><MapPin className="w-4 h-4" /></div>
                    <span>Lives in <strong className="text-foreground">{viewedUser.location}</strong></span>
                  </div>
                )}
                {viewedUser.relationship && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary"><HeartIcon className="w-4 h-4" /></div>
                    <span className="text-foreground font-medium">{viewedUser.relationship}</span>
                  </div>
                )}
                {!viewedUser.education && !viewedUser.work && !viewedUser.location && !viewedUser.relationship && (
                  <div className="text-center py-4 text-muted-foreground italic">No details provided yet.</div>
                )}
              </div>
              {isOwner && (
                <button 
                  onClick={() => setIsEditModalOpen(true)} 
                  className="w-full mt-6 bg-muted/50 hover:bg-muted text-foreground py-2.5 rounded-xl font-semibold text-[14px] transition-colors"
                >
                  Edit details
                </button>
              )}
            </div>

            {/* Photos Card */}
            <div className="bg-white rounded-3xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-border/50 p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-extrabold text-foreground">Photos</h2>
                {photos.length > 0 && <button className="text-primary hover:underline text-[14px] font-medium transition-colors">See all</button>}
              </div>
              {photos.length > 0 ? (
                <div className="grid grid-cols-3 gap-2 rounded-2xl overflow-hidden">
                  {photos.map((url, i) => (
                    <div key={i} className="aspect-square bg-muted hover:opacity-90 cursor-pointer transition-opacity">
                      <img src={url} alt="Photo" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-muted-foreground text-[14px]">No photos yet.</div>
              )}
            </div>

            {/* Friends Card */}
            <div className="bg-white rounded-3xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-border/50 p-6">
              <div className="flex justify-between items-center mb-1">
                <h2 className="text-lg font-extrabold text-foreground">Followers</h2>
              </div>
              <div className="text-[14px] text-muted-foreground mb-2">{viewedUser.followersCount || 0} followers</div>
              <FollowersList userId={userId} type="followers" />
            </div>

          </div>

          {/* Right Column (Feed) */}
          <div className="flex-1 flex flex-col gap-6">
            {activeTab === 'posts' && (
              <>
                {isOwner && <CreatePost />}
                <Feed userId={userId} />
              </>
            )}
            
            {activeTab === 'media' && (
              <div className="bg-white rounded-3xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-border/50 p-12 text-center">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <ImageIcon className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">No Media Yet</h3>
                <p className="text-muted-foreground text-[15px]">When you share photos and videos, they will appear here.</p>
              </div>
            )}

            {activeTab === 'likes' && (
              <div className="bg-white rounded-3xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-border/50 p-12 text-center">
                <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Heart className="w-8 h-8 text-red-500" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">Private Likes</h3>
                <p className="text-muted-foreground text-[15px]">Only you can see the posts you&apos;ve liked.</p>
              </div>
            )}
          </div>

        </div>

      </main>
      
      <EditProfileModal 
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        currentUserData={viewedUser}
        onSave={handleSaveProfile}
      />
    </div>
  );
}
