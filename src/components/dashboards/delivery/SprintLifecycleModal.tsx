'use client';

import React, { useState } from 'react';
import { X, Flame, Calendar, Sparkles, ArrowRight, RotateCcw, Check } from 'lucide-react';
import { toast } from '@/lib/toast';

interface SprintLifecycleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCompleteSprint?: () => void;
}

export function SprintLifecycleModal({ isOpen, onClose, onCompleteSprint }: SprintLifecycleModalProps) {
  const [activeTab, setActiveTab] = useState<'startNext' | 'allSprints'>('startNext');
  const [rolloverStrategy, setRolloverStrategy] = useState<'move' | 'backlog'>('move');
  const [sprintName, setSprintName] = useState('Sprint 13');
  const [duration, setDuration] = useState<'1 Week' | '2 Weeks' | '3 Weeks'>('2 Weeks');
  const [startDate, setStartDate] = useState('2026-09-22');
  const [endDate, setEndDate] = useState('2026-10-06');
  const [sprintGoal, setSprintGoal] = useState(
    'Production NIM execution, multi-agent autonomous stage-gates & portfolio reporting'
  );
  const [backlogItemSelected, setBacklogItemSelected] = useState(false);

  if (!isOpen) return null;

  const handleComplete = () => {
    toast.success(
      'Sprint 12 Completed',
      `${sprintName} has been initialized with rollover strategy applied.`
    );
    if (onCompleteSprint) onCompleteSprint();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-ink/55 dark:bg-black/75 backdrop-blur-xs transition-opacity" 
        onClick={onClose} 
      />

      {/* Modal Dialog Card */}
      <div className="relative w-full max-w-[720px] bg-white dark:bg-[#1A1F22] rounded-3xl shadow-2xl border border-stone/30 dark:border-stone/20 overflow-hidden z-10 animate-scale-up">
        
        {/* Header */}
        <div className="p-6 border-b border-stone/20 dark:border-stone/10 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#37454A] flex items-center justify-center text-[#F5B745] shadow-xs">
              <Flame className="w-5 h-5 fill-[#F5B745]" />
            </div>
            <div>
              <h2 className="text-xl font-serif font-bold text-ink dark:text-off-white tracking-tight">
                Sprint Lifecycle &amp; Transition
              </h2>
              <div className="text-xs font-mono text-ink-4 mt-0.5">
                Active: Sprint 12 · Completed: 6 · Incomplete: 19
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Tab switch */}
            <div className="flex items-center bg-[#ECE9E2] dark:bg-[#252B2E] p-1 rounded-xl border border-stone/30 dark:border-stone/15">
              <button
                type="button"
                onClick={() => setActiveTab('startNext')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all cursor-pointer ${
                  activeTab === 'startNext'
                    ? 'bg-white dark:bg-[#1A1F22] text-ink dark:text-off-white shadow-2xs font-semibold'
                    : 'text-ink-4 hover:text-ink dark:hover:text-off-white'
                }`}
              >
                Start Next Sprint
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('allSprints')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all cursor-pointer ${
                  activeTab === 'allSprints'
                    ? 'bg-white dark:bg-[#1A1F22] text-ink dark:text-off-white shadow-2xs font-semibold'
                    : 'text-ink-4 hover:text-ink dark:hover:text-off-white'
                }`}
              >
                All Sprints
              </button>
            </div>

            {/* Close button */}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl border border-stone/30 dark:border-stone/20 flex items-center justify-center text-ink-4 hover:text-ink dark:hover:text-white hover:bg-stone/10 transition-colors cursor-pointer"
              title="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 max-h-[75vh] overflow-y-auto space-y-6">
          
          {/* Section 1: Closing Sprint 12 */}
          <div className="bg-[#F4F3EE] dark:bg-[#23282B] border border-stone/30 dark:border-stone/20 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <span className="font-serif font-semibold text-sm text-ink dark:text-off-white">
                Closing Sprint 12
              </span>
              <span className="bg-[#E4EED7] dark:bg-[#324524] text-[#4F732C] dark:text-[#A7D180] font-mono text-xs font-medium px-3 py-0.5 rounded-full border border-[#D0E2BC] dark:border-[#3D552B]">
                24% Delivered
              </span>
            </div>

            {/* Two Stat Cards */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              {/* Completed Tasks */}
              <div className="bg-white dark:bg-[#1A1F22] rounded-xl p-4 border border-stone/20 dark:border-stone/10 shadow-2xs flex items-center gap-3.5">
                <div className="w-7 h-7 rounded-full border-2 border-[#4F732C] text-[#4F732C] dark:border-[#A7D180] dark:text-[#A7D180] flex items-center justify-center shrink-0">
                  <Check className="w-4 h-4 stroke-[2.5]" />
                </div>
                <div>
                  <div className="font-serif text-3xl font-bold text-ink dark:text-off-white leading-none">
                    6
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-ink-4 font-semibold mt-1">
                    Completed Tasks
                  </div>
                </div>
              </div>

              {/* Incomplete Tasks */}
              <div className="bg-white dark:bg-[#1A1F22] rounded-xl p-4 border border-stone/20 dark:border-stone/10 shadow-2xs flex items-center gap-3.5">
                <div className="w-7 h-7 flex items-center justify-center text-ink-4 shrink-0">
                  <RotateCcw className="w-5 h-5 stroke-[2]" />
                </div>
                <div>
                  <div className="font-serif text-3xl font-bold text-ink dark:text-off-white leading-none">
                    19
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-ink-4 font-semibold mt-1">
                    Incomplete Tasks
                  </div>
                </div>
              </div>
            </div>

            {/* Incomplete Task Rollover Strategy */}
            <div>
              <div className="font-mono text-[10.5px] uppercase tracking-wider text-ink-4 font-semibold mb-2">
                Incomplete task rollover strategy:
              </div>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="radio"
                    name="rollover"
                    checked={rolloverStrategy === 'move'}
                    onChange={() => setRolloverStrategy('move')}
                    className="w-4 h-4 text-[#4A5D64] focus:ring-0 cursor-pointer accent-[#4A5D64]"
                  />
                  <span className="font-serif text-sm text-ink dark:text-off-white font-medium">
                    Move 19 tasks to Sprint 13
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="radio"
                    name="rollover"
                    checked={rolloverStrategy === 'backlog'}
                    onChange={() => setRolloverStrategy('backlog')}
                    className="w-4 h-4 text-[#4A5D64] focus:ring-0 cursor-pointer accent-[#4A5D64]"
                  />
                  <span className="font-serif text-sm text-ink dark:text-off-white font-medium">
                    Return to Backlog
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Section 2: Configure Sprint 13 */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider font-bold text-ink dark:text-off-white">
              <span className="w-4 h-4 rounded-full border-2 border-[#948B3D] flex items-center justify-center text-[10px]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#948B3D]" />
              </span>
              <span>Configure Sprint 13</span>
            </div>

            {/* Row 1: Name and Duration */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-4 font-semibold mb-1.5">
                  Sprint Name
                </label>
                <input
                  type="text"
                  value={sprintName}
                  onChange={(e) => setSprintName(e.target.value)}
                  className="w-full bg-white dark:bg-[#1A1F22] border border-stone/30 dark:border-stone/20 rounded-xl px-3.5 py-2.5 font-mono text-sm text-ink dark:text-off-white outline-none focus:border-[#4A5D64] transition-colors"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-4 font-semibold mb-1.5">
                  Duration
                </label>
                <div className="grid grid-cols-3 gap-2 bg-[#F4F3EE] dark:bg-[#23282B] p-1 rounded-xl border border-stone/30 dark:border-stone/15">
                  {(['1 Week', '2 Weeks', '3 Weeks'] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDuration(d)}
                      className={`py-2 rounded-lg font-mono text-xs font-medium transition-all cursor-pointer ${
                        duration === d
                          ? 'bg-[#4A5D64] text-white shadow-xs font-semibold'
                          : 'text-ink-4 hover:text-ink dark:hover:text-off-white'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Row 2: Start Date and End Date */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-4 font-semibold mb-1.5">
                  Start Date
                </label>
                <div className="relative flex items-center">
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-white dark:bg-[#1A1F22] border border-stone/30 dark:border-stone/20 rounded-xl px-3.5 py-2.5 font-mono text-sm text-ink dark:text-off-white outline-none focus:border-[#4A5D64] transition-colors"
                  />
                  <Calendar className="w-4 h-4 text-ink-4 absolute right-3 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-4 font-semibold mb-1.5">
                  End Date
                </label>
                <div className="relative flex items-center">
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-white dark:bg-[#1A1F22] border border-stone/30 dark:border-stone/20 rounded-xl px-3.5 py-2.5 font-mono text-sm text-ink dark:text-off-white outline-none focus:border-[#4A5D64] transition-colors"
                  />
                  <Calendar className="w-4 h-4 text-ink-4 absolute right-3 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Row 3: Sprint Goal */}
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-4 font-semibold mb-1.5">
                Sprint Goal / Consequential Objective
              </label>
              <textarea
                rows={2}
                value={sprintGoal}
                onChange={(e) => setSprintGoal(e.target.value)}
                className="w-full bg-white dark:bg-[#1A1F22] border border-stone/30 dark:border-stone/20 rounded-xl p-3.5 font-serif text-sm text-ink dark:text-off-white outline-none focus:border-[#4A5D64] transition-colors resize-y leading-relaxed"
              />
            </div>

            {/* Row 4: Pull items from backlog */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-ink-4 font-semibold">
                  Pull items from backlog into Sprint 13 ({backlogItemSelected ? '1' : '0'} selected):
                </span>
                <span className="font-mono text-xs text-[#8F8137] dark:text-[#D1BE5C] font-medium">
                  Kairos recommendations ready
                </span>
              </div>

              <div
                onClick={() => setBacklogItemSelected(!backlogItemSelected)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                  backlogItemSelected
                    ? 'bg-[#F2F5ED] dark:bg-[#202920] border-[#93AF77] dark:border-[#4A6436]'
                    : 'bg-[#FAF9F5] dark:bg-[#202528] border-stone/30 dark:border-stone/20 hover:border-stone/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={backlogItemSelected}
                    onChange={(e) => setBacklogItemSelected(e.target.checked)}
                    className="w-4 h-4 rounded text-[#4A5D64] accent-[#4A5D64] cursor-pointer"
                  />
                  <span className="font-mono text-xs font-bold text-ink dark:text-off-white">
                    PAI-BL-001
                  </span>
                  <span className="font-serif text-sm text-ink-2 dark:text-slate-light">
                    Client portal self-service dashboard
                  </span>
                </div>
                <span className="font-mono text-xs px-2.5 py-0.5 rounded-lg bg-[#EAE8DE] dark:bg-[#2E3438] text-ink-2 dark:text-off-white font-medium">
                  8 pts
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-5 border-t border-stone/20 dark:border-stone/10 bg-[#FAF9F6] dark:bg-[#181C1E] flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-mono text-[#8F8137] dark:text-[#D1BE5C]">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>Kairos validates all audit criteria before rollover</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-serif font-medium text-ink-4 hover:text-ink dark:hover:text-off-white transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleComplete}
              className="bg-[#4A5D64] hover:bg-[#3E4F55] text-white px-5 py-2.5 rounded-xl font-serif text-sm font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <span>Complete Sprint 12 &amp; Start Sprint 13</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
