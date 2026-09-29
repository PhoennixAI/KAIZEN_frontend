'use client';

import React from 'react';
import { X } from 'lucide-react';
import { SubTask } from './StaffOnboardingModal';

interface PolicyReviewActionModalProps {
  isOpen: boolean;
  task: SubTask | null;
  onClose: () => void;
  onConfirm: (taskId: string) => void;
  onOpenDocViewer?: (task: SubTask) => void;
}

export function PolicyReviewActionModal({
  isOpen,
  task,
  onClose,
  onConfirm,
  onOpenDocViewer,
}: PolicyReviewActionModalProps) {
  if (!isOpen || !task) return null;

  const isSigning = task.id === '3-3' || task.title.toLowerCase().includes('sign');
  const actionButtonText = isSigning ? 'Continue to signing' : 'Mark Reviewed';

  return (
    <div className="fixed inset-0 z-70 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs transition-opacity duration-300 animate-fadeIn overflow-y-auto">
      <div
        className="relative w-full max-w-[620px] bg-white dark:bg-[#1A1F22] rounded-2xl border border-stone-300/80 dark:border-stone-800 shadow-2xl overflow-hidden text-[#1F2426] dark:text-off-white my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="p-6 pb-4 flex items-start justify-between bg-white dark:bg-[#1A1F22]">
          <div>
            <div className="font-mono text-[10.5px] uppercase tracking-wider text-[#ABA944] font-semibold mb-1">
              TASK ACTION
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-[#1F2426] dark:text-off-white leading-tight">
              {task.title}
            </h2>
            <p className="font-body italic text-xs text-[#6B7477] dark:text-ink-4 mt-0.5">
              Policy documents &middot; DocViewer
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center justify-center text-[#6B7477] dark:text-ink-4 hover:text-[#1F2426] dark:hover:text-white transition-colors cursor-pointer shadow-2xs"
            aria-label="Close modal"
          >
            <X className="w-5 h-5 stroke-[1.8]" />
          </button>
        </div>

        {/* DIVIDER */}
        <div className="border-t border-stone-200 dark:border-stone-800" />

        {/* BODY */}
        <div className="p-6 space-y-3.5">
          {/* NOTICE BANNER */}
          <div className="bg-[#F1EFE0] dark:bg-[#2A2B20] border border-[#DDD9BF] dark:border-[#424430] p-3.5 rounded-xl">
            <p className="font-body text-xs text-[#7A7550] dark:text-[#C5BE8A] leading-relaxed">
              Review the source document before acknowledging it. Required actions are retained in your onboarding record and can be audited by HR.
            </p>
          </div>

          {/* CARD 1: DOCUMENT SOURCE */}
          <div className="bg-white dark:bg-[#20272A] rounded-xl border border-stone-300/80 dark:border-stone-800 p-4 flex items-center justify-between gap-3 shadow-2xs">
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-base sm:text-[17px] font-bold tracking-wide text-[#1F2426] dark:text-off-white truncate">
                {task.title}
              </h3>
              <p className="font-body text-xs text-[#6B7477] dark:text-stone-400 mt-1">
                Google Drive source &middot; review mode &middot; version 2.3
              </p>
            </div>

            <button
              type="button"
              onClick={() => onOpenDocViewer?.(task)}
              className="border border-stone-300 dark:border-stone-700 text-xs font-body px-3 py-1.5 rounded-lg text-[#1F2426] dark:text-off-white hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors shadow-2xs shrink-0 cursor-pointer font-medium"
            >
              Open DocViewer
            </button>
          </div>

          {/* CARD 2: SIGNATURE REQUIREMENT */}
          <div className="bg-white dark:bg-[#20272A] rounded-xl border border-stone-300/80 dark:border-stone-800 p-4 flex items-center justify-between gap-3 shadow-2xs">
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-base sm:text-[17px] font-bold tracking-wide text-[#1F2426] dark:text-off-white">
                Signature requirement
              </h3>
              <p className="font-body text-xs text-[#6B7477] dark:text-stone-400 mt-1">
                Read receipt and acknowledgement
              </p>
            </div>

            <div className="font-mono text-xs text-[#6B7477] dark:text-stone-400 font-medium shrink-0">
              Tracked
            </div>
          </div>
        </div>

        {/* DIVIDER */}
        <div className="border-t border-stone-200 dark:border-stone-800" />

        {/* FOOTER */}
        <div className="px-6 py-4 flex items-center justify-end gap-3 bg-white dark:bg-[#1A1F22]">
          <button
            type="button"
            onClick={onClose}
            className="border border-stone-400 dark:border-stone-600 text-[#1F2426] dark:text-off-white hover:bg-stone-100 dark:hover:bg-stone-800 px-6 py-2.5 rounded-xl font-body text-sm font-medium transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => onConfirm(task.id)}
            className="bg-[#556970] hover:bg-[#46575D] text-white px-6 py-2.5 rounded-xl font-body text-sm font-medium transition-colors shadow-xs cursor-pointer flex items-center justify-center font-medium"
          >
            {actionButtonText}
          </button>
        </div>
      </div>
    </div>
  );
}
