'use client';

import React from 'react';
import {
  ChevronUp,
  ChevronDown,
  Columns2
} from 'lucide-react';

export interface DeliveryMetrics {
  needsDecision: number;
  blocked: number;
  working: number;
  completed: number;
}

interface DeliveryMetricsBarProps {
  isCompact: boolean;
  onToggleCompact: () => void;
  isWideBoard: boolean;
  onToggleWideBoard: () => void;
  projectKey?: string;
  projectName?: string;
  sprintName?: string;
  metrics?: DeliveryMetrics;
}

export function DeliveryMetricsBar({
  isCompact,
  onToggleCompact,
  isWideBoard,
  onToggleWideBoard,
  projectKey = 'KZN',
  projectName = 'Kaizen.os',
  sprintName = 'Sprint 12',
  metrics,
}: DeliveryMetricsBarProps) {
  const displayMetrics: DeliveryMetrics = metrics || {
    needsDecision: 3,
    blocked: 2,
    working: 7,
    completed: 6,
  };

  return (
    <div
      className={`px-6 transition-all duration-300 select-none shrink-0 ${
        isCompact
          ? 'py-2.5 border-b border-stone/20 dark:border-stone/10 bg-[#FAF9F5]/70 dark:bg-[#181C1E]/70'
          : 'pt-4 pb-2'
      }`}
    >
      {/* 1. Header and Controls Row */}
      <div className={`flex items-start justify-between gap-4 ${isCompact ? 'mb-0' : 'mb-3'}`}>
        <div>
          {/* Breadcrumb line */}
          <div className="font-mono text-[10.5px] uppercase tracking-widest text-ink-4 font-semibold mb-1">
            {projectKey.toUpperCase()} · KANBAN BOARD · {sprintName.toUpperCase()}
          </div>

          {/* Collapsible Banner Title & Subtitle */}
          {!isCompact && (
            <div className="space-y-1 animate-fadeIn">
              <h1 className="font-serif text-2xl font-bold text-ink dark:text-off-white tracking-tight">
                {projectName} Delivery, with the next decision already prepared.
              </h1>
              <p className="font-serif text-xs text-ink-4 max-w-3xl leading-relaxed">
                Kairos is monitoring progress, capacity, evidence, and blockers. You decide what is consequential; the system handles coordination.
              </p>
            </div>
          )}
        </div>

        {/* Far Right Action Buttons: Compact & Wide Board */}
        <div className="flex items-center gap-2 shrink-0 pt-1">
          {/* Compact Button: Collapses the upper side of the view */}
          <button
            type="button"
            onClick={onToggleCompact}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono transition-all cursor-pointer shadow-2xs ${
              isCompact
                ? 'bg-[#3E4F55] text-white border-[#3E4F55] font-semibold'
                : 'bg-white dark:bg-[#1E2427] border-stone/30 dark:border-stone/20 text-ink-2 dark:text-slate-light hover:text-ink dark:hover:text-off-white hover:border-stone/50'
            }`}
            title={isCompact ? 'Expand upper banner and metric cards' : 'Collapse upper side of view (Compact)'}
          >
            {isCompact ? (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Expand Banner</span>
              </>
            ) : (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Compact</span>
              </>
            )}
          </button>

          {/* Wide Board Button: Collapses/expands the right agent pane */}
          <button
            type="button"
            onClick={onToggleWideBoard}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono transition-all cursor-pointer shadow-2xs ${
              isWideBoard
                ? 'bg-[#3E4F55] text-white border-[#3E4F55] font-semibold'
                : 'bg-white dark:bg-[#1E2427] border-stone/30 dark:border-stone/20 text-ink-2 dark:text-slate-light hover:text-ink dark:hover:text-off-white hover:border-stone/50'
            }`}
            title={isWideBoard ? 'Show agent pane (Standard view)' : 'Collapse agent pane for wide board'}
          >
            <Columns2 className="w-3.5 h-3.5" />
            <span>{isWideBoard ? 'Standard Board' : 'Wide Board'}</span>
          </button>
        </div>
      </div>

      {/* 2. Four Metrics Cards (Hidden when isCompact is true) */}
      {!isCompact && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-2 transition-all duration-300">
          
          {/* Card 1: Needs your decision */}
          <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs">
            <div className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold">
              Needs your decision
            </div>
            <div className="font-serif text-3xl font-bold text-ink dark:text-off-white my-1">
              {displayMetrics.needsDecision}
            </div>
            <div className="font-serif text-xs text-ink-4">
              {displayMetrics.needsDecision > 0
                ? `${displayMetrics.needsDecision} awaiting review & approval`
                : 'approval · scope · trade-off'}
            </div>
          </div>

          {/* Card 2: Blocked */}
          <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs border-l-4 border-l-[#D94F4F]">
            <div className="font-mono text-[9.5px] uppercase tracking-wider text-[#D94F4F] font-bold">
              Blocked
            </div>
            <div className="font-serif text-3xl font-bold text-[#D94F4F] my-1">
              {displayMetrics.blocked}
            </div>
            <div className="font-serif text-xs text-ink-4">
              {displayMetrics.blocked > 0
                ? `${displayMetrics.blocked} critical blocker${displayMetrics.blocked > 1 ? 's' : ''} flagged`
                : 'Zero active blockers'}
            </div>
          </div>

          {/* Card 3: Kairos is working */}
          <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs">
            <div className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold">
              Kairos is working
            </div>
            <div className="font-serif text-3xl font-bold text-ink dark:text-off-white my-1">
              {displayMetrics.working}
            </div>
            <div className="font-serif text-xs text-ink-4">
              {displayMetrics.working > 0
                ? `${displayMetrics.working} active initiatives in progress`
                : '4 safe · 3 awaiting evidence'}
            </div>
          </div>

          {/* Card 4: Completed with evidence */}
          <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs">
            <div className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold">
              Completed with evidence
            </div>
            <div className="font-serif text-3xl font-bold text-ink dark:text-off-white my-1">
              {displayMetrics.completed}
            </div>
            <div className="font-serif text-xs text-ink-4">
              {displayMetrics.completed > 0
                ? `${displayMetrics.completed} completed this sprint`
                : 'this sprint · verified'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
