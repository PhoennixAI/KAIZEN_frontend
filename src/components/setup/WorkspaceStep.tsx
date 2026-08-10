import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { useTheme } from 'next-themes';

interface WorkspaceStepProps {
  onNext: () => void;
  onBack: () => void;
  info?: any;
  profileWorkingHours?: string;
}

const STATUS_PRESETS = [
  { id: 'meeting', text: 'In a meeting', emoji: '🗓️', duration: '1 hour' },
  { id: 'commuting', text: 'Commuting', emoji: '🚌', duration: '30 minutes' },
  { id: 'sick', text: 'Off sick', emoji: '🤒', duration: 'Today' },
  { id: 'holiday', text: 'On holiday', emoji: '🌴', duration: 'Don’t clear' },
  { id: 'remote', text: 'Working remotely', emoji: '🏡', duration: 'Today' },
];

export default function WorkspaceStep({ onNext, onBack, info, profileWorkingHours }: WorkspaceStepProps) {
  const { setTheme } = useTheme();
  const [user, setUser] = useState<any>(null);
  const [preferredName, setPreferredName] = useState('');
  const [appearance, setAppearance] = useState('light');
  const [statusMessage, setStatusMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/auth/me').then(res => {
      const userData = res.data?.data;
      if (userData) {
        setUser(userData);
        setPreferredName(userData.preferred_name || userData.first_name || '');
        
        const prefTheme = userData.theme_preference || 'light';
        setAppearance(prefTheme);
        setTheme(prefTheme);
        
        const rawStatus = userData.status_message;
        const statusVal = typeof rawStatus === 'string' ? rawStatus : (rawStatus?.id || rawStatus?.text || '');
        setStatusMessage(statusVal);
      }
    }).catch(err => console.error('Failed to load user', err));
  }, []);

  const handleContinue = async () => {
    setLoading(true);
    try {
      await api.put('/users/me', {
        preferred_name: preferredName,
        theme_preference: appearance,
        status_message: statusMessage
      });
      onNext();
    } catch (err) {
      console.error('Failed to update workspace prefs', err);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 w-full">
      <h1 className="text-3xl sm:text-4xl font-light mb-2">Your workspace</h1>
      <p className="text-slate-light text-base sm:text-lg mb-6 max-w-[550px] leading-relaxed">
        Set your preferred name, appearance, and working hours. These can be changed any time in Settings.
      </p>

      {info?.text && (
        <div className="bg-olive/10 border border-olive/20 rounded-lg p-4 mb-8 text-sm text-ink-2 leading-relaxed">
          {info.text}
        </div>
      )}

      <div className="mb-7">
        <label className="input-label">Preferred Name (How you'd like to be greeted)</label>
        <input 
          type="text" 
          className="input-field w-full shadow-xs bg-white dark:bg-[#1C2124] border-olive/30 focus:border-olive" 
          value={preferredName}
          onChange={e => setPreferredName(e.target.value)}
          placeholder="e.g. Valerie"
        />
      </div>

      <div className="mb-7">
        <label className="input-label">Appearance</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className={`flex items-center justify-between p-4 rounded-lg border cursor-pointer shadow-xs transition-colors ${appearance === 'light' ? 'border-olive bg-[#EAE8E2]/30 dark:bg-olive/10' : 'border-olive/30 hover:bg-slate/5 bg-white dark:bg-[#1C2124]'}`}>
            <div className="flex items-center gap-3">
              <div className="w-8 h-6 bg-white rounded border border-slate/10 shadow-xs"></div>
              <span className="text-sm font-mono tracking-wide">Light</span>
            </div>
            <input type="radio" name="appearance" value="light" className="hidden" checked={appearance === 'light'} onChange={() => { setAppearance('light'); setTheme('light'); }} />
            <div className={`w-4 h-4 rounded-full border-2 transition-colors ${appearance === 'light' ? 'bg-olive border-white shadow-xs' : 'border-slate/30'}`}></div>
          </label>
          <label className={`flex items-center justify-between p-4 rounded-lg border cursor-pointer shadow-xs transition-colors ${appearance === 'dark' ? 'border-olive bg-slate/5 dark:bg-olive/10' : 'border-slate/10 hover:bg-slate/5 bg-white dark:bg-[#1C2124]'}`}>
            <div className="flex items-center gap-3">
              <div className="w-8 h-6 bg-ink rounded shadow-xs"></div>
              <span className="text-sm font-mono tracking-wide">Dark</span>
            </div>
            <input type="radio" name="appearance" value="dark" className="hidden" checked={appearance === 'dark'} onChange={() => { setAppearance('dark'); setTheme('dark'); }} />
            <div className={`w-4 h-4 rounded-full border-2 transition-colors ${appearance === 'dark' ? 'bg-olive border-white shadow-xs' : 'border-slate/30'}`}></div>
          </label>
        </div>
      </div>

      <div className="mb-7">
        <label className="input-label">Working Hours (Set by Admin)</label>
        <input 
          type="text" 
          className="input-field w-full shadow-xs border-olive/30 opacity-60 cursor-not-allowed bg-slate-100 dark:bg-ink-2" 
          value={user?.working_hours || profileWorkingHours || '9:00 AM - 5:00 PM'} 
          readOnly 
        />
      </div>

      <div className="mb-10">
        <label className="input-label">Status Message — Optional</label>
        <div className="relative">
          <select 
            className="input-field w-full appearance-none shadow-xs cursor-pointer border-olive/30 focus:border-olive bg-white dark:bg-[#1C2124]"
            value={statusMessage}
            onChange={e => setStatusMessage(e.target.value)}
          >
            <option value="">Select a status...</option>
            {STATUS_PRESETS.map(preset => (
              <option key={preset.id} value={preset.id}>
                {preset.emoji} {preset.text} ({preset.duration})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 sm:gap-4 border-t border-slate/10 pt-6 mt-10">
        <button 
          onClick={handleContinue}
          disabled={loading}
          className="btn-primary px-8 w-full sm:w-auto justify-center disabled:opacity-50"
        >
          {loading ? 'Saving...' : <>Continue <span>→</span></>}
        </button>
        <button 
          onClick={onBack}
          className="h-10 px-6 rounded-full border border-slate/20 text-slate dark:text-slate-light text-xs font-mono tracking-widest uppercase hover:bg-white dark:hover:bg-ink-2 hover:border-slate/40 transition-all shadow-xs bg-[#F7F6F2] dark:bg-ink-2 w-full sm:w-auto justify-center flex items-center"
        >
          Back
        </button>
      </div>
    </div>
  );
}
