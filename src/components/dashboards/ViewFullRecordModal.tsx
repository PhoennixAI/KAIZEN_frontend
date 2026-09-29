'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';

export interface AuditEvent {
  id: string;
  title: string;
  subtitle: string;
  timestamp: string;
  category: 'completion' | 'profile' | 'support' | 'activity';
}

interface ViewFullRecordModalProps {
  isOpen: boolean;
  onClose: () => void;
  recordOwnerName?: string;
  recordCode?: string;
  recordId?: string;
  completedCount?: number;
  totalCount?: number;
  customEvents?: AuditEvent[];
}

const DEFAULT_EVENTS: AuditEvent[] = [
  {
    id: 'ev-1',
    title: 'Confirm your profile is completed',
    subtitle: "Readiness checkpoint recorded in Lena's onboarding record.",
    timestamp: '26 Aug 2026, 10:19',
    category: 'completion',
  },
  {
    id: 'ev-2',
    title: 'Confirm your profile is complete reopened',
    subtitle: 'Step 6 · completion was intentionally reopened by Lena.',
    timestamp: '26 Aug 2026, 10:19',
    category: 'completion',
  },
  {
    id: 'ev-3',
    title: 'Confirm your profile is complete completed',
    subtitle: "Readiness checkpoint recorded in Lena's onboarding record.",
    timestamp: '26 Aug 2026, 10:00',
    category: 'completion',
  },
  {
    id: 'ev-4',
    title: 'Confirm tools and policies are complete reopened',
    subtitle: 'Step 6 · completion was intentionally reopened by Lena.',
    timestamp: '26 Aug 2026, 09:56',
    category: 'completion',
  },
  {
    id: 'ev-5',
    title: 'Confirm tools and policies are complete completed',
    subtitle: 'Step 6 · recorded by Lena from the onboarding workspace.',
    timestamp: '26 Aug 2026, 09:56',
    category: 'completion',
  },
  {
    id: 'ev-6',
    title: 'Confirm your profile is complete reopened',
    subtitle: 'Step 6 · completion was intentionally reopened by Lena.',
    timestamp: '26 Aug 2026, 09:56',
    category: 'completion',
  },
  {
    id: 'ev-7',
    title: 'Confirm your profile is complete completed',
    subtitle: 'Step 6 · recorded by Lena from the onboarding workspace.',
    timestamp: '26 Aug 2026, 09:56',
    category: 'completion',
  },
  {
    id: 'ev-8',
    title: 'Confirm tools and policies are complete reopened',
    subtitle: 'Step 6 · completion was intentionally reopened by Lena.',
    timestamp: '26 Aug 2026, 08:33',
    category: 'completion',
  },
];

type RecordTab = 'All Activity' | 'Completion' | 'Profile' | 'Support';

export function ViewFullRecordModal({
  isOpen,
  onClose,
  recordOwnerName = 'Lena Okafor',
  recordCode = 'ONB-LO-001',
  recordId = '686',
  completedCount = 3,
  totalCount = 23,
  customEvents = [],
}: ViewFullRecordModalProps) {
  const [activeTab, setActiveTab] = useState<RecordTab>('All Activity');

  if (!isOpen) return null;

  const allEvents = [...customEvents, ...DEFAULT_EVENTS];

  const getFilteredEvents = () => {
    if (activeTab === 'All Activity') return allEvents;
    if (activeTab === 'Completion') {
      return allEvents.filter((e) => e.category === 'completion');
    }
    if (activeTab === 'Profile') {
      return allEvents.filter((e) => e.category === 'profile');
    }
    if (activeTab === 'Support') {
      return allEvents.filter((e) => e.category === 'support');
    }
    return allEvents;
  };

  const filteredEvents = getFilteredEvents();

  return (
    <div className="fixed inset-0 z-70 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-black/65 backdrop-blur-xs transition-opacity duration-300 animate-fadeIn overflow-y-auto">
      <div
        className="relative w-full max-w-5xl bg-[#F8F7F3] dark:bg-[#15191B] border border-stone-300/80 dark:border-stone-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-[#1F2426] dark:text-off-white my-auto max-h-[92vh] sm:max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* TOP HEADER */}
        <div className="px-6 sm:px-8 py-5 border-b border-stone-200 dark:border-stone-800 flex items-start justify-between bg-[#F8F7F3] dark:bg-[#15191B] shrink-0">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#ABA944] font-semibold mb-1">
            EMPLOYEE ONBOARDING RECORD &middot; {recordCode}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-wide text-[#1F2426] dark:text-off-white leading-tight">
            Evidence &amp; audit trail
          </h1>
          <p className="font-body italic text-xs sm:text-[13.5px] text-[#6B7477] dark:text-ink-4 mt-1">
            A chronological record for Lena, her manager, and authorized People/HR reviewers
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-200/50 dark:hover:bg-stone-800/50 flex items-center justify-center text-[#6B7477] dark:text-ink-4 hover:text-[#1F2426] dark:hover:text-white transition-colors cursor-pointer shadow-2xs"
          aria-label="Close evidence and audit trail modal"
        >
          <X className="w-5 h-5 stroke-[2]" />
        </button>
      </div>

      {/* TWO COLUMN BODY */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* LEFT SIDEBAR (lg:col-span-4 xl:col-span-3) */}
        <div className="lg:col-span-4 xl:col-span-3 bg-[#F2EFE9] dark:bg-[#1C2022] p-6 sm:p-8 border-r border-stone-200/80 dark:border-stone-800 overflow-y-auto flex flex-col justify-between">
          <div className="space-y-6">
            <div>
              <span className="font-mono text-xs uppercase tracking-wider text-[#6B7477] dark:text-ink-4 block mb-1">
                Record owner
              </span>
              <h2 className="font-display text-3xl sm:text-[34px] font-bold tracking-wide text-[#1F2426] dark:text-off-white leading-tight">
                {recordOwnerName}
              </h2>
              <p className="font-body text-xs sm:text-[13px] text-[#4A5154] dark:text-stone-300 leading-relaxed mt-4">
                This record follows the employee lifecycle. It is visible to Lena, her manager, and authorized People/HR users; it is not a public team feed.
              </p>
            </div>

            <div className="pt-2">
              <span className="font-mono text-xs uppercase tracking-wider text-[#6B7477] dark:text-ink-4 block mb-1.5">
                Retention
              </span>
              <p className="font-body text-xs sm:text-[13px] text-[#4A5154] dark:text-stone-300 leading-relaxed">
                Retained as an employee-onboarding and compliance record under the applicable People/HR policy.
              </p>
            </div>
          </div>

          <div className="pt-6">
            <span className="font-mono text-xs text-[#6B7477] dark:text-ink-4">
              {recordId}
            </span>
          </div>
        </div>

        {/* RIGHT MAIN CONTENT (lg:col-span-8 xl:col-span-9) */}
        <div className="lg:col-span-8 xl:col-span-9 p-6 sm:p-8 overflow-y-auto space-y-6 bg-[#F8F7F3] dark:bg-[#15191B]">
          {/* HERO BANNER */}
          <div
            className="p-6 rounded-2xl relative overflow-hidden shadow-xs text-white"
            style={{ background: 'linear-gradient(80.6deg, #556970 47.88%, #aba944)' }}
          >
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-white leading-tight">
              Canonical onboarding record
            </h2>
            <p className="font-body italic text-xs sm:text-[13.5px] text-[#E5E7E6] leading-relaxed max-w-2xl mt-1.5">
              Every completion, correction, help request, reviewer action, and final readiness decision is recorded here with its timestamp and origin.
            </p>
            <div className="mt-4 pt-1 font-body text-sm text-white">
              <span className="font-medium">Current status:</span>{' '}
              <span className="text-[#5BE88A] font-semibold">
                {completedCount} of {totalCount} actions complete
              </span>
            </div>
          </div>

          {/* FILTER TABS */}
          <div className="flex items-center gap-2 flex-wrap">
            {(['All Activity', 'Completion', 'Profile', 'Support'] as RecordTab[]).map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`font-mono text-xs px-4 py-2 rounded-full transition-all cursor-pointer shadow-2xs ${
                    isActive
                      ? 'bg-[#556970] text-white border border-[#556970] font-medium'
                      : 'bg-white dark:bg-[#1A1F22] border border-stone-300/90 dark:border-stone-700 text-[#4A5154] dark:text-stone-300 hover:border-stone-400 dark:hover:border-stone-500'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {/* EVENTS LIST OR EMPTY STATE */}
          <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-6 border border-stone-200/80 dark:border-stone-800 shadow-2xs">
            {filteredEvents.length > 0 ? (
              <div className="divide-y divide-stone-100 dark:divide-stone-800">
                {filteredEvents.map((event) => (
                  <div key={event.id} className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#ABA944] mt-1.5 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="font-body text-sm font-medium text-[#1F2426] dark:text-off-white leading-snug">
                          {event.title}
                        </div>
                        <div className="font-mono text-xs text-[#6B7477] dark:text-ink-4 mt-1 leading-relaxed">
                          {event.subtitle}
                        </div>
                      </div>
                    </div>

                    <div className="font-mono text-xs text-[#6B7477] dark:text-ink-4 shrink-0 whitespace-nowrap pt-0.5">
                      {event.timestamp}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-14 sm:py-16 flex flex-col items-center justify-center text-center">
                {/* EMPTY STATE ICON */}
                <img
                  src="/UI/desktop/empty.svg"
                  alt="No events"
                  className="w-14 h-14 object-contain mx-auto mb-3"
                />
                <h3 className="font-body font-bold text-sm text-[#1F2426] dark:text-off-white">
                  No events have been recorded yet.
                </h3>
                <p className="font-mono text-xs text-[#6B7477] dark:text-ink-4 mt-1">
                  Events will appear here once they are recorded.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* BOTTOM FOOTER BAR */}
      <div className="px-6 sm:px-8 py-4 bg-[#F8F7F3] dark:bg-[#15191B] border-t border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
        <div className="font-mono text-xs text-[#6B7477] dark:text-ink-4">
          Immutable event model in production &middot; browser-persisted prototype state
        </div>

        <button
          type="button"
          onClick={onClose}
          className="border border-stone-400 dark:border-stone-600 text-[#1F2426] dark:text-off-white hover:bg-stone-200/50 dark:hover:bg-stone-800 px-7 py-2.5 rounded-xl font-body text-base font-medium transition-colors cursor-pointer"
        >
          Back to overview
        </button>
      </div>
    </div>
  </div>
);
}
