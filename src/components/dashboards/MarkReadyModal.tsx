'use client';

import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import { SubTask } from './StaffOnboardingModal';
import { toast } from '@/lib/toast';

interface MarkReadyModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialActionId?: string;
  subTasks: SubTask[];
  onToggleSubTask: (taskId: string) => void;
  onSaveAll?: () => void;
  userName?: string;
}

interface ReadinessActionItem {
  id: string;
  sidebarLabel: string;
  cardTitle: string;
  subtitle: string;
  actionButtonLabel: string;
  actionCompletedLabel: string;
}

const READINESS_ACTIONS: ReadinessActionItem[] = [
  {
    id: '6-1',
    sidebarLabel: 'Confirm your profile',
    cardTitle: 'Confirm your profile is complete',
    subtitle: 'Monday–Friday · 6 events · Saved 26 Aug 2026, 08:02',
    actionButtonLabel: 'Confirm',
    actionCompletedLabel: 'Confirmed',
  },
  {
    id: '6-2',
    sidebarLabel: 'Confirm tools & Policies',
    cardTitle: 'Confirm tools and policies are complete',
    subtitle: 'Tuesday · Precious Onwukwe',
    actionButtonLabel: 'Confirm',
    actionCompletedLabel: 'Confirmed',
  },
  {
    id: '6-3',
    sidebarLabel: 'Ask for signoff',
    cardTitle: 'Ask your Work Buddy for sign-off',
    subtitle: 'PAI-DEL-042 · first contribution',
    actionButtonLabel: 'Request Sign off',
    actionCompletedLabel: 'Requested',
  },
  {
    id: '6-4',
    sidebarLabel: 'Mark yourself ready',
    cardTitle: 'Mark yourself ready',
    subtitle: 'Makes the plan visible to your manager',
    actionButtonLabel: 'Submit readiness',
    actionCompletedLabel: 'Submitted',
  },
];

export function MarkReadyModal({
  isOpen,
  onClose,
  initialActionId = '6-1',
  subTasks,
  onToggleSubTask,
  onSaveAll,
  userName = 'Lena',
}: MarkReadyModalProps) {
  const [activeActionId, setActiveActionId] = useState<string>(initialActionId);

  useEffect(() => {
    if (isOpen) {
      setActiveActionId(initialActionId || '6-1');
    }
  }, [isOpen, initialActionId]);

  if (!isOpen) return null;

  const isCompleted = (id: string) => {
    return subTasks.find((t) => t.id === id)?.completed || false;
  };

  const recordedCount = READINESS_ACTIONS.filter((item) => isCompleted(item.id)).length;
  const totalCount = READINESS_ACTIONS.length;

  const handleToggle = (id: string) => {
    onToggleSubTask(id);
    const item = READINESS_ACTIONS.find((a) => a.id === id);
    if (item && !isCompleted(id)) {
      toast.success('Readiness updated', `"${item.cardTitle}" marked as confirmed.`);
    }
  };

  const handleSaveAll = () => {
    if (onSaveAll) {
      onSaveAll();
    } else {
      READINESS_ACTIONS.forEach((item) => {
        if (!isCompleted(item.id)) {
          onToggleSubTask(item.id);
        }
      });
      toast.success('Readiness confirmed', 'All readiness checkpoints have been updated in your record.');
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-black/65 backdrop-blur-xs transition-opacity duration-300 animate-fadeIn overflow-y-auto">
      <div
        className="relative w-full max-w-5xl bg-[#F8F7F3] dark:bg-[#15191B] border border-stone-300/80 dark:border-stone-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-[#1F2426] dark:text-off-white my-auto max-h-[92vh] sm:max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* GREEN ACCENT LINE */}
        <div className="w-full h-1 bg-[#47B881] shrink-0" />

        {/* TOP HEADER */}
        <div className="px-6 sm:px-8 py-5 border-b border-stone-200 dark:border-stone-800 flex items-start justify-between bg-[#F8F7F3] dark:bg-[#15191B] shrink-0">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#ABA944] font-semibold mb-1">
              ONBOARDING RECORD &middot; STEP 6 OF 6
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-wide text-[#1F2426] dark:text-off-white leading-tight">
              Mark yourself ready
            </h1>
            <p className="font-body italic text-xs sm:text-[13.5px] text-[#6B7477] dark:text-ink-4 mt-1">
              A single readiness checkpoint for {userName}, Mayah, and the manager
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-200/50 dark:hover:bg-stone-800/50 flex items-center justify-center text-[#6B7477] dark:text-ink-4 hover:text-[#1F2426] dark:hover:text-white transition-colors cursor-pointer shadow-2xs"
            aria-label="Close mark yourself ready modal"
          >
            <X className="w-5 h-5 stroke-[2]" />
          </button>
        </div>

        {/* TWO COLUMN BODY */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          {/* LEFT SIDEBAR (lg:col-span-4 xl:col-span-3) */}
          <div className="lg:col-span-4 xl:col-span-3 bg-[#EFEFE8] dark:bg-[#1A1F22] p-5 sm:p-6 border-r border-stone-200 dark:border-stone-800 flex flex-col justify-between overflow-y-auto space-y-4">
            <div>
              <span className="font-mono text-xs text-[#6B7477] dark:text-ink-4 mb-3 block font-medium">
                Week 1 - 4 actions
              </span>

              <div className="space-y-2">
                {READINESS_ACTIONS.map((action, idx) => {
                  const completed = isCompleted(action.id);
                  const isSelected = activeActionId === action.id;

                  return (
                    <button
                      key={action.id}
                      type="button"
                      onClick={() => setActiveActionId(action.id)}
                      className={`w-full text-left p-3 rounded-xl transition-all cursor-pointer flex items-center gap-3 ${
                        isSelected
                          ? 'bg-[#DCDCD2] dark:bg-[#2A3033] shadow-2xs'
                          : 'hover:bg-stone-200/60 dark:hover:bg-stone-800/60'
                      }`}
                    >
                      {completed ? (
                        <div className="w-6 h-6 rounded-full bg-[#3FB950] text-white flex items-center justify-center shrink-0 shadow-2xs">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </div>
                      ) : (
                        <div className="w-6 h-6 rounded-full border border-stone-400 dark:border-stone-600 text-xs font-mono text-stone-600 dark:text-stone-300 flex items-center justify-center shrink-0">
                          {idx + 1}
                        </div>
                      )}

                      <span className="font-display text-[15px] sm:text-base font-semibold leading-tight text-[#1F2426] dark:text-off-white">
                        {action.sidebarLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT MAIN CONTENT (lg:col-span-8 xl:col-span-9) */}
          <div className="lg:col-span-8 xl:col-span-9 p-6 sm:p-8 space-y-4 overflow-y-auto bg-[#F8F7F3] dark:bg-[#15191B]">
            {/* READINESS GRADIENT CARD */}
            <div
              className="p-6 rounded-2xl relative overflow-hidden shadow-xs text-white"
              style={{ background: 'linear-gradient(80.6deg, #556970 47.88%, #aba944)' }}
            >
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-white leading-tight">
                Readiness
              </h2>
              <p className="font-body italic text-xs sm:text-[13.5px] text-[#E5E7E6] leading-relaxed max-w-2xl mt-1.5">
                Confirm all onboarding evidence in one place. Kaizen OS will not silently graduate a user; manager and Work Buddy visibility remains explicit.
              </p>
            </div>

            {/* ACTION CARDS */}
            <div className="space-y-3 pt-1">
              {READINESS_ACTIONS.map((action) => {
                const completed = isCompleted(action.id);
                const isSelected = activeActionId === action.id;

                return (
                  <div
                    key={action.id}
                    onClick={() => setActiveActionId(action.id)}
                    className={`rounded-xl p-4 sm:p-5 border transition-all flex items-center justify-between gap-4 shadow-2xs ${
                      isSelected
                        ? 'bg-white dark:bg-[#1A1F22] border-stone-400 dark:border-stone-600 ring-1 ring-stone-400/40'
                        : 'bg-white dark:bg-[#1A1F22] border-stone-200/80 dark:border-stone-800 hover:border-stone-300'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <h3 className="font-body text-sm sm:text-[15px] font-semibold text-[#1F2426] dark:text-off-white leading-snug">
                        {action.cardTitle}
                      </h3>
                      <p className="font-mono text-xs text-[#6B7477] dark:text-ink-4 mt-1 leading-relaxed truncate">
                        {action.subtitle}
                      </p>
                    </div>

                    <div className="shrink-0">
                      {completed ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggle(action.id);
                          }}
                          className="bg-[#98A3A6] hover:bg-[#889497] text-white px-4 py-1.5 rounded-lg font-body text-xs font-medium cursor-pointer shadow-2xs transition-colors"
                        >
                          {action.actionCompletedLabel}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggle(action.id);
                          }}
                          className="bg-[#556970] hover:bg-[#46575D] text-white px-5 py-1.5 rounded-lg font-body text-xs font-medium transition-colors shadow-2xs cursor-pointer"
                        >
                          {action.actionButtonLabel}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* BOTTOM FOOTER BAR */}
        <div className="px-6 sm:px-8 py-4 bg-[#F8F7F3] dark:bg-[#15191B] border-t border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
          <div className="font-mono text-xs text-[#6B7477] dark:text-ink-4">
            {recordedCount} of {totalCount} readiness actions recorded &middot; onboarding record updates immediately
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="border border-stone-400 dark:border-stone-600 text-[#1F2426] dark:text-off-white hover:bg-stone-200/50 dark:hover:bg-stone-800 px-6 py-2.5 rounded-xl font-body text-sm font-medium transition-colors cursor-pointer"
            >
              Back to overview
            </button>

            <button
              type="button"
              onClick={handleSaveAll}
              className="bg-[#556970] hover:bg-[#46575D] text-white px-7 py-2.5 rounded-xl font-body text-sm font-medium transition-colors shadow-xs cursor-pointer"
            >
              Save all changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
