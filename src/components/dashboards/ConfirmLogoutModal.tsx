'use client';

import React from 'react';
import { LogOut } from 'lucide-react';

interface ConfirmLogoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ConfirmLogoutModal({
  isOpen,
  onClose,
  onConfirm,
}: ConfirmLogoutModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-80 flex items-center justify-center p-4 bg-ink/50 dark:bg-black/70 backdrop-blur-xs animate-fadeIn">
      <div 
        className="w-full max-w-sm bg-white dark:bg-[#1A1F22] rounded-3xl border border-stone/50 dark:border-stone/20 shadow-2xl p-6 text-center animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Pink Circle with Red Logout Icon */}
        <div className="w-14 h-14 rounded-full bg-[#FCE8E8] dark:bg-red-950/40 mx-auto flex items-center justify-center mb-4">
          <LogOut className="w-6 h-6 text-[#E05252]" />
        </div>

        {/* Title */}
        <h3 className="font-serif text-lg font-semibold text-ink dark:text-off-white mb-2">
          Do You Want To Sign out of Kaizen OS?
        </h3>

        {/* Subtitle */}
        <p className="font-serif text-xs text-ink-4 leading-relaxed max-w-xs mx-auto mb-6">
          You will be redirected to the login screen. any unsaved changes will be lost.
        </p>

        {/* Buttons */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 px-4 rounded-xl border border-stone/40 dark:border-stone/20 text-ink dark:text-off-white hover:bg-stone/10 dark:hover:bg-stone/5 font-serif text-sm font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#E05252] hover:bg-[#C93B3B] text-white font-serif text-sm font-medium transition-colors shadow-xs"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
