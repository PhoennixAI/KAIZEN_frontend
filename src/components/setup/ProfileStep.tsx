import React, { useState, useRef, useEffect } from 'react';
import api from '@/lib/api';

interface ProfileStepProps {
  onNext: () => void;
}

export default function ProfileStep({ onNext }: ProfileStepProps) {
  const [user, setUser] = useState<any>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get('/auth/me');
        if (res.data?.data?.user) {
          setUser(res.data.data.user);
          setFirstName(res.data.data.user.first_name || '');
          setLastName(res.data.data.user.last_name || '');
          const rawAvatar = res.data.data.user.avatar_url || null;
          if (rawAvatar) {
            const baseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api').replace('/api', '').replace(/\/$/, '');
            setAvatarUrl(rawAvatar.startsWith('http') ? rawAvatar : `${baseUrl}${rawAvatar}`);
          } else {
            setAvatarUrl(null);
          }
        }
      } catch (err) {
        console.error('Failed to fetch user info', err);
      }
    };
    fetchUser();
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('avatar', file);

    try {
      const res = await api.post('/users/me/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data?.success) {
        // Construct full URL since backend serves from /uploads
        const baseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api').replace('/api', '').replace(/\/$/, '');
        setAvatarUrl(`${baseUrl}${res.data.avatar_url}`);
      }
    } catch (err) {
      console.error('Upload failed', err);
    } finally {
      setIsUploading(false);
    }
  };

  const initials = user ? `${user.first_name?.[0] || ''}${user.last_name?.[0] || ''}`.toUpperCase() : 'VW';

  const handleContinue = async () => {
    try {
      await api.put('/users/me', { first_name: firstName, last_name: lastName });
    } catch (err) {
      console.error('Failed to update name', err);
    }
    onNext();
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 w-full">
      <h1 className="text-3xl sm:text-4xl font-light mb-2">Set up your profile</h1>
      <p className="text-slate-light text-base sm:text-lg mb-8 max-w-[550px] leading-relaxed">
        Choose how you'll appear across KAIZEN OS. Your name and email are pre-filled from your invite.
      </p>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 mb-8">
        <div className="w-20 h-20 rounded-full bg-[#EAE8E2] border border-slate/10 flex items-center justify-center text-olive-dark font-mono text-xl tracking-widest shadow-inner overflow-hidden shrink-0">
          {avatarUrl ? (
            <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
          ) : (
            initials
          )}
        </div>
        <div>
          <span className="input-label block mb-1">Photo or Initials</span>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="h-9 px-4 border border-slate/20 rounded-md text-xs font-mono uppercase tracking-wider text-slate-dark dark:text-slate-light hover:bg-white dark:hover:bg-ink-2 transition-colors bg-[#F7F6F2] dark:bg-ink-2 shadow-xs mb-1.5 disabled:opacity-50"
          >
            {isUploading ? 'Uploading...' : 'Upload Photo'}
          </button>
          <p className="text-[11px] text-slate/60 font-mono">Initials used if no photo uploaded</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 mb-6">
        <div>
          <label className="input-label">First Name</label>
          <input 
            type="text" 
            className="input-field w-full shadow-xs bg-white dark:bg-[#1C2124] border-olive/30 focus:border-olive" 
            value={firstName}
            onChange={e => setFirstName(e.target.value)}
          />
        </div>
        <div>
          <label className="input-label">Last Name</label>
          <input 
            type="text" 
            className="input-field w-full shadow-xs bg-white dark:bg-[#1C2124] border-olive/30 focus:border-olive" 
            value={lastName}
            onChange={e => setLastName(e.target.value)}
          />
        </div>
      </div>

      <div className="mb-6">
        <label className="input-label">Email</label>
        <input 
          type="email" 
          className="input-field w-full bg-slate-100 dark:bg-ink-2 opacity-60 cursor-not-allowed" 
          value={user?.email || ''}
          disabled
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 mb-6">
        <div>
          <label className="input-label">Job Title</label>
          <input 
            type="text" 
            className="input-field w-full bg-slate-100 dark:bg-ink-2 opacity-60 cursor-not-allowed" 
            value={user?.job_title || ''}
            disabled
          />
        </div>
        <div>
          <label className="input-label">Department</label>
          <input 
            type="text" 
            className="input-field w-full bg-slate-100 dark:bg-ink-2 opacity-60 cursor-not-allowed" 
            value={user?.department || ''}
            disabled
          />
        </div>
      </div>

      <div className="mb-10">
        <label className="input-label">Timezone — Auto-detected</label>
        <select className="input-field w-full appearance-none bg-white dark:bg-[#1C2124] shadow-xs pr-10 cursor-pointer">
          <option>Europe / London (GMT+1)</option>
          <option>America / New York (EST)</option>
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-4 sm:gap-6 border-t border-slate/10 pt-6 mt-10">
        <button 
          onClick={handleContinue}
          className="btn-primary px-8 w-full sm:w-auto justify-center"
        >
          Continue <span>→</span>
        </button>
        <button 
          onClick={onNext}
          className="text-slate hover:text-slate-dark dark:hover:text-slate-light font-body text-sm sm:text-base italic transition-colors text-center w-full sm:w-auto"
        >
          Skip for now
        </button>
      </div>
    </div>
  );
}
