'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronUp } from 'lucide-react';
import { SubTask } from './StaffOnboardingModal';
import { scrollBehavior } from '@/lib/accessibility';

export type WelcomeBriefSection = 'valerie' | 'values' | 'principles';

interface WelcomeBriefModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSection?: WelcomeBriefSection;
  subTasks: SubTask[];
  onToggleSubTask: (taskId: string) => void;
  onAcknowledgeAll: () => void;
  userName?: string;
}

export function WelcomeBriefModal({
  isOpen,
  onClose,
  initialSection = 'valerie',
  subTasks,
  onToggleSubTask,
  onAcknowledgeAll,
  userName = 'Lena',
}: WelcomeBriefModalProps) {
  const [activeSection, setActiveSection] = useState<WelcomeBriefSection>(initialSection);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const valerieRef = useRef<HTMLDivElement>(null);
  const valuesRef = useRef<HTMLDivElement>(null);
  const principlesRef = useRef<HTMLDivElement>(null);

  const taskValerie = subTasks.find((t) => t.id === '1-1') || subTasks[0];
  const taskValues = subTasks.find((t) => t.id === '1-2') || subTasks[1];
  const taskPrinciples = subTasks.find((t) => t.id === '1-3') || subTasks[2];

  const completedCount = [taskValerie?.completed, taskValues?.completed, taskPrinciples?.completed].filter(Boolean).length;
  const progressPercent = Math.min(100, Math.round((completedCount / 3) * 100));

  useEffect(() => {
    if (!isOpen) return;
    setActiveSection(initialSection);

    const timer = setTimeout(() => {
      scrollToSection(initialSection);
    }, 80);

    return () => clearTimeout(timer);
  }, [isOpen, initialSection]);

  const scrollToSection = (sec: WelcomeBriefSection) => {
    setActiveSection(sec);
    let targetRef: React.RefObject<HTMLDivElement | null> | null = null;
    if (sec === 'valerie') targetRef = valerieRef;
    if (sec === 'values') targetRef = valuesRef;
    if (sec === 'principles') targetRef = principlesRef;

    if (targetRef && targetRef.current) {
      targetRef.current.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/65 backdrop-blur-xs transition-opacity duration-300 animate-fadeIn overflow-y-auto">
      <div 
        className="relative w-full max-w-[1180px] bg-[#F8F7F3] dark:bg-[#15191B] border border-stone-300/70 dark:border-stone-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-[#1F2426] dark:text-off-white my-auto max-h-[95vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* TOP HEADER */}
        <div className="px-6 sm:px-8 pt-6 pb-4 flex items-start justify-between bg-[#F8F7F3] dark:bg-[#15191B] z-10 shrink-0">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-wide text-[#1F2426] dark:text-off-white leading-tight">
              Read the welcome brief
            </h1>
            <p className="font-body italic text-xs sm:text-[13.5px] text-[#6B7477] dark:text-ink-4 mt-1">
              Founder context, core values, and operating principles
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-200/50 dark:hover:bg-stone-800/50 flex items-center justify-center text-[#6B7477] dark:text-ink-4 hover:text-[#1F2426] dark:hover:text-white transition-colors cursor-pointer shadow-2xs"
            aria-label="Close or collapse welcome brief"
          >
            <ChevronUp className="w-5 h-5 stroke-[2]" />
          </button>
        </div>

        {/* PROGRESS TRACK ACCENT BAR */}
        <div className="w-full bg-[#E5E4DC] dark:bg-stone-800 h-[3.5px] relative overflow-hidden shrink-0">
          <div
            className="h-full bg-[#47B881] transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* MAIN BODY */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" ref={scrollContainerRef}>
          {/* LEFT SIDEBAR NAVIGATION */}
          <div className="lg:col-span-3 space-y-2 lg:sticky lg:top-0">
            <div className="font-mono text-xs text-[#6B7477] dark:text-ink-4 mb-2.5 pl-1">
              Welcome brief - 3 parts
            </div>

            <button
              type="button"
              onClick={() => scrollToSection('valerie')}
              className={`w-full p-3 sm:py-3.5 sm:px-4 rounded-xl border transition-all cursor-pointer flex items-center gap-3 text-left ${
                activeSection === 'valerie'
                  ? 'bg-[#DCE1E1] dark:bg-[#1F2729] border-stone-400/40 dark:border-stone-700 shadow-2xs'
                  : 'bg-[#EFEFE8]/70 dark:bg-[#1A1F22]/70 border-transparent hover:bg-[#EAEAE2] dark:hover:bg-[#22292C]'
              }`}
            >
              {taskValerie?.completed ? (
                <div className="w-5 h-5 rounded-full bg-[#47B881] text-white flex items-center justify-center shrink-0 shadow-2xs">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
              ) : (
                <div className={`w-5 h-5 rounded-full border flex items-center justify-center font-mono text-[11px] shrink-0 ${
                  activeSection === 'valerie'
                    ? 'border-[#556970] text-[#556970] dark:border-stone-300 dark:text-white font-semibold'
                    : 'border-stone-400/80 text-[#6B7477] dark:text-ink-4'
                }`}>
                  1
                </div>
              )}
              <span className="font-display text-base font-semibold tracking-wide text-[#1F2426] dark:text-off-white">
                Valerie's Note
              </span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('values')}
              className={`w-full p-3 sm:py-3.5 sm:px-4 rounded-xl border transition-all cursor-pointer flex items-center gap-3 text-left ${
                activeSection === 'values'
                  ? 'bg-[#DCE1E1] dark:bg-[#1F2729] border-stone-400/40 dark:border-stone-700 shadow-2xs'
                  : 'bg-[#EFEFE8]/70 dark:bg-[#1A1F22]/70 border-transparent hover:bg-[#EAEAE2] dark:hover:bg-[#22292C]'
              }`}
            >
              {taskValues?.completed ? (
                <div className="w-5 h-5 rounded-full bg-[#47B881] text-white flex items-center justify-center shrink-0 shadow-2xs">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
              ) : (
                <div className={`w-5 h-5 rounded-full border flex items-center justify-center font-mono text-[11px] shrink-0 ${
                  activeSection === 'values'
                    ? 'border-[#556970] text-[#556970] dark:border-stone-300 dark:text-white font-semibold'
                    : 'border-stone-400/80 text-[#6B7477] dark:text-ink-4'
                }`}>
                  2
                </div>
              )}
              <span className="font-display text-base font-semibold tracking-wide text-[#1F2426] dark:text-off-white">
                Core Values
              </span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('principles')}
              className={`w-full p-3 sm:py-3.5 sm:px-4 rounded-xl border transition-all cursor-pointer flex items-center gap-3 text-left ${
                activeSection === 'principles'
                  ? 'bg-[#DCE1E1] dark:bg-[#1F2729] border-stone-400/40 dark:border-stone-700 shadow-2xs'
                  : 'bg-[#EFEFE8]/70 dark:bg-[#1A1F22]/70 border-transparent hover:bg-[#EAEAE2] dark:hover:bg-[#22292C]'
              }`}
            >
              {taskPrinciples?.completed ? (
                <div className="w-5 h-5 rounded-full bg-[#47B881] text-white flex items-center justify-center shrink-0 shadow-2xs">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
              ) : (
                <div className={`w-5 h-5 rounded-full border flex items-center justify-center font-mono text-[11px] shrink-0 ${
                  activeSection === 'principles'
                    ? 'border-[#556970] text-[#556970] dark:border-stone-300 dark:text-white font-semibold'
                    : 'border-stone-400/80 text-[#6B7477] dark:text-ink-4'
                }`}>
                  3
                </div>
              )}
              <span className="font-display text-base font-semibold tracking-wide text-[#1F2426] dark:text-off-white">
                Operating Principles
              </span>
            </button>
          </div>

          {/* RIGHT COLUMN CONTENT */}
          <div className="lg:col-span-9 space-y-7">
            {/* WHY IT MATTERS HERO CARD */}
            <div 
              className="p-5 sm:p-6 rounded-xl relative overflow-hidden shadow-xs text-white flex flex-col justify-center min-h-[105px] border border-stone-600/20"
              style={{ background: 'linear-gradient(80.6deg, #556970 47.88%, #aba944)' }}
            >
              <h2 className="font-display text-2xl sm:text-[26px] font-bold tracking-wide text-white mb-1 leading-snug">
                Why it matters
              </h2>
              <p className="font-body italic text-xs sm:text-[13.5px] text-[#F0F2F1] leading-relaxed max-w-2xl">
                These three acknowledgements give {userName || 'Lena'} the founder context and operating language needed before she starts company work.
              </p>
            </div>

            {/* SECTION 1: READ VALERIE'S WELCOME NOTE */}
            <div ref={valerieRef} id="section-valerie" className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#6B7477] dark:text-ink-4">
                  FOUNDER CONTEXT &middot; 4 MIN
                </span>
                {taskValerie?.completed ? (
                  <span className="bg-[#E6F4EA] dark:bg-[#1B3624] text-[#137333] dark:text-[#81C995] text-[10.5px] font-mono font-medium px-2 py-0.5 rounded border border-[#CEEAD6] dark:border-[#2B5938]">
                    Recorded
                  </span>
                ) : (
                  <span className="bg-[#F1F3F4] dark:bg-[#252C30] text-[#5F6368] dark:text-stone-400 text-[10.5px] font-mono px-2 py-0.5 rounded border border-[#DADCE0] dark:border-stone-700">
                    Pending
                  </span>
                )}
              </div>

              <h3 className="font-display text-2xl font-bold tracking-wide text-[#1F2426] dark:text-off-white">
                Read Valerie's welcome note
              </h3>

              <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone-300/70 dark:border-stone-800 p-5 sm:p-6 shadow-2xs space-y-4">
                <p className="font-body text-[13.5px] sm:text-[14px] text-[#1F2426] dark:text-stone-200 leading-relaxed">
                  Welcome, {userName || 'Lena'}. You are joining a company that is deliberately building the operating system it wishes existed: one where useful work is visible, decisions have context, and people can improve the system while they use it.
                </p>
                <p className="font-body text-[13.5px] sm:text-[14px] text-[#1F2426] dark:text-stone-200 leading-relaxed">
                  Your first week is not about proving everything at once. It is about learning how we work, finding the people and information that make you effective, and making your first contribution with care.
                </p>

                <div className="flex items-center gap-2.5 pt-2">
                  <div className="w-6 h-6 rounded-full bg-[#2F3A3D] text-white flex items-center justify-center font-mono text-[10px] font-bold shrink-0">
                    VW
                  </div>
                  <div className="font-body text-xs text-[#556970] dark:text-stone-300">
                    Valerie Wilcox &middot; Founder &amp; Managing Director
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="font-mono text-[11px] text-[#6B7477] dark:text-ink-4">
                  {taskValerie?.completed
                    ? `Recorded · Saved ${taskValerie.completedAt || '25 Aug 2026, 06:23'}`
                    : 'Not yet recorded'}
                </div>

                <button
                  type="button"
                  disabled={taskValerie?.completed}
                  onClick={() => onToggleSubTask('1-1')}
                  className={`px-3 py-1.5 rounded font-body text-xs transition-colors ${
                    taskValerie?.completed
                      ? 'bg-[#BDC1C6] dark:bg-[#3C4449] text-white cursor-default'
                      : 'bg-[#556970] hover:bg-[#46575D] text-white cursor-pointer shadow-2xs font-medium'
                  }`}
                >
                  {taskValerie?.completed ? 'Read receipt recorded' : 'Record read receipt'}
                </button>
              </div>
            </div>

            {/* SECTION 2: REVIEW PHOENNIXAI CORE VALUES */}
            <div ref={valuesRef} id="section-values" className="space-y-3 pt-3 border-t border-stone-200 dark:border-stone-800/80">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#6B7477] dark:text-ink-4">
                  HOW WE SHOW UP
                </span>
                {taskValues?.completed ? (
                  <span className="bg-[#E6F4EA] dark:bg-[#1B3624] text-[#137333] dark:text-[#81C995] text-[10.5px] font-mono font-medium px-2 py-0.5 rounded border border-[#CEEAD6] dark:border-[#2B5938]">
                    Recorded
                  </span>
                ) : (
                  <span className="bg-[#F1F3F4] dark:bg-[#252C30] text-[#5F6368] dark:text-stone-400 text-[10.5px] font-mono px-2 py-0.5 rounded border border-[#DADCE0] dark:border-stone-700">
                    Pending
                  </span>
                )}
              </div>

              <h3 className="font-display text-2xl font-bold tracking-wide text-[#1F2426] dark:text-off-white">
                Review PhoennixAI core values
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone-300/70 dark:border-stone-800 p-4 relative overflow-hidden flex flex-col justify-between min-h-[145px] shadow-2xs">
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-4 bg-[#556970] rounded-r-full mt-0.5 shrink-0" />
                    <div>
                      <div className="font-display text-lg font-bold tracking-wide text-[#1F2426] dark:text-off-white">
                        Craft over speed
                      </div>
                      <p className="font-body text-[12px] sm:text-[12.5px] text-[#6B7477] dark:text-stone-300 leading-relaxed mt-1.5">
                        Move with purpose, but do not trade away the quality of the work or the thinking behind it.
                      </p>
                    </div>
                  </div>
                  <div className="self-end mt-2 -mb-4 -mr-4 bg-gradient-to-br from-[#7F8C8D] to-[#556970] text-white font-display font-bold text-xl px-3.5 py-1 rounded-tl-2xl rounded-br-xl shadow-xs">
                    01
                  </div>
                </div>

                <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone-300/70 dark:border-stone-800 p-4 relative overflow-hidden flex flex-col justify-between min-h-[145px] shadow-2xs">
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-4 bg-[#556970] rounded-r-full mt-0.5 shrink-0" />
                    <div>
                      <div className="font-display text-lg font-bold tracking-wide text-[#1F2426] dark:text-off-white">
                        Radical clarity
                      </div>
                      <p className="font-body text-[12px] sm:text-[12.5px] text-[#6B7477] dark:text-stone-300 leading-relaxed mt-1.5">
                        Make ownership, expectations, risks, and next steps clear enough that people can act.
                      </p>
                    </div>
                  </div>
                  <div className="self-end mt-2 -mb-4 -mr-4 bg-gradient-to-br from-[#7F8C8D] to-[#556970] text-white font-display font-bold text-xl px-3.5 py-1 rounded-tl-2xl rounded-br-xl shadow-xs">
                    02
                  </div>
                </div>

                <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone-300/70 dark:border-stone-800 p-4 relative overflow-hidden flex flex-col justify-between min-h-[145px] shadow-2xs">
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-4 bg-[#556970] rounded-r-full mt-0.5 shrink-0" />
                    <div>
                      <div className="font-display text-lg font-bold tracking-wide text-[#1F2426] dark:text-off-white">
                        Systems thinking
                      </div>
                      <p className="font-body text-[12px] sm:text-[12.5px] text-[#6B7477] dark:text-stone-300 leading-relaxed mt-1.5">
                        Improve the workflow, not only the immediate outcome; leave the system better for the next person.
                      </p>
                    </div>
                  </div>
                  <div className="self-end mt-2 -mb-4 -mr-4 bg-gradient-to-br from-[#7F8C8D] to-[#556970] text-white font-display font-bold text-xl px-3.5 py-1 rounded-tl-2xl rounded-br-xl shadow-xs">
                    03
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="font-mono text-[11px] text-[#6B7477] dark:text-ink-4">
                  {taskValues?.completed
                    ? `Recorded · Saved ${taskValues.completedAt || '25 Aug 2026, 06:23'}`
                    : 'Not yet recorded'}
                </div>

                <button
                  type="button"
                  disabled={taskValues?.completed}
                  onClick={() => onToggleSubTask('1-2')}
                  className={`px-3 py-1.5 rounded font-body text-xs transition-colors ${
                    taskValues?.completed
                      ? 'bg-[#BDC1C6] dark:bg-[#3C4449] text-white cursor-default'
                      : 'bg-[#556970] hover:bg-[#46575D] text-white cursor-pointer shadow-2xs font-medium'
                  }`}
                >
                  {taskValues?.completed ? 'Values reviewed' : 'Mark values reviewed'}
                </button>
              </div>
            </div>

            {/* SECTION 3: ACKNOWLEDGE THE OPERATING PRINCIPLES */}
            <div ref={principlesRef} id="section-principles" className="space-y-3 pt-3 border-t border-stone-200 dark:border-stone-800/80">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#6B7477] dark:text-ink-4">
                  YOUR WORKING AGREEMENT
                </span>
                {taskPrinciples?.completed ? (
                  <span className="bg-[#E6F4EA] dark:bg-[#1B3624] text-[#137333] dark:text-[#81C995] text-[10.5px] font-mono font-medium px-2 py-0.5 rounded border border-[#CEEAD6] dark:border-[#2B5938]">
                    Recorded
                  </span>
                ) : (
                  <span className="bg-[#F1F3F4] dark:bg-[#252C30] text-[#5F6368] dark:text-stone-400 text-[10.5px] font-mono px-2 py-0.5 rounded border border-[#DADCE0] dark:border-stone-700">
                    Pending
                  </span>
                )}
              </div>

              <h3 className="font-display text-2xl font-bold tracking-wide text-[#1F2426] dark:text-off-white">
                Acknowledge the operating principles
              </h3>

              <div className="space-y-2">
                <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone-300/70 dark:border-stone-800 p-3.5 sm:p-4 shadow-2xs">
                  <div className="flex items-center gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-[#EAE8D4] dark:bg-[#343828] text-[#556970] dark:text-[#D5D37E] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      1
                    </div>
                    <span className="font-display text-base font-bold tracking-wide text-[#1F2426] dark:text-off-white">
                      Make the work visible
                    </span>
                  </div>
                  <div className="font-body text-xs sm:text-[13px] text-[#6B7477] dark:text-stone-300 mt-1 pl-7.5 leading-relaxed">
                    Use Kaizen OS to give people the context, owner, status, and next action.
                  </div>
                </div>

                <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone-300/70 dark:border-stone-800 p-3.5 sm:p-4 shadow-2xs">
                  <div className="flex items-center gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-[#EAE8D4] dark:bg-[#343828] text-[#556970] dark:text-[#D5D37E] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      2
                    </div>
                    <span className="font-display text-base font-bold tracking-wide text-[#1F2426] dark:text-off-white">
                      Decide with evidence
                    </span>
                  </div>
                  <div className="font-body text-xs sm:text-[13px] text-[#6B7477] dark:text-stone-300 mt-1 pl-7.5 leading-relaxed">
                    Bring the relevant document, signal, or customer context into the decision record.
                  </div>
                </div>

                <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone-300/70 dark:border-stone-800 p-3.5 sm:p-4 shadow-2xs">
                  <div className="flex items-center gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-[#EAE8D4] dark:bg-[#343828] text-[#556970] dark:text-[#D5D37E] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      3
                    </div>
                    <span className="font-display text-base font-bold tracking-wide text-[#1F2426] dark:text-off-white">
                      Own the hand-off
                    </span>
                  </div>
                  <div className="font-body text-xs sm:text-[13px] text-[#6B7477] dark:text-stone-300 mt-1 pl-7.5 leading-relaxed">
                    Do not leave work in an ambiguous state; make the receiving person's next action explicit.
                  </div>
                </div>

                <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone-300/70 dark:border-stone-800 p-3.5 sm:p-4 shadow-2xs">
                  <div className="flex items-center gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-[#EAE8D4] dark:bg-[#343828] text-[#556970] dark:text-[#D5D37E] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      4
                    </div>
                    <span className="font-display text-base font-bold tracking-wide text-[#1F2426] dark:text-off-white">
                      Improve the system
                    </span>
                  </div>
                  <div className="font-body text-xs sm:text-[13px] text-[#6B7477] dark:text-stone-300 mt-1 pl-7.5 leading-relaxed">
                    When friction repeats, surface it and help improve the process rather than working around it silently.
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="font-mono text-[11px] text-[#6B7477] dark:text-ink-4">
                  {taskPrinciples?.completed
                    ? `Recorded · Saved ${taskPrinciples.completedAt || '25 Aug 2026, 06:23'}`
                    : 'Not yet recorded'}
                </div>

                <button
                  type="button"
                  disabled={taskPrinciples?.completed}
                  onClick={() => onToggleSubTask('1-3')}
                  className={`px-3 py-1.5 rounded font-body text-xs transition-colors ${
                    taskPrinciples?.completed
                      ? 'bg-[#BDC1C6] dark:bg-[#3C4449] text-white cursor-default'
                      : 'bg-[#556970] hover:bg-[#46575D] text-white cursor-pointer shadow-2xs font-medium'
                  }`}
                >
                  {taskPrinciples?.completed ? 'Principles acknowledged' : 'Acknowledge principle'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* MODAL FOOTER */}
        <div className="px-6 sm:px-8 py-4 bg-[#F8F7F3] dark:bg-[#15191B] border-t border-stone-300/60 dark:border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
          <div className="font-mono text-xs text-[#6B7477] dark:text-ink-4 order-2 sm:order-1 text-center sm:text-left">
            {completedCount} of 3 sub-tasks complete &middot; saved automatically
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto order-1 sm:order-2 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none border border-[#556970] dark:border-stone-400 text-[#1F2426] dark:text-off-white hover:bg-stone-200/40 dark:hover:bg-stone-800/40 px-6 py-2.5 rounded-xl font-body text-sm font-medium transition-colors cursor-pointer text-center"
            >
              Back to Overview
            </button>

            <button
              type="button"
              onClick={onAcknowledgeAll}
              className="flex-1 sm:flex-none bg-[#556970] hover:bg-[#46575D] text-white px-6 py-2.5 rounded-xl font-body text-sm font-medium transition-colors shadow-xs cursor-pointer flex items-center justify-center"
            >
              Record all Acknowledge
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
