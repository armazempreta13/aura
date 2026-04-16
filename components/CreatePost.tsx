'use client';

import { useState, useRef } from 'react';
import { Image as ImageIcon, Video, Hash, Globe, Users, Lock, Sparkles, X, Upload, Loader2 } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { db, storage } from '@/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firebase-errors';

export function CreatePost() {
  const { profile } = useAppStore();
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [showImageInput, setShowImageInput] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (file: File) => {
    if (!profile) return;
    
    // Check if it's an image or video
    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/');
    
    if (!isImage && !isVideo) {
      alert('Please upload an image or video file.');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    const storageRef = ref(storage, `posts/${profile.uid}/${Date.now()}_${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on('state_changed', 
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setUploadProgress(progress);
      }, 
      (error) => {
        console.error('Upload error details:', {
          code: error.code,
          message: error.message,
          name: error.name,
          serverResponse: error.serverResponse
        });
        setIsUploading(false);
        alert(`Upload failed: ${error.message}. Please check your connection and try again.`);
      }, 
      async () => {
        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
        setImageUrl(downloadURL);
        setIsUploading(false);
        setShowImageInput(false);
      }
    );
  };

  const onFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0]);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async () => {
    if ((!content.trim() && !imageUrl.trim()) || !profile || isSubmitting || isUploading) return;
    
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'posts'), {
        authorId: profile.uid,
        authorName: profile.displayName || 'Anonymous',
        authorPhoto: profile.photoURL || '',
        content,
        imageUrl: imageUrl.trim() || null,
        visibility: 'public',
        likesCount: 0,
        commentsCount: 0,
        sharesCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setContent('');
      setImageUrl('');
      setShowImageInput(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'posts');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div 
      className={`bg-white rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] p-5 mb-6 border transition-all duration-200 ${isDragging ? 'border-primary border-2 bg-primary/5 scale-[1.01]' : 'border-border/50'}`}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <div className="flex gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden shrink-0 ring-2 ring-transparent">
          {profile?.photoURL ? (
            <img src={profile.photoURL} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground font-medium">
              {profile?.displayName?.charAt(0).toUpperCase() || 'U'}
            </div>
          )}
        </div>
        <div className="flex-1 flex flex-col gap-2">
          <div className="bg-muted/50 rounded-2xl px-4 py-2.5 flex items-center cursor-text hover:bg-muted transition-colors border border-transparent focus-within:border-primary/30 focus-within:bg-white focus-within:ring-4 focus-within:ring-primary/5">
            <textarea 
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={`Share your thoughts, ${profile?.displayName?.split(' ')[0] || 'User'}...`}
              className="bg-transparent w-full focus:outline-none text-[15px] text-foreground placeholder:text-muted-foreground resize-none min-h-[40px]"
              rows={content.split('\n').length}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
            />
          </div>
          
          {isUploading && (
            <div className="mt-2 p-4 bg-muted/30 rounded-xl border border-border/50 flex flex-col gap-2">
              <div className="flex items-center justify-between text-sm font-medium text-foreground">
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  Uploading...
                </div>
                <span>{Math.round(uploadProgress)}%</span>
              </div>
              <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-300" 
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
            </div>
          )}

          {showImageInput && !isUploading && (
            <div className="mt-2 flex flex-col gap-3 p-4 bg-muted/30 rounded-xl border border-dashed border-border animate-in fade-in slide-in-from-top-2">
              <div className="flex items-center justify-between">
                <h4 className="text-[13px] font-bold text-foreground">Add Photo/Video</h4>
                <button onClick={() => setShowImageInput(false)} className="text-muted-foreground hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              </div>
              
              <div className="flex flex-col gap-3">
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center justify-center py-8 border-2 border-dashed border-border/50 rounded-xl bg-white hover:bg-primary/5 hover:border-primary/30 cursor-pointer transition-all group"
                >
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-2 group-hover:scale-110 transition-transform">
                    <Upload className="w-6 h-6" />
                  </div>
                  <p className="text-[14px] font-semibold text-foreground">Click to upload or drag and drop</p>
                  <p className="text-[12px] text-muted-foreground mt-1">Images and videos supported</p>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={onFileSelect} 
                    className="hidden" 
                    accept="image/*,video/*"
                  />
                </div>
                
                <div className="relative flex items-center">
                  <div className="flex-1 h-px bg-border/50"></div>
                  <span className="px-3 text-[12px] text-muted-foreground font-medium">OR</span>
                  <div className="flex-1 h-px bg-border/50"></div>
                </div>

                <input 
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Paste an image URL here..."
                  className="w-full bg-white border border-border/50 rounded-xl px-3 py-2 text-[14px] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                />
              </div>
            </div>
          )}
          
          {imageUrl && !isUploading && (
            <div className="mt-2 relative rounded-xl overflow-hidden border border-border/50 group">
              <img src={imageUrl} alt="Preview" className="w-full h-full object-cover max-h-[400px]" onError={(e) => (e.currentTarget.style.display = 'none')} />
              <button 
                onClick={() => setImageUrl('')}
                className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 hover:bg-black/70 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>
      
      <div className="flex items-center justify-between pt-2 border-t border-border/50 mt-2">
        <div className="flex gap-1">
          <button 
            onClick={() => setShowImageInput(!showImageInput)}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl font-medium text-[14px] transition-colors ${showImageInput || imageUrl ? 'bg-primary/10 text-primary' : 'hover:bg-primary/5 text-muted-foreground hover:text-primary'}`}
          >
            <ImageIcon className="w-5 h-5" /> <span className="hidden sm:inline">Photo/Video</span>
          </button>
          <button className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-accent/5 text-muted-foreground hover:text-accent font-medium text-[14px] transition-colors">
            <Video className="w-5 h-5" /> <span className="hidden sm:inline">Live</span>
          </button>
          <button className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-orange-500/5 text-muted-foreground hover:text-orange-500 font-medium text-[14px] transition-colors">
            <Sparkles className="w-5 h-5" /> <span className="hidden sm:inline">Activity</span>
          </button>
        </div>
        
        <button 
          onClick={handleSubmit} 
          disabled={(!content.trim() && !imageUrl.trim()) || isSubmitting || isUploading} 
          className="bg-primary text-white px-8 py-2 rounded-xl font-bold text-[14px] hover:bg-primary/90 transition-all disabled:opacity-50 shadow-lg shadow-primary/20"
        >
          {isSubmitting ? 'Posting...' : 'Post'}
        </button>
      </div>
      
      {isDragging && (
        <div className="absolute inset-0 z-10 bg-primary/10 backdrop-blur-[2px] rounded-2xl flex items-center justify-center pointer-events-none border-4 border-dashed border-primary animate-in fade-in duration-200">
          <div className="bg-white p-6 rounded-3xl shadow-2xl flex flex-col items-center gap-3">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <Upload className="w-8 h-8 animate-bounce" />
            </div>
            <p className="text-xl font-bold text-foreground">Drop to upload</p>
          </div>
        </div>
      )}
    </div>
  );
}
