'use client';

import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Maximize2,
  Minimize2,
  Layers,
  PanelRightClose,
  Check,
  ExternalLink,
  Flame,
  AlertCircle,
  FileText,
  ShieldAlert,
} from 'lucide-react';
import { toast } from '@/lib/toast';

interface DecisionsLiveFeedPaneProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLedger?: () => void;
  onOpenTask?: (taskId: string) => void;
}

export function DecisionsLiveFeedPane({
  isOpen,
  onClose,
  onOpenLedger,
  onOpenTask,
}: DecisionsLiveFeedPaneProps) {
  const [isExpandedWidth, setIsExpandedWidth] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'decisions' | 'blocked' | 'agent' | 'evidence'>('all');

  // Accordion toggle states
  const [isHumanCheckpointOpen, setIsHumanCheckpointOpen] = useState(true);
  const [isExceptionQueueOpen, setIsExceptionQueueOpen] = useState(true);
  const [isAgentActivityOpen, setIsAgentActivityOpen] = useState(true);

  // Local approval states
  const [approvedItems, setApprovedItems] = useState<Set<string>>(new Set());

  if (!isOpen) return null;

  const handleCollapseAll = () => {
    const allOpen = isHumanCheckpointOpen || isExceptionQueueOpen || isAgentActivityOpen;
    setIsHumanCheckpointOpen(!allOpen);
    setIsExceptionQueueOpen(!allOpen);
    setIsAgentActivityOpen(!allOpen);
  };

  const handleApprove = (id: string, title: string) => {
    setApprovedItems((prev) => new Set(prev).add(id));
    toast.success('Approved', `${title} verified & signed off.`);
  };

  return (
    <aside
      className={`${
        isExpandedWidth ? 'w-[520px]' : 'w-[420px]'
      } bg-[#FAF9F5] dark:bg-[#1A1F22] border-l border-stone/30 dark:border-stone/20 flex flex-col h-full shrink-0 overflow-hidden select-none transition-all duration-300 shadow-xl z-30`}
    >
      {/* 1. Header */}
      <div className="p-4 bg-white dark:bg-[#181C1E] border-b border-stone/20 dark:border-stone/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#8F8137]" />
          <h2 className="font-serif text-sm font-bold text-ink dark:text-off-white">
            Decisions &amp; Live Feed
          </h2>
          <span className="px-2 py-0.5 rounded-full font-mono text-[10px] font-bold bg-[#FDE8E8] dark:bg-[#3D2424] text-[#D94F4F]">
            3 open
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-ink-4">
          <button
            type="button"
            onClick={() => setIsExpandedWidth(!isExpandedWidth)}
            className="p-1.5 rounded-lg hover:bg-stone/10 text-ink-3 hover:text-ink transition-colors cursor-pointer"
            title={isExpandedWidth ? 'Standard Width' : 'Expand Width'}
          >
            {isExpandedWidth ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={onOpenLedger}
            className="p-1.5 rounded-lg hover:bg-stone/10 text-ink-3 hover:text-ink transition-colors cursor-pointer"
            title="Open Activity Ledger"
          >
            <Layers className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleCollapseAll}
            className="font-serif text-[11px] text-ink-4 hover:text-ink px-1.5 py-0.5 rounded-md hover:bg-stone/10 transition-colors cursor-pointer"
          >
            Collapse All
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-stone/10 text-ink-3 hover:text-ink transition-colors cursor-pointer ml-1"
            title="Collapse Pane"
          >
            <PanelRightClose className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Filter Pills Row */}
      <div className="px-4 py-2.5 bg-white dark:bg-[#181C1E] border-b border-stone/20 dark:border-stone/10 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {[
          { id: 'all', label: 'All' },
          { id: 'decisions', label: 'Decisions (3)' },
          { id: 'blocked', label: 'Blocked (2)' },
          { id: 'agent', label: 'Agent (3)' },
          { id: 'evidence', label: 'Evidence (3)' },
        ].map((filter) => (
          <button
            key={filter.id}
            type="button"
            onClick={() => setActiveFilter(filter.id as any)}
            className={`px-3 py-1 rounded-lg font-mono text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
              activeFilter === filter.id
                ? 'bg-[#3E4F55] text-white shadow-2xs'
                : 'bg-[#FAF9F5] dark:bg-[#202528] text-ink-4 hover:text-ink border border-stone/20'
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {/* 3. Scrollable Feed Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* SECTION 1: HUMAN CHECKPOINT */}
        {(activeFilter === 'all' || activeFilter === 'decisions') && (
          <div className="bg-white dark:bg-[#202528] rounded-2xl border border-stone/20 dark:border-stone/10 shadow-2xs overflow-hidden">
            {/* Accordion Header */}
            <div
              onClick={() => setIsHumanCheckpointOpen(!isHumanCheckpointOpen)}
              className="p-3.5 flex items-center justify-between cursor-pointer hover:bg-[#FAF9F5]/60 transition-colors"
            >
              <div>
                <div className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-bold">
                  HUMAN CHECKPOINT
                </div>
                <h3 className="font-serif text-sm font-bold text-ink dark:text-off-white mt-0.5">
                  Needs your decision
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full font-mono text-[9.5px] font-bold bg-[#FDE8E8] text-[#D94F4F]">
                  3 open
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-ink-4 transition-transform duration-200 ${
                    isHumanCheckpointOpen ? '' : '-rotate-90'
                  }`}
                />
              </div>
            </div>

            {/* Accordion Content */}
            {isHumanCheckpointOpen && (
              <div className="px-3.5 pb-3.5 space-y-3 divide-y divide-stone/15 dark:divide-stone/10">
                {/* Item 1: ONB-002 stepper */}
                <div className="pt-2.5 first:pt-0 space-y-2">
                  <div className="font-serif text-xs font-bold text-ink dark:text-off-white">
                    Approve ONB-002 stepper
                  </div>
                  <p className="font-serif text-xs text-ink-4 leading-relaxed">
                    All QA evidence is attached. One Staff-tab edge case is waiting for your eyes.
                  </p>
                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => onOpenTask?.('PAI-DEL-006')}
                      className="px-3 py-1.5 rounded-xl border border-stone/30 font-serif text-xs text-ink dark:text-off-white hover:bg-stone/10 transition-colors cursor-pointer"
                    >
                      Review evidence
                    </button>
                    <button
                      type="button"
                      disabled={approvedItems.has('chk-1')}
                      onClick={() => handleApprove('chk-1', 'ONB-002 stepper')}
                      className={`px-3.5 py-1.5 rounded-xl font-serif text-xs font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
                        approvedItems.has('chk-1')
                          ? 'bg-[#4E752D] text-white'
                          : 'bg-[#3E4F55] hover:bg-[#2F3B40] text-white shadow-2xs'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{approvedItems.has('chk-1') ? 'Approved' : 'Approve'}</span>
                    </button>
                  </div>
                </div>

                {/* Item 2: Resolve policy comments */}
                <div className="pt-3 space-y-2">
                  <div className="font-serif text-xs font-bold text-ink dark:text-off-white">
                    Resolve policy comments
                  </div>
                  <p className="font-serif text-xs text-ink-4 leading-relaxed">
                    Two comments remain on PAI-POL-001 before the acknowledgement package can be issued.
                  </p>
                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => toast.info('Document Hub', 'Opening PAI-POL-001 policy document.')}
                      className="px-3 py-1.5 rounded-xl border border-stone/30 font-serif text-xs text-ink dark:text-off-white hover:bg-stone/10 transition-colors cursor-pointer"
                    >
                      Open document
                    </button>
                    <button
                      type="button"
                      onClick={() => toast.info('Comments', 'Opening policy discussion thread.')}
                      className="px-3.5 py-1.5 rounded-xl bg-[#3E4F55] hover:bg-[#2F3B40] text-white font-serif text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
                    >
                      View thread
                    </button>
                  </div>
                </div>

                {/* Item 3: Choose Sprint 13 trade-off */}
                <div className="pt-3 space-y-2">
                  <div className="font-serif text-xs font-bold text-ink dark:text-off-white">
                    Choose Sprint 13 trade-off
                  </div>
                  <p className="font-serif text-xs text-ink-4 leading-relaxed">
                    Kairos recommends Client portal + Context memory. This displaces mobile breakpoint work.
                  </p>
                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => toast.info('Backlog', 'Opening Sprint 13 trade-off comparison.')}
                      className="px-3 py-1.5 rounded-xl border border-stone/30 font-serif text-xs text-ink dark:text-off-white hover:bg-stone/10 transition-colors cursor-pointer"
                    >
                      Open backlog
                    </button>
                    <button
                      type="button"
                      disabled={approvedItems.has('chk-3')}
                      onClick={() => handleApprove('chk-3', 'Sprint 13 plan')}
                      className={`px-3.5 py-1.5 rounded-xl font-serif text-xs font-semibold cursor-pointer transition-all ${
                        approvedItems.has('chk-3')
                          ? 'bg-[#4E752D] text-white'
                          : 'bg-[#3E4F55] hover:bg-[#2F3B40] text-white shadow-2xs'
                      }`}
                    >
                      {approvedItems.has('chk-3') ? 'Plan Accepted ✓' : 'Accept plan'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* SECTION 2: EXCEPTION QUEUE */}
        {(activeFilter === 'all' || activeFilter === 'blocked') && (
          <div className="bg-white dark:bg-[#202528] rounded-2xl border border-stone/20 dark:border-stone/10 shadow-2xs overflow-hidden">
            {/* Accordion Header */}
            <div
              onClick={() => setIsExceptionQueueOpen(!isExceptionQueueOpen)}
              className="p-3.5 flex items-center justify-between cursor-pointer hover:bg-[#FAF9F5]/60 transition-colors"
            >
              <div>
                <div className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-bold">
                  EXCEPTION QUEUE
                </div>
                <h3 className="font-serif text-sm font-bold text-ink dark:text-off-white mt-0.5">
                  Blocked
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full font-mono text-[9.5px] font-bold bg-[#FDE8E8] text-[#D94F4F]">
                  2 risks
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-ink-4 transition-transform duration-200 ${
                    isExceptionQueueOpen ? '' : '-rotate-90'
                  }`}
                />
              </div>
            </div>

            {/* Accordion Content */}
            {isExceptionQueueOpen && (
              <div className="px-3.5 pb-3.5 space-y-3">
                {/* Blocked Item 1 */}
                <div className="p-3.5 rounded-xl border border-stone/20 bg-[#FAF9F5] dark:bg-[#181C1E] border-l-4 border-l-[#D94F4F] space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-serif text-xs font-bold text-ink dark:text-off-white leading-snug">
                      NVIDIA NIM scaffold needs server-side permission
                    </h4>
                    <span className="px-2 py-0.5 rounded-full font-mono text-[9px] font-bold bg-[#FDE8E8] text-[#D94F4F] shrink-0">
                      Blocked
                    </span>
                  </div>
                  <p className="font-serif text-xs text-ink-4 leading-relaxed">
                    George Stavros is blocked waiting for GCP IAM service account grant to access NVIDIA NIM API.
                  </p>
                  <div className="pt-1 flex items-center justify-between font-mono text-[10px] text-ink-4 border-t border-stone/10">
                    <span>Task: <strong className="text-ink dark:text-off-white">PAI-DEL-010</strong></span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenTask?.('PAI-DEL-010')}
                        className="text-olive hover:underline flex items-center gap-0.5 cursor-pointer"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Inspect Task</span>
                      </button>
                      <span>·</span>
                      <button
                        type="button"
                        onClick={() => toast.info('Escalated', 'Pinged Valerie Wilcox on Slack/Email.')}
                        className="text-[#D94F4F] hover:underline cursor-pointer"
                      >
                        Escalate to Valerie
                      </button>
                    </div>
                  </div>
                </div>

                {/* Blocked Item 2 */}
                <div className="p-3.5 rounded-xl border border-stone/20 bg-[#FAF9F5] dark:bg-[#181C1E] border-l-4 border-l-[#8F8137] space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-serif text-xs font-bold text-ink dark:text-off-white leading-snug">
                      Policy approval is blocking onboarding send
                    </h4>
                    <span className="px-2 py-0.5 rounded-full font-mono text-[9px] font-bold bg-[#FAF2DA] text-[#8F8137] shrink-0">
                      Decision Needed
                    </span>
                  </div>
                  <p className="font-serif text-xs text-ink-4 leading-relaxed">
                    Owner Valerie Wilcox has 2 unresolved comments on PAI-POL-001 (§3 &amp; §7). Blocks client onboarding milestone.
                  </p>
                  <div className="pt-1 flex items-center justify-between font-mono text-[10px] text-ink-4 border-t border-stone/10">
                    <span>Task: <strong className="text-ink dark:text-off-white">PAI-DEL-007</strong></span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenTask?.('PAI-DEL-007')}
                        className="text-olive hover:underline flex items-center gap-0.5 cursor-pointer"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Review Evidence</span>
                      </button>
                      <span>·</span>
                      <button
                        type="button"
                        onClick={() => onOpenTask?.('PAI-DEL-007')}
                        className="text-ink-4 hover:underline cursor-pointer"
                      >
                        Open Task
                      </button>
                    </div>
                  </div>
                  <div className="pt-1">
                    <button
                      type="button"
                      disabled={approvedItems.has('chk-unblock-send')}
                      onClick={() => handleApprove('chk-unblock-send', 'Onboarding policy send')}
                      className={`w-full py-1.5 rounded-xl font-serif text-xs font-semibold cursor-pointer transition-all flex items-center justify-center gap-1.5 ${
                        approvedItems.has('chk-unblock-send')
                          ? 'bg-[#4E752D] text-white'
                          : 'bg-[#4E752D] hover:bg-[#3D5C24] text-white shadow-2xs'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{approvedItems.has('chk-unblock-send') ? 'Unblocked ✓' : 'Approve & Unblock Send'}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* SECTION 3: AGENT ACTIVITY */}
        {(activeFilter === 'all' || activeFilter === 'agent') && (
          <div className="bg-white dark:bg-[#202528] rounded-2xl border border-stone/20 dark:border-stone/10 shadow-2xs overflow-hidden">
            {/* Accordion Header */}
            <div
              onClick={() => setIsAgentActivityOpen(!isAgentActivityOpen)}
              className="p-3.5 flex items-center justify-between cursor-pointer hover:bg-[#FAF9F5]/60 transition-colors"
            >
              <div>
                <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider text-ink-4 font-bold">
                  <Flame className="w-3 h-3 text-[#8F8137] fill-current" />
                  <span>AGENT ACTIVITY</span>
                </div>
                <h3 className="font-serif text-sm font-bold text-ink dark:text-off-white mt-0.5">
                  Kairos is working
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenLedger?.();
                  }}
                  className="px-2 py-0.5 rounded-md font-mono text-[10px] text-ink-3 hover:text-ink hover:bg-stone/10 transition-colors cursor-pointer flex items-center gap-0.5"
                >
                  <span>View all →</span>
                </button>
                <ChevronDown
                  className={`w-4 h-4 text-ink-4 transition-transform duration-200 ${
                    isAgentActivityOpen ? '' : '-rotate-90'
                  }`}
                />
              </div>
            </div>

            {/* Accordion Content */}
            {isAgentActivityOpen && (
              <div className="px-3.5 pb-3.5 space-y-2.5">
                {/* Agent Item 1 */}
                <div className="p-3 rounded-xl border border-stone/20 bg-[#FAF9F5] dark:bg-[#181C1E] flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[#FAF7ED] dark:bg-[#2D2A20] text-[#8F8137] border border-[#EAE3CB] flex items-center justify-center shrink-0">
                    <Flame className="w-3.5 h-3.5 fill-current" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-serif text-xs font-bold text-ink dark:text-off-white">
                      Prepared ONB-002 QA bundle
                    </div>
                    <div className="font-mono text-[10px] text-ink-4 mt-0.5">
                      3 checks complete · awaiting approval
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full h-1.5 rounded-full bg-stone/20 mt-2 overflow-hidden">
                      <div className="h-full rounded-full bg-[#8F8137] w-3/4" />
                    </div>
                  </div>
                </div>

                {/* Agent Item 2 */}
                <div className="p-3 rounded-xl border border-stone/20 bg-[#FAF9F5] dark:bg-[#181C1E] flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[#FAF7ED] dark:bg-[#2D2A20] text-[#8F8137] border border-[#EAE3CB] flex items-center justify-center shrink-0">
                    <FileText className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-serif text-xs font-bold text-ink dark:text-off-white">
                      Linked handbook evidence
                    </div>
                    <div className="font-mono text-[10px] text-ink-4 mt-0.5">
                      2 legal redlines processed · signature ledger synced
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
