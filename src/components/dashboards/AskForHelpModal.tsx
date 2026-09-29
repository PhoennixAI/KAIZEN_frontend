'use client';

import React, { useState } from 'react';
import { X, ChevronDown, Check } from 'lucide-react';
import { toast } from '@/lib/toast';

interface AskForHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  contextStepTitle?: string;
  onSubmitHelpRequest?: (data: {
    route: 'People/HR' | 'Manager & Work Buddy';
    urgency: string;
    preferredResponse: string;
    message: string;
  }) => void;
}

export function AskForHelpModal({
  isOpen,
  onClose,
  contextStepTitle = 'Connect GitHub Enterprise SSO',
  onSubmitHelpRequest,
}: AskForHelpModalProps) {
  const [route, setRoute] = useState<'People/HR' | 'Manager & Work Buddy'>('People/HR');
  const [urgency, setUrgency] = useState('Normal - Response within one working day');
  const [preferredResponse, setPreferredResponse] = useState('Kaisen OS - Inbox');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      if (onSubmitHelpRequest) {
        onSubmitHelpRequest({
          route,
          urgency,
          preferredResponse,
          message,
        });
      } else {
        toast.success(
          'Support request sent',
          `Your request has been routed to ${route}. Urgency: ${urgency.split(' - ')[0]}.`
        );
      }
      setIsSubmitting(false);
      onClose();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-70 flex justify-end bg-black/60 backdrop-blur-xs transition-opacity duration-300 animate-fadeIn overflow-hidden">
      {/* Slide-over panel */}
      <div
        className="relative w-full max-w-[560px] bg-[#F8F7F3] dark:bg-[#15191B] border-l border-stone-300/80 dark:border-stone-800 shadow-2xl flex flex-col h-full overflow-hidden text-[#1F2426] dark:text-off-white animate-slide-in-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* TOP HEADER */}
        <div className="px-6 sm:px-8 pt-6 pb-4 flex items-start justify-between bg-[#F8F7F3] dark:bg-[#15191B] border-b border-stone-200 dark:border-stone-800 shrink-0">
          <div>
            <div className="font-mono text-[10.5px] uppercase tracking-wider text-[#ABA944] font-semibold mb-1">
              ONBOARDING SUPPORT
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-wide text-[#1F2426] dark:text-off-white leading-tight">
              Ask for help
            </h2>
            <p className="font-body italic text-xs sm:text-[13px] text-[#6B7477] dark:text-ink-4 mt-0.5">
              Context included: Step 4 &middot; {contextStepTitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-200/50 dark:hover:bg-stone-800/50 flex items-center justify-center text-[#6B7477] dark:text-ink-4 hover:text-[#1F2426] dark:hover:text-white transition-colors cursor-pointer shadow-2xs"
            aria-label="Close ask for help slide-over"
          >
            <X className="w-5 h-5 stroke-[2]" />
          </button>
        </div>

        {/* SCROLLABLE FORM BODY */}
        <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-5 space-y-5">
          {/* CONTEXT CAPTURED NOTICE BOX */}
          <div className="bg-[#EAE8D6] dark:bg-[#232B25] border border-[#DDDCC8] dark:border-stone-700/60 rounded-xl p-4 shadow-2xs">
            <h3 className="font-display text-base sm:text-[17px] font-bold tracking-wide text-[#1F2426] dark:text-off-white">
              We have captured the context.
            </h3>
            <p className="font-body italic text-xs sm:text-[13px] text-[#6B7477] dark:text-stone-300 mt-1 leading-relaxed">
              {contextStepTitle} will be included with your onboarding record ID, current step, and recent completion evidence. You do not need to repeat it.
            </p>
          </div>

          {/* ROUTE THIS REQUEST */}
          <div>
            <label className="block font-mono text-xs text-[#6B7477] dark:text-ink-4 mb-2">
              Route this request
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* People/HR */}
              <div
                onClick={() => setRoute('People/HR')}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-start gap-3 shadow-2xs ${
                  route === 'People/HR'
                    ? 'bg-[#EFEFE8] dark:bg-[#20272A] border-stone-600 dark:border-stone-400 ring-1 ring-stone-400/50'
                    : 'bg-white dark:bg-[#1A1F22] border-stone-300/80 dark:border-stone-800 hover:border-stone-400'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full border flex items-center justify-center mt-0.5 shrink-0 ${
                    route === 'People/HR'
                      ? 'border-[#556970] dark:border-stone-300'
                      : 'border-stone-400 dark:border-stone-600'
                  }`}
                >
                  {route === 'People/HR' && (
                    <div className="w-2 h-2 rounded-full bg-[#556970] dark:bg-stone-300" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-base font-bold tracking-wide text-[#1F2426] dark:text-off-white leading-tight">
                    People/HR
                  </div>
                  <p className="font-body text-xs text-[#6B7477] dark:text-stone-300 mt-1 leading-snug">
                    Access, policy, wellbeing, or onboarding support
                  </p>
                </div>
              </div>

              {/* Manager & Work Buddy */}
              <div
                onClick={() => setRoute('Manager & Work Buddy')}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-start gap-3 shadow-2xs ${
                  route === 'Manager & Work Buddy'
                    ? 'bg-[#EFEFE8] dark:bg-[#20272A] border-stone-600 dark:border-stone-400 ring-1 ring-stone-400/50'
                    : 'bg-white dark:bg-[#1A1F22] border-stone-300/80 dark:border-stone-800 hover:border-stone-400'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full border flex items-center justify-center mt-0.5 shrink-0 ${
                    route === 'Manager & Work Buddy'
                      ? 'border-[#556970] dark:border-stone-300'
                      : 'border-stone-400 dark:border-stone-600'
                  }`}
                >
                  {route === 'Manager & Work Buddy' && (
                    <div className="w-2 h-2 rounded-full bg-[#556970] dark:bg-stone-300" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-base font-bold tracking-wide text-[#1F2426] dark:text-off-white leading-tight">
                    Manager &amp; Work Buddy
                  </div>
                  <p className="font-body text-xs text-[#6B7477] dark:text-stone-300 mt-1 leading-snug">
                    Role context, delivery or first week guidance.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* URGENCY DROPDOWN */}
          <div>
            <label className="block font-mono text-xs text-[#6B7477] dark:text-ink-4 mb-1.5">
              Urgency
            </label>
            <div className="relative">
              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value)}
                className="w-full rounded-xl border border-stone-300/80 dark:border-stone-800 bg-white dark:bg-[#1A1F22] px-4 py-3 font-body text-sm text-[#1F2426] dark:text-off-white appearance-none focus:outline-hidden focus:ring-1 focus:ring-[#556970] shadow-2xs pr-10 cursor-pointer"
              >
                <option value="Normal - Response within one working day">
                  Normal - Response within one working day
                </option>
                <option value="Blocked - Work cannot continue">
                  Blocked - Work cannot continue
                </option>
                <option value="Time sensitive - Meeting or deadline affected">
                  Time sensitive - Meeting or deadline affected
                </option>
              </select>
              <ChevronDown className="w-4 h-4 text-[#6B7477] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* PREFERRED RESPONSE DROPDOWN */}
          <div>
            <label className="block font-mono text-xs text-[#6B7477] dark:text-ink-4 mb-1.5">
              Preferred response
            </label>
            <div className="relative">
              <select
                value={preferredResponse}
                onChange={(e) => setPreferredResponse(e.target.value)}
                className="w-full rounded-xl border border-stone-300/80 dark:border-stone-800 bg-white dark:bg-[#1A1F22] px-4 py-3 font-body text-sm text-[#1F2426] dark:text-off-white appearance-none focus:outline-hidden focus:ring-1 focus:ring-[#556970] shadow-2xs pr-10 cursor-pointer"
              >
                <option value="Kaisen OS - Inbox">Kaisen OS - Inbox</option>
                <option value="Kaisen OS - Inbox + Work mail">
                  Kaisen OS - Inbox + Work mail
                </option>
                <option value="Quick huddle if needed">Quick huddle if needed</option>
              </select>
              <ChevronDown className="w-4 h-4 text-[#6B7477] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* WHAT DO YOU NEED? TEXTAREA */}
          <div>
            <label className="block font-mono text-xs text-[#6B7477] dark:text-ink-4 mb-1.5">
              What do you need?
            </label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe the help you need, the current task context is already attached..."
              className="w-full rounded-xl border border-stone-300/80 dark:border-stone-800 bg-white dark:bg-[#1A1F22] p-4 font-body text-sm text-[#1F2426] dark:text-off-white placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-hidden focus:ring-1 focus:ring-[#556970] resize-none shadow-2xs"
            />
            <p className="font-mono text-[10.5px] text-[#6B7477] dark:text-ink-4 mt-2 leading-relaxed">
              This creates a routed support request, records the event in the onboarding audit trail, and notifies the selected route. It does not mark the task complete.
            </p>
          </div>
        </div>

        {/* BOTTOM ACTION BAR */}
        <div className="px-6 sm:px-8 py-4 bg-[#F8F7F3] dark:bg-[#15191B] border-t border-stone-200 dark:border-stone-800 flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="border border-stone-400 dark:border-stone-600 text-[#1F2426] dark:text-off-white hover:bg-stone-200/50 dark:hover:bg-stone-800 px-6 py-2.5 rounded-xl font-body text-sm font-medium transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSubmit}
            className="bg-[#556970] hover:bg-[#46575D] text-white px-6 py-2.5 rounded-xl font-body text-sm font-medium transition-colors shadow-xs cursor-pointer flex items-center gap-2"
          >
            {isSubmitting ? 'Sending...' : 'Send Support Request'}
          </button>
        </div>
      </div>
    </div>
  );
}
