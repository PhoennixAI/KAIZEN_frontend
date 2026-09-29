'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';

interface FilingAssistedModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (preference: { mode: 'manual' | 'assisted' | 'auto'; inboxSound: boolean; notificationBell: boolean }) => void;
}

export function FilingAssistedModal({ isOpen, onClose, onSave }: FilingAssistedModalProps) {
  const [mode, setMode] = useState<'manual' | 'assisted' | 'auto'>('assisted');
  const [inboxSound, setInboxSound] = useState(false);
  const [notificationBell, setNotificationBell] = useState(false);

  if (!isOpen) return null;

  const handleDone = () => {
    onSave?.({ mode, inboxSound, notificationBell });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-xl bg-white dark:bg-[#1A1F22] rounded-2xl shadow-2xl border border-stone/40 dark:border-stone/20 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 pb-4 flex items-start justify-between border-b border-stone/20 dark:border-stone/10">
          <div>
            <span className="font-mono text-xs text-[#ABA944] tracking-wide block mb-1">
              Personal filing preference
            </span>
            <h2 className="font-display text-2xl sm:text-3xl text-ink dark:text-off-white font-bold tracking-tight">
              Choose how agents assist
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl border border-stone/40 dark:border-stone/20 flex items-center justify-center text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone/10 transition-colors shrink-0 ml-4"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6">
          <p className="font-serif text-sm text-ink-4 dark:text-stone/70 leading-relaxed">
            This is a personal workspace setting. It changes suggestions and indexing behaviour; it does not grant agents authority to move work, send messages, or change owners.
          </p>

          {/* 3 Radio Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Manual */}
            <div
              onClick={() => setMode('manual')}
              className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                mode === 'manual'
                  ? 'bg-[#EBEBE5] dark:bg-[#2A3135] border-[#556970] ring-1 ring-[#556970]'
                  : 'bg-white dark:bg-[#15191B] border-stone/40 dark:border-stone/20 hover:border-stone/60'
              }`}
            >
              <div className="flex items-start gap-2.5 mb-2">
                <div className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                  mode === 'manual' ? 'border-[#1F2426] dark:border-white' : 'border-stone/60'
                }`}>
                  {mode === 'manual' && <div className="w-2 h-2 rounded-full bg-[#1F2426] dark:bg-white" />}
                </div>
                <div>
                  <h3 className="font-serif text-sm font-semibold text-ink dark:text-off-white">Manual</h3>
                </div>
              </div>
              <p className="font-serif text-[11px] text-ink-4 dark:text-stone/60 leading-normal pl-6.5">
                No agent placement suggestion. You tag and choose P.A.R.A yourself.
              </p>
            </div>

            {/* Assisted */}
            <div
              onClick={() => setMode('assisted')}
              className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                mode === 'assisted'
                  ? 'bg-[#EBEBE5] dark:bg-[#2A3135] border-[#556970] ring-1 ring-[#556970]'
                  : 'bg-white dark:bg-[#15191B] border-stone/40 dark:border-stone/20 hover:border-stone/60'
              }`}
            >
              <div className="flex items-start gap-2.5 mb-2">
                <div className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                  mode === 'assisted' ? 'border-[#1F2426] dark:border-white' : 'border-stone/60'
                }`}>
                  {mode === 'assisted' && <div className="w-2 h-2 rounded-full bg-[#1F2426] dark:bg-white" />}
                </div>
                <div>
                  <h3 className="font-serif text-sm font-semibold text-ink dark:text-off-white">Assisted</h3>
                </div>
              </div>
              <p className="font-serif text-[11px] text-ink-4 dark:text-stone/60 leading-normal pl-6.5">
                Scout recommends tags and placements, you approve each route
              </p>
            </div>

            {/* Auto - Index */}
            <div
              onClick={() => setMode('auto')}
              className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                mode === 'auto'
                  ? 'bg-[#EBEBE5] dark:bg-[#2A3135] border-[#556970] ring-1 ring-[#556970]'
                  : 'bg-white dark:bg-[#15191B] border-stone/40 dark:border-stone/20 hover:border-stone/60'
              }`}
            >
              <div className="flex items-start gap-2.5 mb-2">
                <div className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                  mode === 'auto' ? 'border-[#1F2426] dark:border-white' : 'border-stone/60'
                }`}>
                  {mode === 'auto' && <div className="w-2 h-2 rounded-full bg-[#1F2426] dark:bg-white" />}
                </div>
                <div>
                  <h3 className="font-serif text-sm font-semibold text-ink dark:text-off-white">Auto - Index</h3>
                </div>
              </div>
              <p className="font-serif text-[11px] text-ink-4 dark:text-stone/60 leading-normal pl-6.5">
                Scout applies retrievals label and draft placements. You approve movement.
              </p>
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-4 pt-2">
            {/* Inbox sound */}
            <div className="flex items-center justify-between py-1">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-full bg-stone/40 dark:bg-stone/20 shrink-0" />
                <div>
                  <h4 className="font-serif text-sm font-semibold text-ink dark:text-off-white">Inbox sound</h4>
                  <p className="font-serif text-xs text-ink-4 dark:text-stone/60">A quiet ping plays for a new high-attention Inbox item.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInboxSound(!inboxSound)}
                className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                  inboxSound ? 'bg-[#556970]' : 'bg-stone/40 dark:bg-stone/30'
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                    inboxSound ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="border-b border-stone/20 dark:border-stone/10" />

            {/* Notification bell */}
            <div className="flex items-center justify-between py-1">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-full bg-stone/40 dark:bg-stone/20 shrink-0" />
                <div>
                  <h4 className="font-serif text-sm font-semibold text-ink dark:text-off-white">Notification bell</h4>
                  <p className="font-serif text-xs text-ink-4 dark:text-stone/60">Keep workspace alerts in the bell until marked as seen.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setNotificationBell(!notificationBell)}
                className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                  notificationBell ? 'bg-[#556970]' : 'bg-stone/40 dark:bg-stone/30'
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                    notificationBell ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 px-6 border-t border-stone/20 dark:border-stone/10 flex justify-end bg-stone/5 dark:bg-stone/5">
          <button
            onClick={handleDone}
            className="px-6 py-2 rounded-lg bg-[#556970] hover:bg-[#3E4F55] text-white font-serif text-sm font-medium transition-colors shadow-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
