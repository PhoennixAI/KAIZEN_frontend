'use client';

import React from 'react';
import { X } from 'lucide-react';

interface AuditTrailModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface AuditEvent {
  id: string;
  title: string;
  description: string;
  meta: string;
}

const DEFAULT_AUDIT_EVENTS: AuditEvent[] = [
  {
    id: 'evt-1',
    title: 'Assisted filing enabled',
    description: 'Personal filing preference updated; routing authority remains human-controlled.',
    meta: 'Filing preference changed · 04 Sept, 09:29'
  },
  {
    id: 'evt-2',
    title: 'Assisted filing enabled',
    description: 'Personal filing preference updated; routing authority remains human-controlled.',
    meta: 'Filing preference changed · 04 Sept, 09:28'
  },
  {
    id: 'evt-3',
    title: 'Assisted filing enabled',
    description: 'Personal filing preference updated; routing authority remains human-controlled.',
    meta: 'Filing preference changed · 04 Sept, 09:29'
  },
  {
    id: 'evt-4',
    title: 'Assisted filing enabled',
    description: 'Personal filing preference updated; routing authority remains human-controlled.',
    meta: 'Filing preference changed · 04 Sept, 09:29'
  },
  {
    id: 'evt-5',
    title: 'Assisted filing enabled',
    description: 'Personal filing preference updated; routing authority remains human-controlled.',
    meta: 'Filing preference changed · 04 Sept, 09:29'
  },
  {
    id: 'evt-6',
    title: 'Assisted filing enabled',
    description: 'Personal filing preference updated; routing authority remains human-controlled.',
    meta: 'Filing preference changed · 04 Sept, 09:29'
  }
];

export function AuditTrailModal({ isOpen, onClose }: AuditTrailModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-xl bg-white dark:bg-[#1A1F22] rounded-2xl shadow-2xl border border-stone/40 dark:border-stone/20 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 pb-4 flex items-start justify-between border-b border-stone/20 dark:border-stone/10">
          <div>
            <span className="font-mono text-xs text-[#ABA944] tracking-wide block mb-1">
              Append-only prototype trail
            </span>
            <h2 className="font-display text-2xl sm:text-3xl text-ink dark:text-off-white font-bold tracking-tight">
              Inbox decisions and index events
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

        {/* Audit List */}
        <div className="p-6 overflow-y-auto divide-y divide-stone/20 dark:divide-stone/10">
          {DEFAULT_AUDIT_EVENTS.map((evt, idx) => (
            <div key={evt.id + idx} className="py-4 first:pt-0 last:pb-0 flex items-start gap-3.5">
              <div className="w-2.5 h-2.5 rounded-full bg-[#85852B] mt-1.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <h3 className="font-serif font-bold text-base text-ink dark:text-off-white">
                  {evt.title}
                </h3>
                <p className="font-serif text-xs text-ink-4 dark:text-stone/60 leading-relaxed mt-0.5">
                  {evt.description}
                </p>
                <p className="font-serif text-xs text-ink-4 dark:text-stone/60 mt-1">
                  {evt.meta}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 px-6 border-t border-stone/20 dark:border-stone/10 flex justify-end bg-stone/5 dark:bg-stone/5">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-lg bg-[#556970] hover:bg-[#3E4F55] text-white font-serif text-sm font-medium transition-colors shadow-xs"
          >
            Close Record
          </button>
        </div>
      </div>
    </div>
  );
}
