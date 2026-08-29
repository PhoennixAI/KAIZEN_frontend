'use client';

import React from 'react';
import { X } from 'lucide-react';
import { useTheme } from 'next-themes';
import api from '@/lib/api';

interface AppearanceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AppearanceModal({
  isOpen,
  onClose,
}: AppearanceModalProps) {
  const { theme, setTheme } = useTheme();

  if (!isOpen) return null;

  const currentTheme = theme || 'light';

  const handleSelectTheme = async (selected: 'light' | 'dark' | 'grey') => {
    setTheme(selected);
    try {
      if (typeof window !== 'undefined' && localStorage.getItem('kaizen_access_token')) {
        await api.put('/users/me', { theme_preference: selected });
      }
    } catch (err) {
      console.error('Failed to sync theme preference globally:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-70 flex items-center justify-center p-4 bg-ink/50 dark:bg-black/70 backdrop-blur-xs animate-fadeIn">
      <div 
        className="w-full max-w-lg bg-white dark:bg-[#1A1F22] rounded-2xl border border-stone/50 dark:border-stone/20 shadow-2xl overflow-hidden flex flex-col animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-stone/30 dark:border-stone/15 flex items-center justify-between shrink-0">
          <h2 className="font-serif text-lg font-semibold text-ink dark:text-off-white">
            Appearance
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-stone/40 dark:border-stone/20 flex items-center justify-center text-ink-4 hover:text-ink dark:hover:text-white hover:bg-stone/10 dark:hover:bg-stone/5 transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* 3 Theme Options */}
          <div className="grid grid-cols-3 gap-3.5">
            
            {/* 1. Light Option */}
            <div
              onClick={() => handleSelectTheme('light')}
              className={`rounded-2xl p-4 bg-[#F8F7F3] dark:bg-[#252C30] flex flex-col items-center justify-center cursor-pointer transition-all duration-200 ${
                currentTheme === 'light'
                  ? 'border-2 border-[#ABA944] shadow-xs'
                  : 'border border-stone/40 dark:border-stone/20 hover:border-stone/70'
              }`}
            >
              {/* Preview Box */}
              <div className="w-20 h-11 rounded-xl bg-white border border-stone/30 shadow-2xs mb-3.5" />
              <span className="font-serif text-sm text-ink dark:text-off-white font-medium">
                Light
              </span>
            </div>

            {/* 2. Dark Option */}
            <div
              onClick={() => handleSelectTheme('dark')}
              className={`rounded-2xl p-4 bg-[#F8F7F3] dark:bg-[#252C30] flex flex-col items-center justify-center cursor-pointer transition-all duration-200 ${
                currentTheme === 'dark'
                  ? 'border-2 border-[#ABA944] shadow-xs'
                  : 'border border-stone/40 dark:border-stone/20 hover:border-stone/70'
              }`}
            >
              {/* Preview Box */}
              <div className="w-20 h-11 rounded-xl bg-[#181D1F] border border-stone/20 shadow-2xs mb-3.5" />
              <span className="font-serif text-sm text-ink dark:text-off-white font-medium">
                Dark
              </span>
            </div>

            {/* 3. Grey Option */}
            <div
              onClick={() => handleSelectTheme('grey')}
              className={`rounded-2xl p-4 bg-[#F8F7F3] dark:bg-[#252C30] flex flex-col items-center justify-center cursor-pointer transition-all duration-200 ${
                currentTheme === 'grey'
                  ? 'border-2 border-[#ABA944] shadow-xs'
                  : 'border border-stone/40 dark:border-stone/20 hover:border-stone/70'
              }`}
            >
              {/* Preview Box */}
              <div className="w-20 h-11 rounded-xl bg-[#7A878D] border border-stone/30 shadow-2xs mb-3.5" />
              <span className="font-serif text-sm text-ink dark:text-off-white font-medium">
                Grey
              </span>
            </div>

          </div>

          {/* Sync Preference Note */}
          <div className="pt-2 font-mono text-xs text-ink-4 leading-relaxed">
            Theme changes apply across all Kaizen OS screens. Your preference syncs to all devices.
          </div>
        </div>

      </div>
    </div>
  );
}
