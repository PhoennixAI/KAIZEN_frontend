'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Check,
  ChevronRight,
  Clock,
  Sparkles,
  FileText,
  ExternalLink,
  ShieldCheck,
  User,
  Calendar,
  Layers,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { WelcomeBriefModal, WelcomeBriefSection } from './WelcomeBriefModal';
import { CompleteProfileModal, CompleteProfileSection } from './CompleteProfileModal';
import { PolicyReviewActionModal } from './PolicyReviewActionModal';
import { PreviewDocumentModal } from './PreviewDocumentModal';
import { AskForHelpModal } from './AskForHelpModal';
import { ViewFullRecordModal, AuditEvent } from './ViewFullRecordModal';
import { ReviewWeek1Modal } from './ReviewWeek1Modal';
import { MarkReadyModal } from './MarkReadyModal';
import { toast } from '@/lib/toast';

export interface SubTask {
  id: string;
  title: string;
  subtitle: string;
  actionText: 'Open' | 'Edit' | 'Review' | 'Verify';
  completed: boolean;
  completedAt?: string;
}

export interface OnboardingStepData {
  step: number;
  title: string;
  headerSubtitle: string;
  sidebarSubtitle: string;
  whyItMatters: string;
  subTasks: SubTask[];
  auditRecords: string[];
  auditStatus?: string;
}

const DEFAULT_ONBOARDING_STEPS: OnboardingStepData[] = [
  {
    step: 1,
    title: 'Read the welcome brief',
    headerSubtitle: 'Company overview, values, and how we work',
    sidebarSubtitle: '0/3 DONE',
    whyItMatters: 'Build context before you build code. A short founder brief, values, and the operating principles behind Kaizen OS.',
    auditStatus: 'Not yet recorded',
    auditRecords: [
      'Welcome brief v1.2 - read receipt',
      'Completion is retained for the employee record and manager review.'
    ],
    subTasks: [
      {
        id: '1-1',
        title: "Read Valerie's welcome note",
        subtitle: 'Founder context · 4 min',
        actionText: 'Open',
        completed: false,
      },
      {
        id: '1-2',
        title: 'Review PhoennixAI core values',
        subtitle: 'How we show up · 3 values',
        actionText: 'Open',
        completed: false,
      },
      {
        id: '1-3',
        title: 'Acknowledge the operating principles',
        subtitle: 'Your working agreement · 4 principles',
        actionText: 'Open',
        completed: false,
      }
    ]
  },
  {
    step: 2,
    title: 'Complete your profile',
    headerSubtitle: 'Make your presence useful to the team',
    sidebarSubtitle: '0/4 DONE',
    whyItMatters: 'Make your presence useful to the team. These details power team visibility, meeting coordination, and Kairos context.',
    auditStatus: 'Saved 18 Aug 2026 · 08:10',
    auditRecords: [
      'Profile record - last saved 01 Aug 2026, 09:14'
    ],
    subTasks: [
      {
        id: '2-1',
        title: 'Add a profile photo',
        subtitle: 'Visible to your team in Kaizen OS',
        actionText: 'Edit',
        completed: false,
      },
      {
        id: '2-2',
        title: 'Write a short working bio',
        subtitle: 'What you are here to own and learn',
        actionText: 'Edit',
        completed: false,
      },
      {
        id: '2-3',
        title: 'Set working hours and timezone',
        subtitle: 'Used for calendar and huddle suggestions',
        actionText: 'Edit',
        completed: false,
      },
      {
        id: '2-4',
        title: 'Confirm your Kaizen handle',
        subtitle: 'Used for mentions and notifications',
        actionText: 'Edit',
        completed: false,
      }
    ]
  },
  {
    step: 3,
    title: 'Sign company policies',
    headerSubtitle: 'Employee handbook, data protection, NDA',
    sidebarSubtitle: '0/3 DONE',
    whyItMatters: 'Review the documents that protect the company and clarify how we work. Each acknowledgement is retained in your onboarding record.',
    auditStatus: 'Saved 18 Aug 2026 · 08:10',
    auditRecords: [
      'Policy acknowledgements · 2 of 3 complete',
      'Completion is retained for the employee record and manager review.'
    ],
    subTasks: [
      {
        id: '3-1',
        title: 'Review Employee Handbook v2.3',
        subtitle: '14 pages · preview available',
        actionText: 'Review',
        completed: false,
      },
      {
        id: '3-2',
        title: 'Review Data Protection & GDPR',
        subtitle: 'Required before production access',
        actionText: 'Review',
        completed: false,
      },
      {
        id: '3-3',
        title: 'Sign Non-Disclosure Agreement',
        subtitle: 'Digital signature required',
        actionText: 'Review',
        completed: false,
      }
    ]
  },
  {
    step: 4,
    title: 'Set up your tools',
    headerSubtitle: 'GitHub, Bitwarden, Supabase, Vercel, Render',
    sidebarSubtitle: '0/5 DONE',
    whyItMatters: 'Review the documents that protect the company and clarify how we work. Each acknowledgement is retained in your onboarding record.',
    auditStatus: 'Saved 18 Aug 2026 · 08:10',
    auditRecords: [
      'Connect GitHub Enterprise SSO reopened'
    ],
    subTasks: [
      {
        id: '4-1',
        title: 'Connect GitHub Enterprise SSO',
        subtitle: 'Verified · access to Kaizen OS repositories',
        actionText: 'Verify',
        completed: false,
      },
      {
        id: '4-2',
        title: 'Accept Bitwarden vault invite',
        subtitle: 'Verified · security tooling provisioned',
        actionText: 'Verify',
        completed: false,
      },
      {
        id: '4-3',
        title: 'Accept Supabase project invite',
        subtitle: 'Pending · invite sent 01 Aug 2026',
        actionText: 'Verify',
        completed: false,
      },
      {
        id: '4-4',
        title: 'Confirm Vercel preview access',
        subtitle: 'Pending · engineering approval',
        actionText: 'Verify',
        completed: false,
      },
      {
        id: '4-5',
        title: 'Confirm Render staging access',
        subtitle: 'Pending · engineering approval',
        actionText: 'Verify',
        completed: false,
      }
    ]
  },
  {
    step: 5,
    title: 'Review your week 1 plan',
    headerSubtitle: 'Day-by-day schedule and first assignments',
    sidebarSubtitle: '0/4 DONE',
    whyItMatters: 'Know what good first-week progress looks like. Your schedule, first 1:1, buddy check-in, and starter assignment are collected here.',
    auditStatus: 'Saved 18 Aug 2026 · 08:10',
    auditRecords: [
      'Week 1 plan · generated 01 Aug 2026, 08:30',
      'Manager Precious Onwukwe notified of week 1 agenda.'
    ],
    subTasks: [
      {
        id: '5-1',
        title: 'Review the day-by-day schedule',
        subtitle: 'Monday–Friday · 6 events',
        actionText: 'Open',
        completed: false,
      },
      {
        id: '5-2',
        title: 'Confirm your manager 1:1',
        subtitle: 'Tuesday · Precious Onwukwe',
        actionText: 'Open',
        completed: false,
      },
      {
        id: '5-3',
        title: 'Open your starter assignment',
        subtitle: 'PAI-DEL-042 · first contribution',
        actionText: 'Open',
        completed: false,
      },
      {
        id: '5-4',
        title: 'Acknowledge the Week 1 plan',
        subtitle: 'Makes the plan visible to your manager',
        actionText: 'Open',
        completed: false,
      }
    ]
  },
  {
    step: 6,
    title: 'Mark yourself ready',
    headerSubtitle: 'Confirm setup complete and join the team',
    sidebarSubtitle: '0/4 DONE',
    whyItMatters: 'A final readiness check. Your work buddy and manager can see what is complete before you graduate from New Joiner to Team Member.',
    auditStatus: 'Saved 18 Aug 2026 · 08:10',
    auditRecords: [
      'Graduation record · not yet submitted'
    ],
    subTasks: [
      {
        id: '6-1',
        title: 'Confirm your profile is complete',
        subtitle: 'Required before graduation',
        actionText: 'Open',
        completed: false,
      },
      {
        id: '6-2',
        title: 'Confirm tools and policies are complete',
        subtitle: 'No unresolved onboarding blockers',
        actionText: 'Open',
        completed: false,
      },
      {
        id: '6-3',
        title: 'Ask your Work Buddy for sign-off',
        subtitle: 'Mayah Shobooye · pending',
        actionText: 'Open',
        completed: false,
      },
      {
        id: '6-4',
        title: 'Mark yourself ready',
        subtitle: 'Unlocks the Team Member workspace',
        actionText: 'Open',
        completed: false,
      }
    ]
  }
];

const STORAGE_KEY = 'kaizen_staff_onboarding_state';

interface StaffOnboardingModalProps {
  isOpen: boolean;
  initialStep?: number;
  userName?: string;
  onClose: () => void;
  onStateChange?: (steps: OnboardingStepData[], activeStep: number) => void;
}

export function StaffOnboardingModal({
  isOpen,
  initialStep = 1,
  userName = 'Lena',
  onClose,
  onStateChange
}: StaffOnboardingModalProps) {
  const [stepsData, setStepsData] = useState<OnboardingStepData[]>(DEFAULT_ONBOARDING_STEPS);
  const [currentStep, setCurrentStep] = useState<number>(initialStep);
  const [activeActionTask, setActiveActionTask] = useState<{ step: number; task: SubTask } | null>(null);
  const [isWelcomeBriefOpen, setIsWelcomeBriefOpen] = useState(false);
  const [welcomeBriefSection, setWelcomeBriefSection] = useState<WelcomeBriefSection>('valerie');
  const [isCompleteProfileOpen, setIsCompleteProfileOpen] = useState(false);
  const [completeProfileSection, setCompleteProfileSection] = useState<CompleteProfileSection>('photo');
  const [activePolicyTask, setActivePolicyTask] = useState<SubTask | null>(null);
  const [isPreviewDocOpen, setIsPreviewDocOpen] = useState(false);
  const [previewDocTitle, setPreviewDocTitle] = useState('');
  const [showGraduationConfetti, setShowGraduationConfetti] = useState(false);
  const [isAskForHelpOpen, setIsAskForHelpOpen] = useState(false);
  const [isViewFullRecordOpen, setIsViewFullRecordOpen] = useState(false);
  const [customAuditEvents, setCustomAuditEvents] = useState<AuditEvent[]>([]);
  const [isReviewWeek1Open, setIsReviewWeek1Open] = useState(false);
  const [reviewWeek1ActionId, setReviewWeek1ActionId] = useState<string>('5-1');
  const [isMarkReadyOpen, setIsMarkReadyOpen] = useState(false);
  const [markReadyActionId, setMarkReadyActionId] = useState<string>('6-1');

  // Initialize from storage or default
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === 6) {
          // Keep Step 1 titles/subtitles up to date with the latest design while preserving completion state
          const merged = parsed.map((stepItem: OnboardingStepData) => {
            if (stepItem.step === 1) {
              const defaultStep1 = DEFAULT_ONBOARDING_STEPS[0];
              const updatedSubTasks = defaultStep1.subTasks.map((defTask) => {
                const existing = stepItem.subTasks?.find((t) => t.id === defTask.id);
                return {
                  ...defTask,
                  completed: existing?.completed || false,
                  completedAt: existing?.completedAt,
                };
              });
              return {
                ...stepItem,
                title: defaultStep1.title,
                subTasks: updatedSubTasks,
              };
            }
            if (stepItem.step === 4) {
              return {
                ...stepItem,
                auditRecords: DEFAULT_ONBOARDING_STEPS[3].auditRecords,
              };
            }
            return stepItem;
          });
          setStepsData(merged);
          return;
        }
      }
    } catch (e) {
      console.error('Failed to load onboarding state from localStorage:', e);
    }
  }, []);

  // Update step when initialStep prop changes
  useEffect(() => {
    if (initialStep >= 1 && initialStep <= 6) {
      setCurrentStep(initialStep);
    }
  }, [initialStep, isOpen]);

  // Persist state changes
  const saveState = (newSteps: OnboardingStepData[]) => {
    setStepsData(newSteps);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newSteps));
    } catch (e) {
      console.error('Failed to save onboarding state:', e);
    }
    if (onStateChange) {
      onStateChange(newSteps, currentStep);
    }
  };

  const handleSupportRequestSubmitted = (data: {
    route: 'People/HR' | 'Manager & Work Buddy';
    urgency: string;
    preferredResponse: string;
    message: string;
  }) => {
    const newEvent: AuditEvent = {
      id: `supp-${Date.now()}`,
      title: `Support requested · ${data.route}`,
      subtitle: `Urgency: ${data.urgency.split(' - ')[0]} · Route: ${data.route}${data.message ? ` · "${data.message.slice(0, 40)}..."` : ''}`,
      timestamp: 'Just now',
      category: 'support',
    };
    setCustomAuditEvents((prev) => [newEvent, ...prev]);
    toast.success(
      'Support request sent',
      `Your request has been routed to ${data.route}. Urgency: ${data.urgency.split(' - ')[0]}.`
    );
  };

  if (!isOpen) return null;

  const currentStepData = stepsData.find(s => s.step === currentStep) || stepsData[0];
  const completedSubTasksCount = currentStepData.subTasks.filter(t => t.completed).length;
  const totalSubTasksCount = currentStepData.subTasks.length;
  const isStepComplete = completedSubTasksCount === totalSubTasksCount && totalSubTasksCount > 0;

  // Toggle single subtask
  const handleToggleSubTask = (taskId: string) => {
    const targetStep = parseInt(taskId.split('-')[0], 10) || currentStep;
    const newSteps = stepsData.map(s => {
      if (s.step !== targetStep) return s;
      const updatedTasks = s.subTasks.map(task => {
        if (task.id === taskId) {
          const nextCompleted = !task.completed;
          return {
            ...task,
            completed: nextCompleted,
            completedAt: nextCompleted ? new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' - ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : undefined
          };
        }
        return task;
      });

      const completedCount = updatedTasks.filter(t => t.completed).length;
      return {
        ...s,
        subTasks: updatedTasks,
        sidebarSubtitle: completedCount === updatedTasks.length ? 'Complete' : `${completedCount}/${updatedTasks.length} DONE`,
        auditStatus: completedCount > 0 ? `Saved ${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} · ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : s.auditStatus
      };
    });

    saveState(newSteps);
  };

  // Acknowledge all 3 sub-tasks in Step 1 (Welcome Brief)
  const handleAcknowledgeAllStep1 = () => {
    const nowStr =
      new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) +
      ' - ' +
      new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newSteps = stepsData.map((s) => {
      if (s.step !== 1) return s;
      const allCompletedTasks = s.subTasks.map((t) => ({
        ...t,
        completed: true,
        completedAt: t.completedAt || nowStr,
      }));
      return {
        ...s,
        subTasks: allCompletedTasks,
        sidebarSubtitle: 'Complete',
        auditStatus: `Saved ${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} · ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      };
    });

    saveState(newSteps);
  };

  // Save all 4 sub-tasks in Step 2 (Complete Profile)
  const handleSaveAllProfile = () => {
    const nowStr =
      new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) +
      ' - ' +
      new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newSteps = stepsData.map((s) => {
      if (s.step !== 2) return s;
      const allCompletedTasks = s.subTasks.map((t) => ({
        ...t,
        completed: true,
        completedAt: t.completedAt || nowStr,
      }));
      return {
        ...s,
        subTasks: allCompletedTasks,
        sidebarSubtitle: 'Complete',
        auditStatus: `Saved ${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} · ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      };
    });

    saveState(newSteps);
  };

  // Confirm single policy review (Step 3)
  const handleConfirmPolicyReview = (taskId: string) => {
    handleToggleSubTask(taskId);
    setActivePolicyTask(null);
  };

  // Open DocViewer modal
  const handleOpenDocViewer = (task: SubTask) => {
    setPreviewDocTitle(task.title);
    setIsPreviewDocOpen(true);
  };

  // Mark all subtasks in current step as complete and proceed to next step
  const handleMarkStepComplete = () => {
    const newSteps = stepsData.map(s => {
      if (s.step !== currentStep) return s;
      const allCompletedTasks = s.subTasks.map(t => ({
        ...t,
        completed: true,
        completedAt: t.completedAt || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' - ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }));
      return {
        ...s,
        subTasks: allCompletedTasks,
        sidebarSubtitle: 'Complete',
        auditStatus: `Saved ${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} · ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
      };
    });

    saveState(newSteps);

    if (currentStep < 6) {
      setCurrentStep(prev => prev + 1);
    } else {
      setShowGraduationConfetti(true);
      setTimeout(() => {
        setShowGraduationConfetti(false);
      }, 4000);
    }
  };

  // Calculate percentage for progress bar (Step 1 = 16.66%, Step 6 = 100%)
  const progressPercent = Math.min(100, Math.max(0, (currentStep / 6) * 100));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/60 backdrop-blur-xs transition-opacity duration-300 animate-fadeIn overflow-y-auto">

      {/* Modal Container */}
      <div
        className="relative w-full max-w-[1180px] bg-[#F7F6F1] dark:bg-[#15191B] border border-stone/70 dark:border-stone/20 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-[#1F2426] dark:text-off-white my-auto max-h-[95vh]"
        onClick={(e) => e.stopPropagation()}
      >

        {/* TOP HEADER */}
        <div className="px-6 sm:px-8 pt-6 pb-5 flex items-start justify-between bg-[#F7F6F1] dark:bg-[#15191B] z-10 shrink-0">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-widest text-[#6B7477] dark:text-ink-4 mb-1">
              ONBOARDING RECORD &middot; STEP {currentStep} OF 6
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-[#1F2426] dark:text-off-white leading-tight">
              {currentStepData.title}
            </h1>
            <p className="font-body italic text-xs sm:text-[13px] text-[#6B7477] dark:text-ink-4 mt-0.5">
              {currentStepData.headerSubtitle}
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-stone/50 dark:border-stone/20 hover:bg-stone/20 dark:hover:bg-stone/10 flex items-center justify-center text-[#6B7477] dark:text-ink-4 hover:text-[#1F2426] dark:hover:text-white transition-colors cursor-pointer shadow-2xs"
            aria-label="Close modal"
          >
            <X className="w-5 h-5 stroke-[2]" />
          </button>
        </div>

        {/* PROGRESS BAR TRACK */}
        <div className="w-full bg-[#E2E1D7] dark:bg-stone/20 h-[3.5px] relative overflow-hidden shrink-0">
          <div
            className="h-full bg-[#47B881] transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* MAIN BODY (2-COLUMN) */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          {/* LEFT SIDEBAR: Step 1-6 List (lg:col-span-4) */}
          <div className="lg:col-span-4 space-y-2.5">
            {stepsData.map((stepItem) => {
              const isStepDone = stepItem.subTasks.every(t => t.completed) && stepItem.subTasks.length > 0;
              const isCurrent = stepItem.step === currentStep;
              const completedCount = stepItem.subTasks.filter(t => t.completed).length;
              const totalCount = stepItem.subTasks.length;

              // Card styling
              let cardBg = 'bg-[#EFEFE8]/70 dark:bg-[#1A1F22]/70 border-transparent text-[#1F2426] dark:text-off-white opacity-85';
              let circleContent;

              if (isCurrent) {
                cardBg = 'bg-[#DCE1E1] dark:bg-[#1F2729] border-stone/40 dark:border-stone/30 shadow-2xs opacity-100 ring-1 ring-stone/30';
              }

              if (isStepDone) {
                circleContent = (
                  <div className="w-6 h-6 rounded-full bg-[#47B881] text-white flex items-center justify-center shrink-0 shadow-2xs">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                );
              } else {
                circleContent = (
                  <div className={`w-6 h-6 rounded-full border flex items-center justify-center font-mono text-xs shrink-0 ${isCurrent
                      ? 'border-[#556970] text-[#556970] dark:border-stone-300 dark:text-white font-semibold'
                      : 'border-stone-400/60 dark:border-stone-600 text-[#6B7477] dark:text-ink-4'
                    }`}>
                    {stepItem.step}
                  </div>
                );
              }

              return (
                <div
                  key={stepItem.step}
                  onClick={() => setCurrentStep(stepItem.step)}
                  className={`p-3 sm:py-3.5 sm:px-4 rounded-xl border transition-all cursor-pointer flex items-center gap-3 hover:opacity-100 ${cardBg}`}
                >
                  {circleContent}
                  <div className="min-w-0 flex-1">
                    <div className={`font-display text-[16px] sm:text-[17px] tracking-wide leading-tight truncate ${isCurrent ? 'font-bold text-[#1F2426] dark:text-white' : 'font-medium'}`}>
                      {stepItem.title}
                    </div>
                    <div className="font-mono text-[10.5px] text-[#6B7477] dark:text-ink-4 mt-0.5">
                      {isStepDone ? 'Complete' : `${completedCount}/${totalCount} DONE`}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* RIGHT MAIN PANEL (lg:col-span-8) */}
          <div className="lg:col-span-8 space-y-4">

            {/* WHY IT MATTERS HERO CARD */}
            <div
              className="p-5 sm:p-6 rounded-xl relative overflow-hidden shadow-xs text-white flex flex-col justify-center min-h-[110px] border border-stone/20"
              style={{ background: 'linear-gradient(80.6deg, #556970 47.88%, #aba944)' }}
            >
              <h2 className="font-display text-2xl sm:text-[26px] font-bold tracking-wide text-white mb-1 leading-snug">
                Why it matters
              </h2>
              <p className="font-body italic text-xs sm:text-[13.5px] text-[#E5E7E6] leading-relaxed max-w-2xl">
                {currentStepData.whyItMatters}
              </p>
            </div>

            {/* SUB-TASKS LIST */}
            <div className="space-y-2.5">
              {currentStepData.subTasks.map((task) => {
                const isChecked = task.completed;

                return (
                  <div
                    key={task.id}
                    className={`rounded-xl border px-4 py-3.5 transition-all flex items-center justify-between gap-3.5 shadow-2xs ${isChecked
                        ? 'bg-[#F2F1E4] dark:bg-[#202724] border-[#ABA944]/40 dark:border-[#ABA944]/30'
                        : 'bg-white dark:bg-[#1A1F22] border-stone/40 dark:border-stone/20 hover:border-stone/60'
                      }`}
                  >
                    {/* Checkbox & Title */}
                    <div
                      onClick={() => handleToggleSubTask(task.id)}
                      className="flex items-center gap-3.5 min-w-0 flex-1 cursor-pointer select-none"
                    >
                      {/* Square Checkbox matching step-1 vs finished step-1 */}
                      <div className={`w-5 h-5 rounded-[4px] flex items-center justify-center shrink-0 transition-colors ${isChecked
                          ? 'bg-[#49575B] dark:bg-[#47B881] text-white shadow-2xs'
                          : 'border border-stone-400 dark:border-stone-600 bg-white dark:bg-[#232B2E] hover:border-stone-500'
                        }`}>
                        {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className={`font-display text-[16px] sm:text-[17px] tracking-wide leading-tight truncate ${isChecked
                            ? 'line-through text-[#1F2426]/70 dark:text-off-white/70 font-normal'
                            : 'font-semibold text-[#1F2426] dark:text-off-white'
                          }`}>
                          {task.title}
                        </div>
                        <div className="font-body text-xs text-[#6B7477] dark:text-ink-4 mt-0.5 truncate">
                          {isChecked && task.completedAt
                            ? `${task.subtitle} - Saved ${task.completedAt}`
                            : task.subtitle
                          }
                        </div>
                      </div>
                    </div>

                    {/* Action Button (Open / Edit / Review / Verify) */}
                    <button
                      onClick={() => {
                        if (currentStep === 1) {
                          let targetSec: WelcomeBriefSection = 'valerie';
                          if (task.id === '1-2') targetSec = 'values';
                          if (task.id === '1-3') targetSec = 'principles';
                          setWelcomeBriefSection(targetSec);
                          setIsWelcomeBriefOpen(true);
                        } else if (currentStep === 2) {
                          let targetSec: CompleteProfileSection = 'photo';
                          if (task.id === '2-2') targetSec = 'bio';
                          if (task.id === '2-3') targetSec = 'hours';
                          if (task.id === '2-4') targetSec = 'handle';
                          setCompleteProfileSection(targetSec);
                          setIsCompleteProfileOpen(true);
                        } else if (currentStep === 3) {
                          setActivePolicyTask(task);
                        } else if (currentStep === 5) {
                          setReviewWeek1ActionId(task.id);
                          setIsReviewWeek1Open(true);
                        } else if (currentStep === 6) {
                          setMarkReadyActionId(task.id);
                          setIsMarkReadyOpen(true);
                        } else {
                          setActiveActionTask({ step: currentStep, task });
                        }
                      }}
                      className="px-3 sm:px-3.5 py-1 rounded-[6px] border border-stone/50 dark:border-stone/30 text-xs font-body text-[#1F2426] dark:text-off-white hover:bg-stone/20 dark:hover:bg-stone/10 transition-colors shadow-2xs shrink-0 cursor-pointer font-medium"
                    >
                      {task.actionText}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* STEP 4 BELOW: BLOCKED AND NEED SUPPORT? */}
            {currentStep === 4 && (
              <div className="pt-2 pb-1">
                <h3 className="font-display text-2xl font-bold tracking-wide text-[#1F2426] dark:text-off-white">
                  Blocked and need support?
                </h3>
                <p className="font-body italic text-[13.5px] text-[#6B7477] dark:text-ink-4 mt-1 mb-3.5 leading-relaxed">
                  Ask for help without opening a generic chat. Kaizen OS will attach the exact tool, provisioning state, and onboarding record ID to the routed request.
                </p>
                <button
                  type="button"
                  onClick={() => setIsAskForHelpOpen(true)}
                  className="bg-[#556970] hover:bg-[#46575D] text-white px-5 py-2 rounded-lg font-body text-sm font-medium transition-colors shadow-2xs cursor-pointer inline-flex items-center"
                >
                  Ask for help
                </button>
              </div>
            )}

            {/* EVIDENCE & AUDIT TRAIL CARD */}
            <div className="bg-white dark:bg-[#1A1F22] rounded-xl p-5 border border-stone/40 dark:border-stone/20 shadow-2xs">
              <div className="flex items-center justify-between gap-1 pb-3 border-b border-stone/20 dark:border-stone/10">
                <span className="font-mono text-[11px] uppercase tracking-widest text-[#1F2426] dark:text-off-white font-medium">
                  EVIDENCE & AUDIT TRAIL
                </span>
                {currentStep === 4 ? (
                  <button
                    type="button"
                    onClick={() => setIsViewFullRecordOpen(true)}
                    className="px-2.5 py-1 rounded-[6px] border border-stone-300 dark:border-stone-700 text-[11px] font-mono text-[#556970] dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer shadow-2xs"
                  >
                    View full record
                  </button>
                ) : (
                  <span className="font-mono text-[11px] text-[#6B7477] dark:text-ink-4">
                    {currentStepData.auditStatus || 'Saved 18 Aug 2026 · 08:10'}
                  </span>
                )}
              </div>

              <div className="pt-3 space-y-2.5">
                {currentStepData.auditRecords.map((rec, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-[13px] font-body text-[#1F2426] dark:text-off-white">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#ABA944] mt-1.5 shrink-0" />
                    <span className="leading-relaxed">{rec}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* MODAL FOOTER */}
        <div className="px-6 sm:px-8 py-4 bg-[#F7F6F1] dark:bg-[#15191B] border-t border-stone/30 dark:border-stone/20 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
          <div className="font-mono text-xs text-[#6B7477] dark:text-ink-4 order-2 sm:order-1 text-center sm:text-left">
            {completedSubTasksCount} of {totalSubTasksCount} sub-tasks complete &middot; saved automatically
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto order-1 sm:order-2 justify-end">
            <button
              onClick={onClose}
              className="flex-1 sm:flex-none border border-[#556970]/80 dark:border-stone/30 text-[#1F2426] dark:text-off-white hover:bg-stone/20 dark:hover:bg-stone/10 px-5 sm:px-6 py-2.5 rounded-lg font-body text-sm font-medium transition-colors cursor-pointer text-center"
            >
              Back to Home
            </button>

            <button
              onClick={handleMarkStepComplete}
              className="flex-1 sm:flex-none bg-[#556970] hover:bg-[#46575D] text-white px-5 sm:px-6 py-2.5 rounded-lg font-body text-sm font-medium transition-colors shadow-xs cursor-pointer flex items-center justify-center gap-2"
            >
              {isStepComplete && currentStep === 6
                ? 'Complete onboarding'
                : isStepComplete
                  ? 'Next step'
                  : 'Mark step complete'
              }
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>

      {/* SUB-TASK INTERACTIVE ACTION MODAL / DRAWER */}
      {activeActionTask && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fadeIn">
          <div
            className="w-full max-w-lg bg-white dark:bg-[#1A1F22] rounded-2xl border border-stone/60 dark:border-stone/30 shadow-2xl p-6 text-[#1F2426] dark:text-off-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-stone/20 dark:border-stone/10">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#ABA944] font-semibold">
                  Step {activeActionTask.step} Action
                </span>
              </div>
              <button
                onClick={() => setActiveActionTask(null)}
                className="p-1.5 rounded-lg hover:bg-stone/20 text-[#6B7477] dark:text-ink-4 hover:text-[#1F2426] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h3 className="font-display text-xl sm:text-2xl font-bold tracking-wide mb-1">
              {activeActionTask.task.title}
            </h3>
            <p className="font-body text-xs text-[#6B7477] dark:text-ink-4 mb-4">
              {activeActionTask.task.subtitle}
            </p>

            {/* Contextual Action Content */}
            <div className="bg-[#F7F6F1] dark:bg-[#15191B] p-4 rounded-xl border border-stone/30 dark:border-stone/10 text-xs sm:text-[13px] leading-relaxed mb-6 font-body">
              {activeActionTask.task.actionText === 'Open' && (
                <div className="space-y-2">
                  <p className="font-semibold text-[#1F2426] dark:text-white font-display text-sm tracking-wide">
                    Document Context:
                  </p>
                  <p className="text-[#6B7477] dark:text-ink-4 font-body">
                    Welcome to the core Kaizen OS team repository and handbook. Please read through and confirm you understand the team operational rhythms and architectural commitments.
                  </p>
                </div>
              )}

              {activeActionTask.task.actionText === 'Edit' && (
                <div className="space-y-3">
                  <p className="font-semibold text-[#1F2426] dark:text-white font-display text-sm tracking-wide">
                    Profile Configuration:
                  </p>
                  <div className="space-y-2 font-mono text-xs">
                    <div className="flex items-center justify-between p-2 rounded bg-white dark:bg-[#20272A] border border-stone/20">
                      <span>Status</span>
                      <span className="text-[#47B881] font-semibold">Synchronized</span>
                    </div>
                  </div>
                </div>
              )}

              {activeActionTask.task.actionText === 'Review' && (
                <div className="space-y-2">
                  <p className="font-semibold text-[#1F2426] dark:text-white font-display text-sm tracking-wide">
                    Policy Acknowledgment:
                  </p>
                  <p className="text-[#6B7477] dark:text-ink-4 font-body">
                    By confirming this step, you acknowledge that you have reviewed the required policy documents and agree to uphold company data security and confidentiality standards.
                  </p>
                </div>
              )}

              {activeActionTask.task.actionText === 'Verify' && (
                <div className="space-y-2">
                  <p className="font-semibold text-[#1F2426] dark:text-white font-display text-sm tracking-wide">
                    Integration &amp; SSO Verification:
                  </p>
                  <p className="text-[#6B7477] dark:text-ink-4 font-body">
                    Checking identity federation tokens and organization directory bindings...
                  </p>
                  <div className="flex items-center gap-2 text-xs font-mono text-[#47B881] pt-1">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Credentials Verified &amp; Active</span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setActiveActionTask(null)}
                className="px-4 py-2 rounded-lg border border-stone/40 text-xs font-body hover:bg-stone/10 font-medium"
              >
                Close
              </button>
              <button
                onClick={() => {
                  if (!activeActionTask.task.completed) {
                    handleToggleSubTask(activeActionTask.task.id);
                  }
                  setActiveActionTask(null);
                }}
                className="px-4 py-2 rounded-lg bg-[#556970] text-white text-xs font-body font-medium hover:bg-[#46575D] shadow-xs flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{activeActionTask.task.completed ? 'Acknowledge' : 'Mark as Done'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CELEBRATION TOAST WHEN ONBOARDING IS FULLY READY */}
      {showGraduationConfetti && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-70 bg-[#47B881] text-white px-6 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 animate-slide-up font-body">
          <Sparkles className="w-5 h-5" />
          <span className="font-medium text-sm">🎉 Congratulations! You have completed your Kaizen OS onboarding.</span>
        </div>
      )}

      {/* STEP 1 WELCOME BRIEF MODAL */}
      <WelcomeBriefModal
        isOpen={isWelcomeBriefOpen}
        initialSection={welcomeBriefSection}
        onClose={() => setIsWelcomeBriefOpen(false)}
        subTasks={stepsData.find((s) => s.step === 1)?.subTasks || []}
        onToggleSubTask={(taskId) => {
          handleToggleSubTask(taskId);
        }}
        onAcknowledgeAll={handleAcknowledgeAllStep1}
        userName={userName}
      />

      {/* STEP 2 COMPLETE PROFILE MODAL */}
      <CompleteProfileModal
        isOpen={isCompleteProfileOpen}
        initialSection={completeProfileSection}
        onClose={() => setIsCompleteProfileOpen(false)}
        subTasks={stepsData.find((s) => s.step === 2)?.subTasks || []}
        onToggleSubTask={(taskId) => {
          handleToggleSubTask(taskId);
        }}
        onSaveAll={handleSaveAllProfile}
        userName={userName}
      />

      {/* STEP 3 POLICY REVIEW ACTION MODAL */}
      <PolicyReviewActionModal
        isOpen={!!activePolicyTask}
        task={activePolicyTask}
        onClose={() => setActivePolicyTask(null)}
        onConfirm={handleConfirmPolicyReview}
        onOpenDocViewer={handleOpenDocViewer}
      />

      {/* DOCUMENT PREVIEW MODAL */}
      <PreviewDocumentModal
        isOpen={isPreviewDocOpen}
        onClose={() => setIsPreviewDocOpen(false)}
        onRequestChanges={() => setIsPreviewDocOpen(false)}
        onApprove={() => {
          if (activePolicyTask) {
            handleConfirmPolicyReview(activePolicyTask.id);
          }
          setIsPreviewDocOpen(false);
        }}
      />

      {/* STEP 4 ASK FOR HELP SLIDE-OVER */}
      <AskForHelpModal
        isOpen={isAskForHelpOpen}
        onClose={() => setIsAskForHelpOpen(false)}
        contextStepTitle="Connect GitHub Enterprise SSO"
        onSubmitHelpRequest={handleSupportRequestSubmitted}
      />

      {/* VIEW FULL RECORD MODAL */}
      <ViewFullRecordModal
        isOpen={isViewFullRecordOpen}
        onClose={() => setIsViewFullRecordOpen(false)}
        recordOwnerName={userName || 'Lena Okafor'}
        recordCode="ONB-LO-001"
        recordId="686"
        completedCount={completedSubTasksCount}
        totalCount={totalSubTasksCount}
        customEvents={customAuditEvents}
      />

      {/* STEP 5 REVIEW YOUR WEEK 1 MODAL */}
      <ReviewWeek1Modal
        isOpen={isReviewWeek1Open}
        initialActionId={reviewWeek1ActionId}
        onClose={() => setIsReviewWeek1Open(false)}
        subTasks={stepsData.find((s) => s.step === 5)?.subTasks || []}
        onToggleSubTask={(taskId) => {
          handleToggleSubTask(taskId);
        }}
        userName={userName}
      />

      {/* STEP 6 MARK YOURSELF READY MODAL */}
      <MarkReadyModal
        isOpen={isMarkReadyOpen}
        initialActionId={markReadyActionId}
        onClose={() => setIsMarkReadyOpen(false)}
        subTasks={stepsData.find((s) => s.step === 6)?.subTasks || []}
        onToggleSubTask={(taskId) => {
          handleToggleSubTask(taskId);
        }}
        userName={userName}
      />

    </div>
  );
}
