'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { toast } from '@/lib/toast';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user?: {
    first_name?: string;
    last_name?: string;
    email?: string;
    avatar_url?: string | null;
  };
}

export function SettingsModal({
  isOpen,
  onClose,
  user,
}: SettingsModalProps) {
  const [pushNotifs, setPushNotifs] = useState(true);
  const [emailDigest, setEmailDigest] = useState(false);
  const [soundAlerts, setSoundAlerts] = useState(true);

  if (!isOpen) return null;

  const displayName = user?.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : 'Valerie Wilcox';
  const displayEmail = user?.email ? user.email.toUpperCase() : 'VALERIE@PHOENNIXAI.COM';
  const avatarSrc = user?.avatar_url || '/avatars/valerie.jpg';

  const handleUploadPhoto = () => {
    toast.info('Upload Photo', 'Photo picker opened.');
  };

  return (
    <div className="fixed inset-0 z-70 flex items-center justify-center p-4 bg-ink/50 dark:bg-black/70 backdrop-blur-xs animate-fadeIn">
      <div 
        className="w-full max-w-lg bg-white dark:bg-[#1A1F22] rounded-2xl border border-stone/50 dark:border-stone/20 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-stone/30 dark:border-stone/15 flex items-center justify-between shrink-0">
          <h2 className="font-serif text-lg font-semibold text-ink dark:text-off-white">
            Settings
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-stone/40 dark:border-stone/20 flex items-center justify-center text-ink-4 hover:text-ink dark:hover:text-white hover:bg-stone/10 dark:hover:bg-stone/5 transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          
          {/* User Profile Header */}
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-slate-dark text-white overflow-hidden shrink-0 border-2 border-white dark:border-ink shadow-sm relative">
              <img
                src={avatarSrc}
                alt={displayName}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
            <div>
              <h3 className="font-serif text-base font-semibold text-ink dark:text-off-white">
                {displayName}
              </h3>
              <p className="font-mono text-[11px] text-ink-4 uppercase tracking-wider mt-0.5">
                {displayEmail}
              </p>
              <button
                type="button"
                onClick={handleUploadPhoto}
                className="font-mono text-[10px] text-ink-4 hover:text-ink dark:hover:text-off-white transition-colors mt-0.5"
              >
                Upload photo
              </button>
            </div>
          </div>

          {/* Section: NOTIFICATIONS */}
          <div className="space-y-4 pt-2">
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#9BA4A7] dark:text-ink-4 font-bold">
              NOTIFICATIONS
            </div>

            <div className="space-y-3 font-serif text-sm text-ink dark:text-off-white">
              {/* Push notifications */}
              <div className="flex items-center justify-between">
                <span>Push notifications</span>
                <button
                  type="button"
                  onClick={() => setPushNotifs(!pushNotifs)}
                  className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                    pushNotifs ? 'bg-[#556970]' : 'bg-[#E5E4DC] dark:bg-stone/20'
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      pushNotifs ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Email digest */}
              <div className="flex items-center justify-between">
                <span>Email digest</span>
                <button
                  type="button"
                  onClick={() => setEmailDigest(!emailDigest)}
                  className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                    emailDigest ? 'bg-[#556970]' : 'bg-[#E5E4DC] dark:bg-stone/20'
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      emailDigest ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Sound alerts */}
              <div className="flex items-center justify-between">
                <span>Sound alerts</span>
                <button
                  type="button"
                  onClick={() => setSoundAlerts(!soundAlerts)}
                  className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                    soundAlerts ? 'bg-[#556970]' : 'bg-[#E5E4DC] dark:bg-stone/20'
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      soundAlerts ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Section: WORKSPACE */}
          <div className="space-y-4 pt-2">
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#9BA4A7] dark:text-ink-4 font-bold">
              WORKSPACE
            </div>

            <div className="space-y-3 font-serif text-sm">
              <div className="flex items-center justify-between">
                <span className="text-ink dark:text-off-white">Workspace name</span>
                <span className="font-mono text-xs text-ink-4">PhoennixAI</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-ink dark:text-off-white">Default view</span>
                <span className="font-mono text-xs text-ink-4">Home dashboard</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-ink dark:text-off-white">Timezone</span>
                <span className="font-mono text-xs text-ink-4">GMT+1 (London)</span>
              </div>
            </div>
          </div>

          {/* Section: INTEGRATIONS */}
          <div className="space-y-4 pt-2">
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#9BA4A7] dark:text-ink-4 font-bold">
              INTEGRATIONS
            </div>

            <div className="space-y-3 font-serif text-sm">
              <div className="flex items-center justify-between">
                <span className="text-ink dark:text-off-white">Google Calendar</span>
                <span className="font-mono text-xs text-[#47B881] font-medium">Connected</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-ink dark:text-off-white">Zoom</span>
                <span className="font-mono text-xs text-[#47B881] font-medium">Connected</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-ink dark:text-off-white">Slack</span>
                <span className="font-mono text-xs text-ink-4">Not connected</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
