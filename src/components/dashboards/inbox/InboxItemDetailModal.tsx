'use client';

import React, { useState } from 'react';
import { X, Bot } from 'lucide-react';
import { toast } from '@/lib/toast';

export interface InboxDetailItem {
  id: string;
  title: string;
  description: string;
  tags: { label: string; tone?: 'restricted' }[];
  action?: string;
  badge?: { label: string; tone: 'ready' | 'decision' | 'restricted' | 'neutral' };
  meta: string;
  tabs?: string[];
}

interface InboxItemDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: InboxDetailItem | null;
  onAcceptPlacement?: (itemId: string, destination: string) => void;
}

export function InboxItemDetailModal({
  isOpen,
  onClose,
  item,
  onAcceptPlacement,
}: InboxItemDetailModalProps) {
  const [selectedDestination, setSelectedDestination] = useState<'project' | 'area' | 'resources' | 'archive'>('project');
  const [labels, setLabels] = useState<string[]>([]);
  const [manualLabelInput, setManualLabelInput] = useState('');

  // Sync labels when item changes
  React.useEffect(() => {
    if (item) {
      setLabels(item.tags?.map(t => t.label) || []);
      if (item.tags?.some(t => t.tone === 'restricted') || item.id === 'onboarding-review') {
        setSelectedDestination('resources');
      } else {
        setSelectedDestination('project');
      }
    }
  }, [item]);

  if (!isOpen || !item) return null;

  const isRestricted = item.tags?.some(t => t.tone === 'restricted') || item.id === 'onboarding-review';

  const handleRemoveLabel = (labelToRemove: string) => {
    setLabels(prev => prev.filter(l => l !== labelToRemove));
  };

  const handleAddLabel = () => {
    if (manualLabelInput.trim() && !labels.includes(manualLabelInput.trim())) {
      setLabels(prev => [...prev, manualLabelInput.trim()]);
      setManualLabelInput('');
    }
  };

  const handleAccept = () => {
    onAcceptPlacement?.(item.id, selectedDestination);
    toast.success('Placement accepted', `"${item.title}" placement updated.`);
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs transition-opacity duration-300 animate-in fade-in overflow-hidden"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-2xl bg-white dark:bg-[#1A1F22] border-l border-stone/40 dark:border-stone/20 shadow-2xl flex flex-col h-full overflow-hidden animate-in slide-in-from-right duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="p-6 pb-4 border-b border-stone/20 dark:border-stone/10 flex items-start justify-between shrink-0 bg-white dark:bg-[#1A1F22]">
          <div>
            <span className="font-mono text-xs text-[#ABA944] tracking-wider uppercase block mb-1">
              HUMAN DECISION REQUIRED
            </span>
            <h2 className="font-display text-2xl sm:text-3xl text-ink dark:text-off-white font-bold tracking-tight">
              {item.title}
            </h2>
            <p className="font-serif text-xs text-ink-4 dark:text-stone/60 mt-1">
              {isRestricted ? 'People/HR · Yesterday · Recommendation is not an action' : `${item.meta} · Recommendation is not an action`}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl border border-stone/40 dark:border-stone/20 flex items-center justify-center text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone/10 transition-colors shrink-0 ml-4"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Slide-over Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* Visibility Guardrail (Restricted / Error state) */}
          {isRestricted && (
            <div className="rounded-xl border border-red-300 dark:border-red-900/40 bg-red-50/70 dark:bg-red-950/20 p-4.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-red-600 dark:text-red-400 block mb-1">
                VISIBILITY GUARDRAIL
              </span>
              <h3 className="font-mono text-sm uppercase tracking-wide font-bold text-red-800 dark:text-red-300 mb-1">
                RESTRICTED SOURCE
              </h3>
              <p className="font-serif text-xs text-red-900/80 dark:text-red-200/80 leading-relaxed mb-3">
                Detailed content is withheld. Only an authorised People/HR reviewer can open the private record. No P.A.R.A. placement is available from this workspace.
              </p>
              <button
                type="button"
                onClick={() => toast.info('People/HR Portal', 'Opening authorised review case.')}
                className="px-3 py-1.5 rounded-md border border-red-300 dark:border-red-800 bg-white/80 dark:bg-black/30 font-serif text-xs text-red-800 dark:text-red-300 hover:bg-white transition-colors"
              >
                Prepare private people/HR case
              </button>
            </div>
          )}

          {/* Scout Classification */}
          <div className="rounded-xl border border-stone/40 dark:border-stone/20 p-5 space-y-3 bg-stone/5 dark:bg-stone/5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-ink-4 block">
              SCOUT CLASSIFICATION
            </span>
            <h4 className="font-mono text-xs uppercase tracking-wide font-bold text-ink dark:text-off-white">
              {isRestricted ? 'KEEP IN INBOX' : 'PROJECT PLACEMENT RECOMMENDED'}
            </h4>
            <p className="font-serif text-xs text-ink-4 dark:text-stone/60 leading-relaxed">
              {isRestricted
                ? 'The source is restricted. A role-scoped reviewer must determine permitted context before any placement.'
                : 'The invoice is linked to an active client gate and an explicit advancement dependency.'}
            </p>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="rounded-lg bg-stone/30 dark:bg-stone/10 p-3">
                <span className="font-mono text-[10px] text-ink-4 block mb-1">Confidence</span>
                <span className="font-mono text-lg font-bold text-ink dark:text-off-white">
                  {isRestricted ? 'Low' : 'High'}
                </span>
              </div>
              <div className="rounded-lg bg-stone/30 dark:bg-stone/10 p-3">
                <span className="font-mono text-[10px] text-ink-4 block mb-1">Evidence</span>
                <span className="font-mono text-lg font-bold text-ink dark:text-off-white">
                  {isRestricted ? '1 references' : '2 references'}
                </span>
              </div>
            </div>
          </div>

          {/* Kairos Priority */}
          <div className="rounded-xl border border-stone/40 dark:border-stone/20 p-5 space-y-3 bg-stone/5 dark:bg-stone/5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-ink-4 block">
              KAIROS PRIORITY
            </span>
            <h4 className="font-mono text-xs uppercase tracking-wide font-bold text-ink dark:text-off-white">
              {isRestricted ? 'NEEDS HUMAN DECISION' : 'TODAY'}
            </h4>
            <p className="font-serif text-xs text-ink-4 dark:text-stone/60 leading-relaxed">
              {isRestricted
                ? 'Decide whether this is active work or reusable reference knowledge.'
                : 'A payment dependency has delayed client progression for three days.'}
            </p>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="rounded-lg bg-stone/30 dark:bg-stone/10 p-3">
                <span className="font-mono text-[10px] text-ink-4 block mb-1">Authority</span>
                <span className="font-mono text-base sm:text-lg font-bold text-ink dark:text-off-white">
                  Human Approval
                </span>
              </div>
              <div className="rounded-lg bg-stone/30 dark:bg-stone/10 p-3">
                <span className="font-mono text-[10px] text-ink-4 block mb-1">Index state</span>
                <span className="font-mono text-base sm:text-lg font-bold text-ink dark:text-off-white">
                  Searchable
                </span>
              </div>
            </div>
          </div>

          {/* Linked Operational Context / Source & Index */}
          {isRestricted ? (
            <div className="rounded-xl border border-stone/40 dark:border-stone/20 p-5 bg-white dark:bg-[#15191B]">
              <span className="font-mono text-[10px] uppercase tracking-wider text-ink-4 block mb-2">
                SOURCE AND INDEX
              </span>
              <div className="rounded-lg border border-stone/40 dark:border-stone/20 p-3 bg-stone/5 dark:bg-stone/5">
                <p className="font-serif text-xs text-ink dark:text-off-white leading-relaxed">
                  Quick capture · Stand-up note. Labels are retained to make this item retrievable without reopening the source application.
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-stone/40 dark:border-stone/20 p-5 bg-white dark:bg-[#15191B]">
              <span className="font-mono text-[10px] uppercase tracking-wider text-ink-4 block mb-2">
                LINKED OPERATIONAL CONTEXT
              </span>
              <div className="rounded-lg border border-stone/40 dark:border-stone/20 p-4 flex items-center justify-between gap-4 bg-stone/5 dark:bg-stone/5">
                <div>
                  <h5 className="font-serif text-sm font-semibold text-ink dark:text-off-white">
                    Pipeline · Meridian Corp · Gate 2
                  </h5>
                  <p className="font-serif text-xs text-ink-4 dark:text-stone/60 mt-0.5">
                    Open linked Delivery work
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toast.info('Delivery Work', 'Navigating to linked delivery work.')}
                  className="px-3.5 py-1.5 rounded-lg border border-stone/50 dark:border-stone/25 font-serif text-xs text-ink dark:text-off-white hover:bg-stone/10 transition-colors shrink-0"
                >
                  Open Delivery
                </button>
              </div>
            </div>
          )}

          {/* Smart Labels and Retrieval Index */}
          <div className="rounded-xl border border-stone/40 dark:border-stone/20 p-5 bg-white dark:bg-[#15191B] space-y-3">
            <span className="font-mono text-[10px] uppercase tracking-wider text-ink-4 block">
              SMART LABELS AND RETRIEVAL INDEX
            </span>

            {/* Label Chips */}
            <div className="flex flex-wrap gap-2">
              {labels.map((label) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-serif bg-[#F4F1D7] dark:bg-[#323625] text-ink dark:text-[#E8E298] border border-[#DDD7A6] dark:border-[#525736]"
                >
                  <span>{label}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveLabel(label)}
                    className="hover:text-red-500 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>

            {/* Input & Add Label */}
            <div className="flex gap-2 pt-1">
              <input
                type="text"
                value={manualLabelInput}
                onChange={(e) => setManualLabelInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddLabel()}
                placeholder={isRestricted ? 'Add a manual label' : 'Add label...'}
                className="flex-1 px-3.5 py-2 rounded-lg border border-stone/40 dark:border-stone/20 bg-stone/20 dark:bg-stone/10 font-serif text-xs text-ink dark:text-off-white placeholder:text-ink-4 focus:outline-hidden focus:border-[#556970]"
              />
              <button
                type="button"
                onClick={handleAddLabel}
                className="px-3.5 py-2 rounded-lg border border-stone/40 dark:border-stone/20 font-serif text-xs text-ink dark:text-off-white hover:bg-stone/10 transition-colors"
              >
                Add label
              </button>
            </div>

            <p className="font-serif text-[11px] text-ink-4 dark:text-stone/60 leading-relaxed">
              AI labels are draft metadata. Manual labels are preserved as user-authored index terms.
            </p>
          </div>

          {/* Choose P.A.R.A Destination */}
          <div className="rounded-xl border border-stone/40 dark:border-stone/20 p-5 bg-white dark:bg-[#15191B] space-y-3">
            <span className="font-mono text-[10px] uppercase tracking-wider text-ink-4 block">
              CHOOSE P.A.R.A. DESTINATION
            </span>

            <div className="space-y-2">
              {/* Project */}
              <div
                onClick={() => setSelectedDestination('project')}
                className={`p-3.5 rounded-xl border flex items-center gap-3 transition-all cursor-pointer ${
                  selectedDestination === 'project'
                    ? 'border-[#556970] ring-1 ring-[#556970] bg-[#EBEBE5] dark:bg-[#2A3135]'
                    : 'border-stone/40 dark:border-stone/20 hover:border-stone/60 bg-white dark:bg-[#15191B]'
                }`}
              >
                <div className="w-8 h-8 rounded-lg bg-[#ABA944]/20 border border-[#ABA944]/40 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-[#73711F] dark:text-[#E8E298]" />
                </div>
                <div className="flex-1 min-w-0">
                  <h6 className="font-serif text-sm font-semibold text-ink dark:text-off-white">Project</h6>
                  <p className="font-serif text-xs text-ink-4 dark:text-stone/60">
                    {isRestricted ? 'Restricted placement' : 'Meridian Corp : Gate 2 Conversion'}
                  </p>
                </div>
              </div>

              {/* Area */}
              <div
                onClick={() => setSelectedDestination('area')}
                className={`p-3.5 rounded-xl border flex items-center gap-3 transition-all cursor-pointer ${
                  selectedDestination === 'area'
                    ? 'border-[#556970] ring-1 ring-[#556970] bg-[#EBEBE5] dark:bg-[#2A3135]'
                    : 'border-stone/40 dark:border-stone/20 hover:border-stone/60 bg-white dark:bg-[#15191B]'
                }`}
              >
                <div className="w-8 h-8 rounded-lg bg-[#ABA944]/20 border border-[#ABA944]/40 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-[#73711F] dark:text-[#E8E298]" />
                </div>
                <div className="flex-1 min-w-0">
                  <h6 className="font-serif text-sm font-semibold text-ink dark:text-off-white">Area</h6>
                  <p className="font-serif text-xs text-ink-4 dark:text-stone/60">Ongoing responsibility</p>
                </div>
              </div>

              {/* Resources */}
              <div
                onClick={() => setSelectedDestination('resources')}
                className={`p-3.5 rounded-xl border flex items-center gap-3 transition-all cursor-pointer ${
                  selectedDestination === 'resources'
                    ? 'border-[#556970] ring-1 ring-[#556970] bg-[#EBEBE5] dark:bg-[#2A3135]'
                    : 'border-stone/40 dark:border-stone/20 hover:border-stone/60 bg-white dark:bg-[#15191B]'
                }`}
              >
                <div className="w-8 h-8 rounded-lg bg-[#ABA944]/20 border border-[#ABA944]/40 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-[#73711F] dark:text-[#E8E298]" />
                </div>
                <div className="flex-1 min-w-0">
                  <h6 className="font-serif text-sm font-semibold text-ink dark:text-off-white">Resources</h6>
                  <p className="font-serif text-xs text-ink-4 dark:text-stone/60">Reusable knowledge or reference</p>
                </div>
              </div>

              {/* Archive */}
              <div
                onClick={() => setSelectedDestination('archive')}
                className={`p-3.5 rounded-xl border flex items-center gap-3 transition-all cursor-pointer ${
                  selectedDestination === 'archive'
                    ? 'border-[#556970] ring-1 ring-[#556970] bg-[#EBEBE5] dark:bg-[#2A3135]'
                    : 'border-stone/40 dark:border-stone/20 hover:border-stone/60 bg-white dark:bg-[#15191B]'
                }`}
              >
                <div className="w-8 h-8 rounded-lg bg-[#ABA944]/20 border border-[#ABA944]/40 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-[#73711F] dark:text-[#E8E298]" />
                </div>
                <div className="flex-1 min-w-0">
                  <h6 className="font-serif text-sm font-semibold text-ink dark:text-off-white">Archive</h6>
                  <p className="font-serif text-xs text-ink-4 dark:text-stone/60">Inactive or retained record</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Slide-over Footer */}
        <div className="p-4 px-6 border-t border-stone/20 dark:border-stone/10 flex flex-col sm:flex-row items-center justify-between gap-3 bg-stone/5 dark:bg-stone/5 shrink-0">
          <p className="font-mono text-xs text-ink-4 dark:text-stone/60 text-center sm:text-left">
            {isRestricted
              ? 'No change yet · human approval required'
              : 'Destination edited by Valerie · approval still required'}
          </p>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-initial px-5 py-2 rounded-lg border border-stone/40 dark:border-stone/20 font-serif text-sm text-ink dark:text-off-white hover:bg-stone/10 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAccept}
              className="flex-1 sm:flex-initial px-5 py-2 rounded-lg bg-[#556970] hover:bg-[#3E4F55] text-white font-serif text-sm font-medium transition-colors shadow-xs"
            >
              Accept Placement
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export { InboxItemDetailModal as InboxItemSlideOver };
