'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  ArrowUpRight
} from 'lucide-react';
import { toast } from '@/lib/toast';

interface DeliveryAgentPaneProps {
  isOpen: boolean;
  onOpenKairos?: () => void;
  onClose?: () => void;
}

export function DeliveryAgentPane({ isOpen, onOpenKairos, onClose }: DeliveryAgentPaneProps) {
  const [approvedCheckpoint, setApprovedCheckpoint] = useState(false);

  if (!isOpen) return null;

  const handleApprove = () => {
    setApprovedCheckpoint(true);
    toast.success('Approved', 'ONB-002 stepper approved with attached QA evidence.');
  };

  return (
    <aside className="w-80 bg-white dark:bg-[#1A1F22] border-l border-stone/30 dark:border-stone/20 flex flex-col h-full shrink-0 overflow-y-auto p-4 space-y-4 select-none transition-all duration-300">
      {/* Pane Top Header with Collapse action */}
      <div className="flex items-center justify-between pb-2 border-b border-stone/20 dark:border-stone/10">
        <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-ink dark:text-off-white">
          <span className="w-2 h-2 rounded-full bg-[#8F8137]" />
          <span>Kairos Delivery Pane</span>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1 px-2 py-0.5 rounded-lg border border-stone/25 hover:border-stone/50 bg-[#FAF9F5] dark:bg-[#202528] font-mono text-[10px] text-ink-4 hover:text-ink transition-colors cursor-pointer"
            title="Collapse agent pane (Wide Board)"
          >
            <span>Wide</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        )}
      </div>
      
      {/* 1. HUMAN CHECKPOINT */}
      <div className="bg-[#FAF9F5] dark:bg-[#202528] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 space-y-3 shadow-2xs">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-bold">
            Human Checkpoint
          </span>
          <span className="px-2 py-0.5 rounded-full font-mono text-[9.5px] font-bold bg-[#FDE8E8] dark:bg-[#3D2424] text-[#D94F4F]">
            3 open
          </span>
        </div>

        <div>
          <h3 className="font-serif text-sm font-bold text-ink dark:text-off-white">
            Needs your decision
          </h3>
        </div>

        {/* ONB-002 Card */}
        <div className="bg-white dark:bg-[#181C1E] rounded-xl p-3.5 border border-stone/20 dark:border-stone/10 shadow-2xs space-y-2.5">
          <div className="font-serif text-xs font-bold text-ink dark:text-off-white">
            Approve ONB-002 stepper
          </div>
          <p className="font-serif text-xs text-ink-4 leading-relaxed">
            All QA evidence is attached. One Staff-tab edge case is waiting for your eyes.
          </p>

          <div className="pt-1 flex items-center gap-2">
            <button
              type="button"
              onClick={() => toast.info('Evidence Review', 'Opening ONB-002 QA logs.')}
              className="px-3 py-1.5 rounded-xl border border-stone/30 dark:border-stone/20 font-serif text-xs font-medium text-ink dark:text-off-white hover:bg-stone/10 transition-colors cursor-pointer"
            >
              Review evidence
            </button>

            <button
              type="button"
              disabled={approvedCheckpoint}
              onClick={handleApprove}
              className={`px-3.5 py-1.5 rounded-xl font-serif text-xs font-semibold text-white transition-all cursor-pointer shadow-xs ${
                approvedCheckpoint
                  ? 'bg-[#4E752D] cursor-default'
                  : 'bg-[#3E4F55] hover:bg-[#2F3B40]'
              }`}
            >
              {approvedCheckpoint ? 'Approved ✓' : 'Approve'}
            </button>
          </div>
        </div>

        {/* Sub-item */}
        <button
          type="button"
          onClick={() => toast.info('Policy Comments', 'Reviewing comments.')}
          className="w-full text-left p-2.5 rounded-xl hover:bg-stone/10 font-serif text-xs text-ink-2 dark:text-slate-light flex items-center justify-between transition-colors cursor-pointer"
        >
          <span>Resolve policy comments...</span>
          <ChevronRight className="w-3.5 h-3.5 text-ink-4" />
        </button>
      </div>

      {/* 2. AGENT ACTIVITY */}
      <div className="bg-[#FAF9F5] dark:bg-[#202528] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 space-y-3 shadow-2xs">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-bold">
            Agent Activity
          </span>
          <button
            type="button"
            onClick={onOpenKairos}
            className="font-mono text-[10.5px] text-olive hover:underline cursor-pointer flex items-center gap-0.5"
          >
            <span>View all</span>
            <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>

        <div>
          <h3 className="font-serif text-sm font-bold text-ink dark:text-off-white">
            Kairos is working
          </h3>
        </div>

        {/* Item */}
        <div className="bg-white dark:bg-[#181C1E] rounded-xl p-3 border border-stone/20 dark:border-stone/10 shadow-2xs flex items-start gap-2.5">
          <div className="w-6 h-6 rounded-lg bg-[#FAF7ED] dark:bg-[#2D2A20] text-[#8F8137] border border-[#EAE3CB] dark:border-[#403B2A] flex items-center justify-center font-mono text-[11px] font-bold shrink-0">
            K
          </div>
          <div>
            <div className="font-serif text-xs font-bold text-ink dark:text-off-white">
              Prepared ONB-002 QA bundle
            </div>
            <div className="font-mono text-[10px] text-ink-4 mt-0.5">
              3 checks complete · awaiting approval
            </div>
          </div>
        </div>
      </div>

      {/* 3. EXCEPTION QUEUE */}
      <div className="bg-[#FAF9F5] dark:bg-[#202528] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 space-y-3 shadow-2xs">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-bold">
            Exception Queue
          </span>
          <span className="px-2 py-0.5 rounded-full font-mono text-[9.5px] font-bold bg-[#FDE8E8] dark:bg-[#3D2424] text-[#D94F4F]">
            2 risks
          </span>
        </div>

        <div>
          <h3 className="font-serif text-sm font-bold text-ink dark:text-off-white">
            Blocked
          </h3>
        </div>

        {/* Risk Card with Left Red Bar */}
        <div className="bg-white dark:bg-[#181C1E] rounded-xl p-3 border border-stone/20 dark:border-stone/10 shadow-2xs flex items-start gap-2.5 border-l-4 border-l-[#D94F4F]">
          <div className="font-serif text-xs font-semibold text-ink dark:text-off-white leading-relaxed">
            NVIDIA NIM scaffold needs server-side validation key
          </div>
        </div>
      </div>

      {/* 4. EVIDENCE TRAIL */}
      <div className="bg-[#FAF9F5] dark:bg-[#202528] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 space-y-3 shadow-2xs">
        <div className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-bold">
          Evidence Trail
        </div>

        <div>
          <h3 className="font-serif text-sm font-bold text-ink dark:text-off-white">
            Recently completed
          </h3>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-mono text-ink-2 dark:text-slate-light">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#4E752D] shrink-0" />
            <span className="truncate">PAI-DEL-001 test bundle</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-ink-2 dark:text-slate-light">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#4E752D] shrink-0" />
            <span className="truncate">PAI-POL-001 signature logged</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
