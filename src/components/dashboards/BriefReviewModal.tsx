'use client';

import React from 'react';
import { X } from 'lucide-react';
import { toast } from '@/lib/toast';

interface BriefReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRequestChanges?: () => void;
  onApprove?: () => void;
}

export function BriefReviewModal({
  isOpen,
  onClose,
  onRequestChanges,
  onApprove,
}: BriefReviewModalProps) {
  if (!isOpen) return null;

  const handleApprove = () => {
    if (onApprove) {
      onApprove();
    } else {
      toast.success('Documents Approved', 'Meeting prep and brief materials approved.');
      onClose();
    }
  };

  const handleRequestChanges = () => {
    if (onRequestChanges) {
      onRequestChanges();
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/50 dark:bg-black/70 backdrop-blur-xs animate-fadeIn">
      <div 
        className="w-full max-w-lg bg-white dark:bg-[#1A1F22] rounded-2xl border border-stone/50 dark:border-stone/20 shadow-2xl overflow-hidden flex flex-col animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-stone/30 dark:border-stone/15 flex items-center justify-between shrink-0">
          <h2 className="font-serif text-lg font-semibold text-ink dark:text-off-white">
            KAIZEN OS brief review &mdash; Precious - 11am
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
        <div className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">
          {/* Time */}
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#B5B49E] dark:text-ink-4 font-bold mb-1">
              TIME
            </div>
            <div className="font-serif text-base font-semibold text-ink dark:text-off-white">
              11:00 - 11:45
            </div>
          </div>

          {/* Location */}
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#B5B49E] dark:text-ink-4 font-bold mb-1">
              LOCATION
            </div>
            <div className="font-serif text-base text-ink dark:text-off-white">
              Google Meet
            </div>
          </div>

          {/* Attendees */}
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#B5B49E] dark:text-ink-4 font-bold mb-2">
              ATTENDEES
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#ECEAE2] dark:bg-[#252C30] border border-stone/30 dark:border-stone/10">
                <div className="w-5 h-5 rounded-full bg-slate-dark overflow-hidden flex items-center justify-center text-[10px] text-white">
                  <img 
                    src="/avatars/valerie.jpg" 
                    alt="Valerie Wilcox" 
                    className="w-full h-full object-cover" 
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  />
                  <span>VW</span>
                </div>
                <span className="font-serif text-xs text-ink dark:text-off-white font-medium">
                  Valerie Wilcox
                </span>
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#ECEAE2] dark:bg-[#252C30] border border-stone/30 dark:border-stone/10">
                <div className="w-5 h-5 rounded-full bg-[#4B6B5C] overflow-hidden flex items-center justify-center text-[10px] text-white">
                  <img 
                    src="/avatars/precious.jpg" 
                    alt="Precious Onwukwe" 
                    className="w-full h-full object-cover" 
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  />
                  <span>PO</span>
                </div>
                <span className="font-serif text-xs text-ink dark:text-off-white font-medium">
                  Precious Onwukwe
                </span>
              </div>
            </div>
          </div>

          {/* Agenda */}
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#B5B49E] dark:text-ink-4 font-bold mb-2">
              AGENDA (PREPARED BY KAIROS)
            </div>
            <div className="space-y-1.5 font-serif text-sm text-ink dark:text-off-white leading-relaxed">
              <div>1. Review auth screen QA results</div>
              <div>2. ONB-002 stepper demo</div>
              <div>3. Discuss INVITE_REQUIRED state on Staff tab</div>
              <div>4. Confirm sprint 12 priorities</div>
            </div>
          </div>

          {/* Context */}
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#B5B49E] dark:text-ink-4 font-bold mb-1">
              CONTEXT
            </div>
            <div className="font-serif italic text-xs text-[#8F8D3C] dark:text-[#B6B55E] leading-relaxed">
              Kairos has prepared context from #delivery-build (6 messages today)
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4.5 border-t border-stone/30 dark:border-stone/15 flex items-center gap-3 shrink-0 bg-white dark:bg-[#1A1F22]">
          <button
            type="button"
            onClick={handleRequestChanges}
            className="flex-1 py-3 px-4 rounded-xl border border-stone/60 dark:border-stone/30 text-ink dark:text-off-white hover:bg-stone/10 dark:hover:bg-stone/5 font-serif text-sm font-medium transition-colors text-center"
          >
            Request Changes
          </button>
          <button
            type="button"
            onClick={handleApprove}
            className="flex-1 py-3 px-4 rounded-xl bg-[#556970] hover:bg-[#46575D] text-white font-serif text-sm font-medium transition-colors shadow-xs text-center"
          >
            Approve Documents
          </button>
        </div>

      </div>
    </div>
  );
}
