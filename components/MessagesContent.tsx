'use client';

import { useState, useEffect, useRef } from 'react';
import { useAppStore } from '@/lib/store';
import { db } from '@/firebase';
import { collection, query, where, orderBy, onSnapshot, doc, setDoc, addDoc, serverTimestamp, getDocs, updateDoc } from 'firebase/firestore';
import { TopNav } from '@/components/TopNav';
import { Send, Search, MessageCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useRouter, useSearchParams } from 'next/navigation';
import { handleFirestoreError, OperationType } from '@/lib/firebase-errors';

export function MessagesContent() {
  const { profile } = useAppStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialChatId = searchParams.get('chatId');

  const [chats, setChats] = useState<any[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(initialChatId);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loadingChats, setLoadingChats] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch chats
  useEffect(() => {
    if (!profile?.uid) return;

    const q = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', profile.uid),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const chatsData = await Promise.all(snapshot.docs.map(async (chatDoc) => {
        const data = chatDoc.data();
        const otherUserId = data.participants.find((id: string) => id !== profile.uid);
        
        // Fetch other user's details
        let otherUser = { displayName: 'Unknown User', photoURL: '' };
        if (otherUserId) {
          try {
            const userDoc = await getDocs(query(collection(db, 'users'), where('uid', '==', otherUserId)));
            if (!userDoc.empty) {
              otherUser = userDoc.docs[0].data() as any;
            }
          } catch (error) {
            handleFirestoreError(error, OperationType.GET, 'users');
          }
        }

        return {
          id: chatDoc.id,
          ...data,
          otherUser
        };
      }));
      
      setChats(chatsData);
      setLoadingChats(false);
      
      if (!activeChatId && chatsData.length > 0 && !initialChatId) {
        setActiveChatId(chatsData[0].id);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'chats');
    });

    return () => unsubscribe();
  }, [profile?.uid, activeChatId, initialChatId]);

  // Fetch active chat messages
  useEffect(() => {
    if (!activeChatId || !profile?.uid) return;

    const q = query(
      collection(db, 'messages'),
      where('chatId', '==', activeChatId),
      where('participants', 'array-contains', profile.uid),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'messages');
    });

    return () => unsubscribe();
  }, [activeChatId, profile?.uid]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.uid || !activeChatId || !newMessage.trim()) return;

    const text = newMessage.trim();
    setNewMessage('');

    try {
      const activeChat = chats.find(c => c.id === activeChatId);
      if (!activeChat) return;

      await addDoc(collection(db, 'messages'), {
        chatId: activeChatId,
        senderId: profile.uid,
        participants: activeChat.participants,
        text: text,
        createdAt: serverTimestamp()
      });

      await updateDoc(doc(db, 'chats', activeChatId), {
        lastMessage: text,
        lastMessageTime: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'messages/chats');
    }
  };

  if (!profile) return null;

  const activeChat = chats.find(c => c.id === activeChatId);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <TopNav />
      
      <main className="flex-1 pt-[80px] sm:pt-[88px] px-4 sm:px-6 pb-4 sm:pb-6 flex justify-center w-full">
        <div className="w-full max-w-[1200px] bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-border/50 overflow-hidden flex h-[calc(100vh-120px)]">
          
          {/* Sidebar */}
          <div className={`w-full md:w-[320px] lg:w-[380px] border-r border-border/50 flex flex-col ${activeChatId ? 'hidden md:flex' : 'flex'}`}>
            <div className="p-4 border-b border-border/50">
              <h1 className="text-2xl font-extrabold text-foreground mb-4">Messages</h1>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input 
                  type="text" 
                  placeholder="Search messages..." 
                  className="w-full bg-muted/50 border border-transparent focus:border-primary/30 rounded-xl py-2 pl-9 pr-4 text-[14px] focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all"
                />
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto">
              {loadingChats ? (
                <div className="p-8 text-center text-muted-foreground">Loading chats...</div>
              ) : chats.length > 0 ? (
                chats.map(chat => (
                  <div 
                    key={chat.id}
                    onClick={() => setActiveChatId(chat.id)}
                    className={`p-4 flex items-center gap-3 cursor-pointer transition-colors border-b border-border/10 ${activeChatId === chat.id ? 'bg-primary/5' : 'hover:bg-muted/30'}`}
                  >
                    <div className="w-12 h-12 rounded-full bg-gray-200 overflow-hidden shrink-0">
                      {chat.otherUser?.photoURL ? (
                        <img src={chat.otherUser.photoURL} alt={chat.otherUser.displayName} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground font-medium">
                          {chat.otherUser?.displayName?.charAt(0).toUpperCase() || 'U'}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline mb-0.5">
                        <h3 className="font-semibold text-[15px] text-foreground truncate pr-2">{chat.otherUser?.displayName}</h3>
                        <span className="text-[12px] text-muted-foreground shrink-0">
                          {chat.lastMessageTime ? formatDistanceToNow(chat.lastMessageTime.toDate ? chat.lastMessageTime.toDate() : new Date(chat.lastMessageTime), { addSuffix: false }).replace('about ', '') : ''}
                        </span>
                      </div>
                      <p className="text-[14px] text-muted-foreground truncate">
                        {chat.lastMessage || 'No messages yet'}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-muted-foreground flex flex-col items-center">
                  <MessageCircle className="w-12 h-12 mb-3 opacity-20" />
                  <p>No messages yet.</p>
                  <p className="text-[14px] mt-1">Start a conversation from someone&apos;s profile!</p>
                </div>
              )}
            </div>
          </div>

          {/* Chat Window */}
          <div className={`flex-1 flex flex-col bg-gray-50/50 ${!activeChatId ? 'hidden md:flex' : 'flex'}`}>
            {activeChat ? (
              <>
                {/* Chat Header */}
                <div className="h-[72px] border-b border-border/50 bg-white px-6 flex items-center gap-3 shrink-0">
                  <button 
                    onClick={() => setActiveChatId(null)}
                    className="md:hidden w-10 h-10 rounded-full hover:bg-muted flex items-center justify-center -ml-2 mr-1"
                  >
                    ←
                  </button>
                  <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden shrink-0">
                    {activeChat.otherUser?.photoURL ? (
                      <img src={activeChat.otherUser.photoURL} alt={activeChat.otherUser.displayName} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground font-medium">
                        {activeChat.otherUser?.displayName?.charAt(0).toUpperCase() || 'U'}
                      </div>
                    )}
                  </div>
                  <div>
                    <h2 className="font-bold text-[16px] text-foreground leading-tight">{activeChat.otherUser?.displayName}</h2>
                    <span className="text-[12px] text-green-500 font-medium">Active now</span>
                  </div>
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
                  {messages.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
                      <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                        <MessageCircle className="w-8 h-8 text-muted-foreground/50" />
                      </div>
                      <p>No messages yet. Say hi!</p>
                    </div>
                  ) : (
                    messages.map((msg, i) => {
                      const isMe = msg.senderId === profile.uid;
                      const showAvatar = !isMe && (i === messages.length - 1 || messages[i + 1]?.senderId !== msg.senderId);
                      const msgDate = msg.createdAt?.toDate ? msg.createdAt.toDate() : new Date();
                      const timeString = formatDistanceToNow(msgDate, { addSuffix: true });
                      
                      return (
                        <div key={msg.id} className={`flex gap-2 max-w-[75%] ${isMe ? 'self-end' : 'self-start'} group`}>
                          {!isMe && (
                            <div className="w-8 h-8 shrink-0 flex items-end">
                              {showAvatar && (
                                <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden">
                                  {activeChat.otherUser?.photoURL ? (
                                    <img src={activeChat.otherUser.photoURL} alt="" className="w-full h-full object-cover" />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center text-[10px] font-medium">
                                      {activeChat.otherUser?.displayName?.charAt(0).toUpperCase() || 'U'}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                          <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                            <div className={`px-4 py-2.5 rounded-2xl text-[15px] ${
                              isMe 
                                ? 'bg-primary text-white rounded-br-sm' 
                                : 'bg-white border border-border/50 text-foreground rounded-bl-sm shadow-sm'
                            }`}>
                              {msg.text}
                            </div>
                            <span className="text-[11px] text-muted-foreground mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              {timeString}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 bg-white border-t border-border/50 shrink-0">
                  <form onSubmit={handleSendMessage} className="flex items-end gap-2">
                    <div className="flex-1 bg-muted/50 border border-transparent focus-within:border-primary/30 rounded-2xl transition-all relative">
                      <textarea 
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage(e);
                          }
                        }}
                        placeholder="Type a message..." 
                        className="w-full bg-transparent py-3 px-5 text-[15px] focus:outline-none resize-none max-h-[120px] min-h-[48px]"
                        rows={1}
                        style={{ height: 'auto' }}
                        ref={(el) => {
                          if (el) {
                            el.style.height = 'auto';
                            el.style.height = Math.min(el.scrollHeight, 120) + 'px';
                          }
                        }}
                      />
                    </div>
                    <button 
                      type="submit"
                      disabled={!newMessage.trim()}
                      className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0 mb-0.5"
                    >
                      <Send className="w-5 h-5 ml-1" />
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
                <div className="w-20 h-20 bg-white rounded-full shadow-sm border border-border/50 flex items-center justify-center mb-4">
                  <MessageCircle className="w-10 h-10 text-primary/40" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">Your Messages</h3>
                <p>Select a chat to start messaging.</p>
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}
