'use client';

import React, { useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Clock,
  AlertTriangle,
  SlidersHorizontal,
  Filter,
  ExternalLink,
  Users,
  Sparkles,
  Bot
} from 'lucide-react';
import { toast } from '@/lib/toast';

export function DashboardTab() {
  const [filterHealth, setFilterHealth] = useState<'all' | 'on_track' | 'at_risk' | 'off_track'>('all');

  return (
    <div className="p-6 space-y-6 select-none animate-fadeIn">
      {/* ---------------- SECTION 1 (Dashboard 2): Top Actions Bar ---------------- */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => toast.info('Add Widget', 'Opening widget gallery.')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#3E4F55] hover:bg-[#2F3B40] text-white font-serif text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            <span>+ Add widget</span>
          </button>
          <button
            type="button"
            onClick={() => toast.info('Customize', 'Adjusting dashboard layout & metric cards.')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone/30 dark:border-stone/20 bg-white dark:bg-[#1A1F22] hover:bg-[#FAF9F5] text-ink dark:text-off-white font-serif text-xs font-medium transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-ink-4" />
            <span>Customize</span>
          </button>
          <button
            type="button"
            onClick={() => toast.info('Project Filter', 'Filtering delivery metrics by project.')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone/30 dark:border-stone/20 bg-white dark:bg-[#1A1F22] hover:bg-[#FAF9F5] text-ink dark:text-off-white font-serif text-xs font-medium transition-colors cursor-pointer"
          >
            <Filter className="w-3.5 h-3.5 text-ink-4" />
            <span>Project: Kaizen.os ⌄</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => toast.info('Send Feedback', 'Opening feedback dialog.')}
          className="flex items-center gap-1 font-serif text-xs text-ink-4 hover:text-ink transition-colors cursor-pointer"
        >
          <span>Send feedback</span>
          <ExternalLink className="w-3 h-3" />
        </button>
      </div>

      {/* 4 High-Level Metric Cards (Dashboard 2) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Scope */}
        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold">
              TOTAL SCOPE
            </span>
            <BarChart3 className="w-4 h-4 text-ink-4" />
          </div>
          <div className="font-serif text-3xl font-bold text-ink dark:text-off-white my-1">
            25
          </div>
          <div className="font-serif text-[11px] text-ink-4">
            KZN delivery contracts
          </div>
        </div>

        {/* Completed */}
        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold">
              COMPLETED
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#4E752D]" />
          </div>
          <div className="font-serif text-3xl font-bold text-[#4E752D] dark:text-[#A7D180] my-1">
            6
          </div>
          <div className="font-serif text-[11px] text-ink-4">
            24% signoff rate
          </div>
        </div>

        {/* Active Work */}
        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold">
              ACTIVE WORK
            </span>
            <Clock className="w-4 h-4 text-[#8F8137]" />
          </div>
          <div className="font-serif text-3xl font-bold text-[#8F8137] my-1">
            19
          </div>
          <div className="font-serif text-[11px] text-ink-4">
            2 in review
          </div>
        </div>

        {/* Blockers */}
        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9.5px] uppercase tracking-wider text-[#D94F4F] font-semibold">
              BLOCKERS
            </span>
            <AlertTriangle className="w-4 h-4 text-[#D94F4F]" />
          </div>
          <div className="font-serif text-3xl font-bold text-[#D94F4F] my-1">
            3
          </div>
          <div className="font-serif text-[11px] text-[#D94F4F]">
            Requires human unblock
          </div>
        </div>
      </div>

      {/* Project Health Trend · Last 4 Weeks (Dashboard 2) */}
      <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-5 border border-stone/30 dark:border-stone/20 shadow-2xs space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-md bg-[#FAF9F5] dark:bg-[#202528] flex items-center justify-center text-xs">
                📈
              </span>
              <h3 className="font-serif text-sm font-bold text-ink dark:text-off-white tracking-wide">
                PROJECT HEALTH TREND · LAST 4 WEEKS
              </h3>
              <span className="font-mono text-[9.5px] px-1.5 py-0.5 rounded bg-stone/20 dark:bg-stone/10 text-ink-4">
                Recharts
              </span>
            </div>
            <p className="font-serif text-xs text-ink-4 mt-0.5">
              Historical trajectory &amp; stability index for Kaizen.os (KZN)
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded-md bg-[#FAF9F5] dark:bg-[#202528] border border-stone/20 font-mono text-xs font-semibold text-ink dark:text-off-white">
              Trend: <span className="text-[#4E752D]">↗ +6 pts</span>
            </span>
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-xs font-semibold bg-[#E5EFDB] dark:bg-[#2A3B22] text-[#4E752D] dark:text-[#A7D180] border border-[#D1E3C0] dark:border-[#384F2E]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4E752D]" />
              <span>Current: On track</span>
            </span>
            <div className="inline-flex rounded-lg border border-stone/20 dark:border-stone/10 p-0.5 bg-[#FAF9F5] dark:bg-[#202528]">
              {(['all', 'on_track', 'at_risk', 'off_track'] as const).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setFilterHealth(filter)}
                  className={`px-2.5 py-0.5 rounded-md font-mono text-[10.5px] transition-colors cursor-pointer ${
                    filterHealth === filter
                      ? 'bg-white dark:bg-[#1A1F22] text-ink dark:text-off-white font-bold shadow-2xs'
                      : 'text-ink-4 hover:text-ink'
                  }`}
                >
                  {filter === 'all' && 'All'}
                  {filter === 'on_track' && 'On track'}
                  {filter === 'at_risk' && 'At risk'}
                  {filter === 'off_track' && 'Off track'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4 Health Index Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-xl bg-[#FAF9F5] dark:bg-[#202528] border border-stone/20 dark:border-stone/10">
          <div>
            <div className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold">
              LATEST HEALTH SCORE
            </div>
            <div className="font-serif text-xl font-bold text-ink dark:text-off-white mt-0.5">
              94% <span className="font-normal text-xs text-ink-4">health index</span>
            </div>
          </div>
          <div>
            <div className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold">
              4-WEEK AVERAGE
            </div>
            <div className="font-serif text-xl font-bold text-ink dark:text-off-white mt-0.5">
              84% <span className="font-normal text-xs text-ink-4">mean rating</span>
            </div>
          </div>
          <div>
            <div className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold">
              ACTIVE BLOCKERS
            </div>
            <div className="font-serif text-xl font-bold text-[#D94F4F] mt-0.5">
              1 <span className="font-normal text-xs text-ink-4">blocking signals</span>
            </div>
          </div>
          <div>
            <div className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold">
              GATE STATUS
            </div>
            <div className="font-serif text-xl font-bold text-[#4E752D] dark:text-[#A7D180] mt-0.5">
              Pass <span className="font-normal text-xs text-ink-4">evidence locked</span>
            </div>
          </div>
        </div>

        {/* SVG Health Trend Chart */}
        <div className="relative pt-4 pb-2">
          {/* Background Grid Lines & Threshold Labels */}
          <div className="relative h-44 w-full">
            {/* 100% */}
            <div className="absolute top-0 left-0 right-0 flex items-center">
              <span className="font-mono text-[10px] text-ink-4 w-10">100%</span>
              <div className="flex-1 border-b border-dashed border-stone/20" />
            </div>
            {/* 80% (On Track threshold) */}
            <div className="absolute top-[33%] left-0 right-0 flex items-center">
              <span className="font-mono text-[10px] text-ink-4 w-10">80%</span>
              <div className="flex-1 border-b border-dashed border-[#4E752D]/40" />
              <span className="font-mono text-[9px] font-bold text-[#4E752D] pl-2 uppercase">
                ON TRACK (&gt;=80%)
              </span>
            </div>
            {/* 60% (At Risk threshold) */}
            <div className="absolute top-[66%] left-0 right-0 flex items-center">
              <span className="font-mono text-[10px] text-ink-4 w-10">60%</span>
              <div className="flex-1 border-b border-dashed border-[#8F8137]/40" />
              <span className="font-mono text-[9px] font-bold text-[#8F8137] pl-2 uppercase">
                AT RISK (&gt;=60%)
              </span>
            </div>
            {/* 40% */}
            <div className="absolute bottom-0 left-0 right-0 flex items-center">
              <span className="font-mono text-[10px] text-ink-4 w-10">40%</span>
              <div className="flex-1 border-b border-dashed border-stone/20" />
            </div>

            {/* SVG Trend Polyline */}
            <svg className="absolute inset-0 w-full h-full overflow-visible pl-12 pr-6" viewBox="0 0 1000 176" preserveAspectRatio="none">
              {/* Curve path: 88% -> 68% -> 85% -> 94% */}
              {/* 100% = y:0, 40% = y:176 (range 60% = 176px => ~2.93px/%) */}
              {/* 88% = (100 - 88) * 2.93 = 35 */}
              {/* 68% = (100 - 68) * 2.93 = 94 */}
              {/* 85% = (100 - 85) * 2.93 = 44 */}
              {/* 94% = (100 - 94) * 2.93 = 18 */}
              <defs>
                <linearGradient id="healthGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3E4F55" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#3E4F55" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path
                d="M 50 35 C 200 45, 250 94, 380 94 C 520 94, 580 44, 700 44 C 820 44, 880 18, 960 18 L 960 176 L 50 176 Z"
                fill="url(#healthGrad)"
              />
              <path
                d="M 50 35 C 200 45, 250 94, 380 94 C 520 94, 580 44, 700 44 C 820 44, 880 18, 960 18"
                fill="none"
                stroke="#3E4F55"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Point 1 */}
              <circle cx="50" cy="35" r="5" fill="#FAF9F5" stroke="#4E752D" strokeWidth="2.5" />
              {/* Point 2 */}
              <circle cx="380" cy="94" r="5" fill="#FAF9F5" stroke="#8F8137" strokeWidth="2.5" />
              {/* Point 3 */}
              <circle cx="700" cy="44" r="5" fill="#FAF9F5" stroke="#4E752D" strokeWidth="2.5" />
              {/* Point 4 */}
              <circle cx="960" cy="18" r="6" fill="#FAF9F5" stroke="#4E752D" strokeWidth="3" />
            </svg>
          </div>

          {/* X Axis Labels */}
          <div className="flex justify-between pl-12 pr-6 pt-2 font-mono text-[10.5px] text-ink-4">
            <span>W1 (Jul 28)</span>
            <span>W2 (Aug 04)</span>
            <span>W3 (Aug 11)</span>
            <span>W4 (Current)</span>
          </div>
        </div>

        {/* 4 Weekly Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          {/* W1 */}
          <div className="p-3.5 rounded-xl border border-stone/20 dark:border-stone/10 bg-[#FAF9F5] dark:bg-[#202528] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-serif text-xs font-bold text-ink dark:text-off-white">
                W1 (Jul 28)
              </span>
              <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-[#E5EFDB] text-[#4E752D] font-bold">
                On track
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[10px] text-ink-4">Jul 28 — Aug 03</span>
              <span className="font-serif text-sm font-bold text-ink dark:text-off-white">88%</span>
            </div>
            <p className="font-serif text-[11px] text-ink-4 leading-relaxed">
              Sprint 11 kickoff, architecture ratified and deliverables on track.
            </p>
          </div>

          {/* W2 */}
          <div className="p-3.5 rounded-xl border border-stone/20 dark:border-stone/10 bg-[#FAF9F5] dark:bg-[#202528] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-serif text-xs font-bold text-ink dark:text-off-white">
                W2 (Aug 04)
              </span>
              <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-[#FBEFDB] text-[#8F8137] font-bold">
                At risk
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[10px] text-ink-4">Aug 04 — Aug 10</span>
              <span className="font-serif text-sm font-bold text-ink dark:text-off-white">68%</span>
            </div>
            <p className="font-serif text-[11px] text-ink-4 leading-relaxed">
              Design token migration divergence identified in QA gate 1.
            </p>
          </div>

          {/* W3 */}
          <div className="p-3.5 rounded-xl border border-stone/20 dark:border-stone/10 bg-[#FAF9F5] dark:bg-[#202528] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-serif text-xs font-bold text-ink dark:text-off-white">
                W3 (Aug 11)
              </span>
              <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-[#E5EFDB] text-[#4E752D] font-bold">
                On track
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[10px] text-ink-4">Aug 11 — Aug 17</span>
              <span className="font-serif text-sm font-bold text-ink dark:text-off-white">85%</span>
            </div>
            <p className="font-serif text-[11px] text-ink-4 leading-relaxed">
              Token divergence resolved with Kairos agent pairing; automated checks green.
            </p>
          </div>

          {/* W4 */}
          <div className="p-3.5 rounded-xl border border-stone/20 dark:border-stone/10 bg-[#FAF9F5] dark:bg-[#202528] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-serif text-xs font-bold text-ink dark:text-off-white">
                W4 (Current)
              </span>
              <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-[#E5EFDB] text-[#4E752D] font-bold">
                On track
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[10px] text-ink-4">Aug 18 — Aug 24</span>
              <span className="font-serif text-sm font-bold text-ink dark:text-off-white">94%</span>
            </div>
            <p className="font-serif text-[11px] text-ink-4 leading-relaxed">
              Gate 2 validation completed; 18 criteria verified and delivery evidence locked.
            </p>
          </div>
        </div>
      </div>

      {/* ---------------- SECTION 2 (Dashboard 1): Detailed Execution & Verification ---------------- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Card 1: Tasks by Status */}
        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-5 border border-stone/30 dark:border-stone/20 shadow-2xs space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-serif text-xs font-bold uppercase tracking-wider text-ink dark:text-off-white">
                TASKS BY STATUS
              </h3>
              <p className="font-serif text-[11px] text-ink-4 mt-0.5">
                Distribution across Kanban columns
              </p>
            </div>
            <div className="flex items-center gap-2 font-serif text-xs text-ink-4">
              <span className="cursor-pointer hover:text-ink">All Tasks ⌄</span>
              <button
                type="button"
                onClick={() => toast.info('All Tasks', 'Viewing all task registers.')}
                className="flex items-center gap-0.5 hover:text-ink transition-colors cursor-pointer"
              >
                <span>See all</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Bar Chart Columns */}
          <div className="grid grid-cols-5 gap-3 pt-4">
            {/* To Do (12) */}
            <div className="flex flex-col items-center">
              <span className="font-serif text-xs font-bold text-ink dark:text-off-white mb-2">12</span>
              <div className="w-full h-32 bg-[#EFECE6] dark:bg-[#202528] rounded-lg p-1 flex flex-col justify-end">
                <div className="w-full h-[75%] bg-[#5E7079] rounded-md" />
              </div>
              <span className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold mt-2">
                TO DO
              </span>
            </div>

            {/* In Progress (5) */}
            <div className="flex flex-col items-center">
              <span className="font-serif text-xs font-bold text-ink dark:text-off-white mb-2">5</span>
              <div className="w-full h-32 bg-[#EFECE6] dark:bg-[#202528] rounded-lg p-1 flex flex-col justify-end">
                <div className="w-full h-[35%] bg-[#3E4F55] rounded-md" />
              </div>
              <span className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold mt-2">
                IN PROGRESS
              </span>
            </div>

            {/* Review (2) */}
            <div className="flex flex-col items-center">
              <span className="font-serif text-xs font-bold text-ink dark:text-off-white mb-2">2</span>
              <div className="w-full h-32 bg-[#EFECE6] dark:bg-[#202528] rounded-lg p-1 flex flex-col justify-end">
                <div className="w-full h-[15%] bg-[#8F8137] rounded-md" />
              </div>
              <span className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold mt-2">
                REVIEW
              </span>
            </div>

            {/* Done (6) */}
            <div className="flex flex-col items-center">
              <span className="font-serif text-xs font-bold text-ink dark:text-off-white mb-2">6</span>
              <div className="w-full h-32 bg-[#EFECE6] dark:bg-[#202528] rounded-lg p-1 flex flex-col justify-end">
                <div className="w-full h-[45%] bg-[#4E752D] rounded-md" />
              </div>
              <span className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold mt-2">
                DONE
              </span>
            </div>

            {/* Blockers (3) */}
            <div className="flex flex-col items-center">
              <span className="font-serif text-xs font-bold text-[#D94F4F] mb-2">3</span>
              <div className="w-full h-32 bg-[#EFECE6] dark:bg-[#202528] rounded-lg p-1 flex flex-col justify-end">
                <div className="w-full h-[25%] bg-[#D94F4F] rounded-md" />
              </div>
              <span className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold mt-2">
                BLOCKERS
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: Task Completion Status (Donut) */}
        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-5 border border-stone/30 dark:border-stone/20 shadow-2xs space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-serif text-xs font-bold uppercase tracking-wider text-ink dark:text-off-white">
                TASK COMPLETION STATUS
              </h3>
              <p className="font-serif text-[11px] text-ink-4 mt-0.5">
                Delivery contract fulfillment
              </p>
            </div>
            <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-[#FAF9F5] border border-stone/20 text-ink-4 font-semibold">
              Sprint 12
            </span>
          </div>

          <div className="flex items-center justify-around pt-2">
            {/* SVG Donut */}
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                {/* 19/25 = 76% (stroke-dasharray 76 24) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#3E4F55"
                  strokeWidth="11"
                  strokeDasharray="181.4 57.3"
                  strokeDashoffset="0"
                />
                {/* 6/25 = 24% */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#4E752D"
                  strokeWidth="11"
                  strokeDasharray="57.3 181.4"
                  strokeDashoffset="-181.4"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-serif text-2xl font-bold text-ink dark:text-off-white">19</span>
                <span className="font-mono text-[8.5px] uppercase tracking-wider text-ink-4 font-semibold">
                  INCOMPLETE
                </span>
              </div>
            </div>

            {/* Right Legend */}
            <div className="space-y-3 font-serif">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#3E4F55]" />
                  <span className="text-sm font-bold text-ink dark:text-off-white">19 Incomplete</span>
                </div>
                <div className="font-mono text-[10.5px] text-ink-4 pl-4.5">76% of total</div>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#4E752D]" />
                  <span className="text-sm font-bold text-ink dark:text-off-white">6 Complete</span>
                </div>
                <div className="font-mono text-[10.5px] text-ink-4 pl-4.5">24% delivered with evidence</div>
              </div>

              <div className="pt-2 border-t border-stone/20 font-serif text-xs text-ink-4">
                Total: <span className="font-bold text-ink dark:text-off-white">25 tasks</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Upcoming tasks by assignee & Completion over time */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Total upcoming tasks by assignee */}
        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-5 border border-stone/30 dark:border-stone/20 shadow-2xs space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-serif text-xs font-bold uppercase tracking-wider text-ink dark:text-off-white">
                TOTAL UPCOMING TASKS BY ASSIGNEE
              </h3>
              <p className="font-serif text-[11px] text-ink-4 mt-0.5">
                Active workload per team member
              </p>
            </div>
            <Users className="w-4 h-4 text-ink-4" />
          </div>

          <div className="space-y-2.5 pt-2">
            {[
              { initials: 'GS', name: 'George Stavros', count: 4, width: '90%' },
              { initials: 'PO', name: 'Precious Okafor', count: 4, width: '90%' },
              { initials: 'MS', name: 'Mayah Sinclair', count: 3, width: '70%' },
              { initials: 'VW', name: 'Valerie Wilcox', count: 3, width: '70%' },
              { initials: 'K', name: 'Kairos', count: 3, width: '70%' },
              { initials: 'LO', name: 'Lena Okafor', count: 2, width: '48%' },
            ].map((user) => (
              <div key={user.name} className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-full bg-stone/20 dark:bg-stone/10 flex items-center justify-center font-mono text-[10.5px] font-bold text-ink-3 shrink-0">
                  {user.initials}
                </span>
                <div className="flex-1 h-7 bg-[#FAF9F5] dark:bg-[#202528] rounded-md relative overflow-hidden flex items-center px-3">
                  <div
                    className="absolute inset-y-0 left-0 bg-[#3E4F55] rounded-md"
                    style={{ width: user.width }}
                  />
                  <span className="relative z-10 font-serif text-xs font-semibold text-white">
                    {user.name}
                  </span>
                </div>
                <span className="font-serif text-xs font-bold text-ink dark:text-off-white w-4 text-right">
                  {user.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Task completion over time */}
        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-5 border border-stone/30 dark:border-stone/20 shadow-2xs space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-serif text-xs font-bold uppercase tracking-wider text-ink dark:text-off-white">
                TASK COMPLETION OVER TIME
              </h3>
              <p className="font-serif text-[11px] text-ink-4 mt-0.5">
                Sprint trajectory &amp; burnup trend
              </p>
            </div>
            <div className="flex items-center gap-3 font-serif text-xs">
              <span className="flex items-center gap-1.5 text-ink-4">
                <span className="w-2.5 h-2.5 rounded-full bg-[#5E7079]" />
                <span>Total</span>
              </span>
              <span className="flex items-center gap-1.5 text-ink-4">
                <span className="w-2.5 h-2.5 rounded-full bg-[#4E752D]" />
                <span>Completed</span>
              </span>
            </div>
          </div>

          {/* Daily burnup bar columns */}
          <div className="grid grid-cols-10 gap-1.5 pt-4 items-end h-44">
            {[
              { date: '08/09', total: 20, done: 8 },
              { date: '09/09', total: 25, done: 9 },
              { date: '10/09', total: 30, done: 12 },
              { date: '11/09', total: 35, done: 12 },
              { date: '12/09', total: 40, done: 14 },
              { date: '13/09', total: 40, done: 18, highlight: true },
              { date: '14/09', total: 45, done: 18 },
              { date: '15/09', total: 45, done: 18 },
              { date: '16/09', total: 50, done: 25 },
              { date: '17/09', total: 85, done: 35 },
            ].map((day) => (
              <div key={day.date} className="flex flex-col items-center h-full justify-end">
                <div className="w-full bg-[#FAF9F5] dark:bg-[#202528] rounded-md p-1 h-32 flex items-end justify-center gap-1">
                  <div
                    className="w-1/2 bg-[#B8C2C6] rounded-sm"
                    style={{ height: `${day.total}%` }}
                  />
                  <div
                    className="w-1/2 bg-[#4E752D] rounded-sm"
                    style={{ height: `${day.done}%` }}
                  />
                </div>
                <span
                  className={`font-mono text-[9px] mt-2 ${
                    day.highlight
                      ? 'font-bold text-ink dark:text-off-white'
                      : 'text-ink-4'
                  }`}
                >
                  {day.date}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: Autonomous vs Human Checkpoints & Evidence Integrity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Autonomous Execution vs Human Checkpoints */}
        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-5 border border-stone/30 dark:border-stone/20 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-xs font-bold uppercase tracking-wider text-ink dark:text-off-white flex items-center gap-1.5">
              <Bot className="w-4 h-4 text-ink-4" />
              <span>AUTONOMOUS EXECUTION VS HUMAN CHECKPOINTS</span>
            </h3>
            <span className="font-mono text-[10px] px-2 py-0.5 rounded-md bg-[#E5EFDB] text-[#4E752D] font-bold">
              71% Autonomous
            </span>
          </div>

          <p className="font-serif text-xs text-ink-4 leading-relaxed">
            Kairos independently executes verification pipelines, prepares evidence dossiers, and flags consequential trade-offs for Valerie Wilcox.
          </p>

          <div className="h-4 rounded-full bg-[#3E4F55] overflow-hidden flex my-2">
            <div className="w-[29%] bg-[#8F8137]" />
          </div>

          <div className="flex justify-between font-serif text-xs text-ink-4">
            <span>Kairos Agent: <strong className="text-ink dark:text-off-white">6 tasks</strong></span>
            <span>Human Review: <strong className="text-ink dark:text-off-white">19 tasks</strong></span>
          </div>
        </div>

        {/* Delivery Evidence Integrity */}
        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-5 border border-stone/30 dark:border-stone/20 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-xs font-bold uppercase tracking-wider text-ink dark:text-off-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-ink-4" />
              <span>DELIVERY EVIDENCE INTEGRITY</span>
            </h3>
            <span className="font-mono text-[10px] px-2 py-0.5 rounded-md bg-[#E5EFDB] text-[#4E752D] font-bold">
              Gate 2 Validated
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-1">
            <div className="p-3 rounded-xl bg-[#FAF9F5] dark:bg-[#202528] text-center border border-stone/20">
              <div className="font-serif text-2xl font-bold text-[#4E752D]">18</div>
              <div className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold mt-1">
                VERIFIED CRITERIA
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#FAF9F5] dark:bg-[#202528] text-center border border-stone/20">
              <div className="font-serif text-2xl font-bold text-[#8F8137]">5</div>
              <div className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold mt-1">
                NEEDS REVIEW
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#FAF9F5] dark:bg-[#202528] text-center border border-stone/20">
              <div className="font-serif text-2xl font-bold text-[#D94F4F]">1</div>
              <div className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold mt-1">
                MISSING ARTIFACT
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
