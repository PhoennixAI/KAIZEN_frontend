'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  AlertTriangle,
  Layers,
  BarChart2,
  Users
} from 'lucide-react';
import { toast } from '@/lib/toast';

interface WorkloadTabProps {
  onOpenSprintModal?: () => void;
}

export function WorkloadTab({ onOpenSprintModal }: WorkloadTabProps) {
  const [viewMode, setViewMode] = useState<'team' | 'timeline' | 'status'>('team');

  const members = [
    {
      initials: 'PO',
      name: 'Precious Onwukwe',
      role: 'LEAD ENGINEER',
      utilization: 95,
      utilizationBadge: '95%',
      badgeColor: 'bg-[#FDE8E8] text-[#D94F4F]',
      barColor: 'bg-[#D94F4F]',
      thresholdLabel: '>90%',
      commitments: ['Auth QA (PAI-DEL-008)', 'ONB-002 check (PAI-DEL-006)', 'Checklist persist (PAI-DEL-014)'],
    },
    {
      initials: 'MS',
      name: 'Mayah Sinclair',
      role: 'DESIGN LEAD',
      utilization: 70,
      utilizationBadge: '70%',
      badgeColor: 'bg-[#FAF3D8] text-[#8F8137]',
      barColor: 'bg-[#8F8137]',
      thresholdLabel: '70-90%',
      commitments: ['Token migration (PAI-DEL-009)', 'Notification panel (PAI-DEL-012)'],
    },
    {
      initials: 'GS',
      name: 'George Stavros',
      role: 'ENGINEERING DELIVERY',
      utilization: 45,
      utilizationBadge: '45%',
      badgeColor: 'bg-[#E5EFDB] text-[#4E752D]',
      barColor: 'bg-[#4E752D]',
      thresholdLabel: '<70%',
      commitments: ['NVIDIA NIM (PAI-DEL-010)', 'Sidebar SB-002 (PAI-DEL-004)', 'Pipeline rules (PAI-DEL-013)'],
    },
    {
      initials: 'VW',
      name: 'Valerie Wilcox',
      role: 'SUPER ADMIN / FOUNDER',
      utilization: 80,
      utilizationBadge: '80%',
      badgeColor: 'bg-[#FAF3D8] text-[#8F8137]',
      barColor: 'bg-[#8F8137]',
      thresholdLabel: '70-90%',
      commitments: ['Reviews (PAI-DEL-006, PAI-DEL-007)', 'NVIDIA debrief', 'Meridian escalation'],
    },
    {
      initials: 'LO',
      name: 'Lena Okafor',
      role: 'NEW JOINER · DAY 3',
      utilization: 30,
      utilizationBadge: '30%',
      badgeColor: 'bg-[#E5EFDB] text-[#4E752D]',
      barColor: 'bg-[#4E752D]',
      thresholdLabel: '<70%',
      commitments: ['Onboarding walkthrough', 'Local environment setup'],
    },
    {
      initials: 'K',
      name: 'Kairos',
      role: 'AGENT RUNTIME · SAFE OPS',
      utilization: 61,
      utilizationBadge: '61%',
      badgeColor: 'bg-[#E5EFDB] text-[#4E752D]',
      barColor: 'bg-[#4E752D]',
      thresholdLabel: '<70%',
      commitments: ['7 active runs', '3 awaiting evidence', 'Sprint 13 forecasting'],
    },
  ];

  return (
    <div className="p-6 space-y-6 select-none animate-fadeIn">
      {/* ---------------- Top Breadcrumbs & Title (Workload 1) ---------------- */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="font-mono text-[10.5px] uppercase tracking-widest text-ink-4 font-semibold mb-1">
            DELIVERY / TEAM CAPACITY
          </div>
          <h1 className="font-serif text-2xl font-bold text-ink dark:text-off-white tracking-tight">
            Capacity &amp; Utilisation
          </h1>
          <p className="font-serif text-xs text-ink-4 mt-1">
            Kairos continuously maintains utilisation from estimates, dependencies, completions, and meeting load.
          </p>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-stone/20 bg-white dark:bg-[#1A1F22] font-mono text-xs text-ink-3 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-[#8F8137]" />
          <span>Auto-computed by Kairos · 2m ago</span>
        </div>
      </div>

      {/* ---------------- Red Alert Banner: Sprint 13 Capacity Alert ---------------- */}
      <div className="p-4 rounded-2xl border border-[#F5C2C2] dark:border-[#522525] bg-[#FDE8E8]/60 dark:bg-[#341818]/60 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3 max-w-4xl">
          <div className="w-8 h-8 rounded-lg bg-[#F9D2D2] dark:bg-[#4E2121] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-4 h-4 text-[#D94F4F]" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#D94F4F]">
                UPCOMING SPRINT CAPACITY ALERT · SPRINT 13
              </span>
              <span className="px-2 py-0.5 rounded-full font-mono text-[10px] font-bold bg-[#D94F4F] text-white">
                113% Utilization (&gt;100%)
              </span>
            </div>
            <p className="font-serif text-xs text-ink-3 dark:text-off-white leading-relaxed">
              Total estimated story points (34 pts) exceed the team&apos;s planned sprint capacity (30 pts) by +4 pts. Consider rebalancing task assignments or deferring non-critical scope into the backlog.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenSprintModal || (() => toast.info('Sprint Lifecycle', 'Opening Sprint 12/13 transition modal.'))}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3E4F55] hover:bg-[#2F3B40] text-white font-serif text-xs font-semibold shadow-xs transition-colors cursor-pointer shrink-0"
        >
          <span className="w-2 h-2 rounded-full border border-white" />
          <span>Manage Sprint</span>
        </button>
      </div>

      {/* ---------------- 3 Top Stat Cards (Workload 1) ---------------- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs">
          <div className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold">
            TEAM LOAD
          </div>
          <div className="font-serif text-3xl font-bold text-ink dark:text-off-white my-1">
            72%
          </div>
          <div className="font-serif text-[11px] text-[#4E752D] dark:text-[#A7D180]">
            Within sustainable band
          </div>
        </div>

        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs">
          <div className="font-mono text-[9.5px] uppercase tracking-wider text-[#D94F4F] font-semibold">
            ABOVE 90% THRESHOLD
          </div>
          <div className="font-serif text-3xl font-bold text-[#D94F4F] my-1">
            1
          </div>
          <div className="font-serif text-[11px] text-[#D94F4F]">
            Precious Onwukwe (95%)
          </div>
        </div>

        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs">
          <div className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold">
            AVAILABLE BANDWIDTH
          </div>
          <div className="font-serif text-3xl font-bold text-[#4E752D] dark:text-[#A7D180] my-1">
            45%
          </div>
          <div className="font-serif text-[11px] text-ink-4">
            George Stavros (absorbs Sprint 13)
          </div>
        </div>
      </div>

      {/* ---------------- Weekly Workload Distribution by Story Points (Workload 1) ---------------- */}
      <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-5 border border-stone/30 dark:border-stone/20 shadow-2xs space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="font-serif text-sm font-bold text-ink dark:text-off-white flex items-center gap-2">
              <span className="w-5 h-5 rounded-md bg-[#FAF9F5] dark:bg-[#202528] flex items-center justify-center text-xs">
                📊
              </span>
              <span>Weekly Workload Distribution by Story Points</span>
            </h3>
            <p className="font-serif text-xs text-ink-4 mt-0.5">
              Visualizing assigned task story points per sprint week across team members to maintain sustainable velocity and prevent burnout.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-stone/20 dark:border-stone/10 p-0.5 bg-[#FAF9F5] dark:bg-[#202528]">
              {(['team', 'timeline', 'status'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewMode(mode)}
                  className={`px-3 py-1 rounded-md font-serif text-xs transition-colors cursor-pointer ${
                    viewMode === mode
                      ? 'bg-[#3E4F55] text-white font-semibold shadow-2xs'
                      : 'text-ink-4 hover:text-ink'
                  }`}
                >
                  {mode === 'team' && 'By Team Member'}
                  {mode === 'timeline' && 'By Week Timeline'}
                  {mode === 'status' && 'By Status'}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 border border-stone/20 rounded-lg p-0.5 bg-[#FAF9F5] dark:bg-[#202528]">
              <button
                type="button"
                className="p-1 rounded text-ink-4 hover:text-ink cursor-pointer"
                title="Stacked Chart"
              >
                <Layers className="w-4 h-4" />
              </button>
              <button
                type="button"
                className="p-1 rounded text-ink-4 hover:text-ink cursor-pointer"
                title="Bar Chart"
              >
                <BarChart2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 4 Summary Boxes */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-[#FAF9F5] dark:bg-[#202528] border border-stone/20 dark:border-stone/10">
            <div className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold">
              TOTAL STORY POINTS
            </div>
            <div className="font-serif text-lg font-bold text-ink dark:text-off-white mt-1">
              138 pts <span className="font-normal text-xs text-ink-4">across 4 weeks</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FAF9F5] dark:bg-[#202528] border border-stone/20 dark:border-stone/10">
            <div className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold">
              OVERALL UTILISATION
            </div>
            <div className="font-serif text-lg font-bold text-[#4E752D] dark:text-[#A7D180] mt-1">
              35% <span className="font-normal text-xs text-ink-4">sustainable</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FAF9F5] dark:bg-[#202528] border border-stone/20 dark:border-stone/10">
            <div className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold">
              WEEKLY PEAK OVERLOAD
            </div>
            <div className="font-serif text-lg font-bold text-[#4E752D] dark:text-[#A7D180] mt-1">
              0 members <span className="font-normal text-xs text-ink-4">&gt; weekly cap</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FAF9F5] dark:bg-[#202528] border border-stone/20 dark:border-stone/10">
            <div className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold">
              HIGHEST ASSIGNED LOAD
            </div>
            <div className="font-serif text-lg font-bold text-[#8F8137] mt-1">
              George (32 pts)
            </div>
          </div>
        </div>

        {/* Stacked Chart Canvas */}
        <div className="relative pt-6 pb-2">
          {/* Y-axis Guidelines */}
          <div className="relative h-48 w-full">
            {/* 32 */}
            <div className="absolute top-0 left-0 right-0 flex items-center">
              <span className="font-mono text-[10px] text-ink-4 w-8">32</span>
              <div className="flex-1 border-b border-dashed border-stone/20" />
            </div>
            {/* 24 */}
            <div className="absolute top-[25%] left-0 right-0 flex items-center">
              <span className="font-mono text-[10px] text-ink-4 w-8">24</span>
              <div className="flex-1 border-b border-dashed border-stone/20" />
            </div>
            {/* 16 */}
            <div className="absolute top-[50%] left-0 right-0 flex items-center">
              <span className="font-mono text-[10px] text-ink-4 w-8">16</span>
              <div className="flex-1 border-b border-dashed border-stone/20" />
            </div>
            {/* 15 (Sustainable Cap) */}
            <div className="absolute top-[53.1%] left-0 right-0 flex items-center z-10 pointer-events-none">
              <span className="w-8" />
              <div className="flex-1 border-b-2 border-dashed border-[#8F8137]/60" />
              <span className="font-mono text-[9.5px] font-bold text-[#8F8137] pl-2 uppercase">
                Sustainable Cap (15 pts/wk)
              </span>
            </div>
            {/* 8 */}
            <div className="absolute top-[75%] left-0 right-0 flex items-center">
              <span className="font-mono text-[10px] text-ink-4 w-8">8</span>
              <div className="flex-1 border-b border-dashed border-stone/20" />
            </div>
            {/* 0 */}
            <div className="absolute bottom-0 left-0 right-0 flex items-center">
              <span className="font-mono text-[10px] text-ink-4 w-8">0</span>
              <div className="flex-1 border-b border-stone/30" />
            </div>

            {/* Bars Column Grid */}
            <div className="absolute inset-0 pl-10 pr-4 flex items-end justify-around">
              {/* Precious: 29 pts */}
              <div className="flex flex-col items-center w-28">
                <div className="w-full flex flex-col justify-end h-44 rounded-t-sm overflow-hidden">
                  {/* W3 (5) */}
                  <div className="w-full bg-[#3B82F6]" style={{ height: '17%' }} />
                  {/* W2 (11) */}
                  <div className="w-full bg-[#8F8137]" style={{ height: '38%' }} />
                  {/* W1 (13) */}
                  <div className="w-full bg-[#5E7079]" style={{ height: '45%' }} />
                </div>
                <span className="font-serif text-xs text-ink dark:text-off-white font-medium mt-2">
                  Precious
                </span>
              </div>

              {/* Mayah: 20 pts */}
              <div className="flex flex-col items-center w-28">
                <div className="w-full flex flex-col justify-end h-32 rounded-t-sm overflow-hidden">
                  {/* W4 (5) */}
                  <div className="w-full bg-[#94A3B8]" style={{ height: '25%' }} />
                  {/* W2 (5) */}
                  <div className="w-full bg-[#8F8137]" style={{ height: '25%' }} />
                  {/* W1 (10) */}
                  <div className="w-full bg-[#5E7079]" style={{ height: '50%' }} />
                </div>
                <span className="font-serif text-xs text-ink dark:text-off-white font-medium mt-2">
                  Mayah
                </span>
              </div>

              {/* George: 32 pts */}
              <div className="flex flex-col items-center w-28">
                <div className="w-full flex flex-col justify-end h-48 rounded-t-sm overflow-hidden">
                  {/* W4 (13) */}
                  <div className="w-full bg-[#94A3B8]" style={{ height: '40%' }} />
                  {/* W3 (8) */}
                  <div className="w-full bg-[#3B82F6]" style={{ height: '25%' }} />
                  {/* W1 (11) */}
                  <div className="w-full bg-[#5E7079]" style={{ height: '35%' }} />
                </div>
                <span className="font-serif text-xs text-ink dark:text-off-white font-medium mt-2">
                  George
                </span>
              </div>

              {/* Valerie: 18 pts */}
              <div className="flex flex-col items-center w-28">
                <div className="w-full flex flex-col justify-end h-28 rounded-t-sm overflow-hidden">
                  {/* W3 (8) */}
                  <div className="w-full bg-[#3B82F6]" style={{ height: '44%' }} />
                  {/* W1 (10) */}
                  <div className="w-full bg-[#5E7079]" style={{ height: '56%' }} />
                </div>
                <span className="font-serif text-xs text-ink dark:text-off-white font-medium mt-2">
                  Valerie
                </span>
              </div>

              {/* Lena: 10 pts */}
              <div className="flex flex-col items-center w-28">
                <div className="w-full flex flex-col justify-end h-16 rounded-t-sm overflow-hidden">
                  {/* W3 (5) */}
                  <div className="w-full bg-[#3B82F6]" style={{ height: '50%' }} />
                  {/* W2 (5) */}
                  <div className="w-full bg-[#8F8137]" style={{ height: '50%' }} />
                </div>
                <span className="font-serif text-xs text-ink dark:text-off-white font-medium mt-2">
                  Lena
                </span>
              </div>

              {/* Kairos: 29 pts */}
              <div className="flex flex-col items-center w-28">
                <div className="w-full flex flex-col justify-end h-44 rounded-t-sm overflow-hidden">
                  {/* W4 (8) */}
                  <div className="w-full bg-[#94A3B8]" style={{ height: '28%' }} />
                  {/* W3 (8) */}
                  <div className="w-full bg-[#3B82F6]" style={{ height: '28%' }} />
                  {/* W2 (13) */}
                  <div className="w-full bg-[#8F8137]" style={{ height: '44%' }} />
                </div>
                <span className="font-serif text-xs text-ink dark:text-off-white font-medium mt-2">
                  Kairos
                </span>
              </div>
            </div>
          </div>

          {/* Chart Legend */}
          <div className="flex justify-center items-center gap-6 pt-8 font-serif text-xs text-ink-4">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-[#5E7079] rounded-xs" />
              <span>Week 1 (Current)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-[#8F8137] rounded-xs" />
              <span>Week 2</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-[#3B82F6] rounded-xs" />
              <span>Week 3</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-[#94A3B8] rounded-xs" />
              <span>Week 4</span>
            </div>
          </div>
        </div>

        {/* Inspect Team Member Workload Pills */}
        <div className="pt-2 border-t border-stone/15 dark:border-stone/10">
          <div className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold mb-2 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" />
            <span>Inspect Team Member Workload &amp; Task Points:</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { name: 'Precious', pts: '29 pts', dot: 'bg-[#8F8137]' },
              { name: 'Mayah', pts: '20 pts', dot: 'bg-[#5E7079]' },
              { name: 'George', pts: '32 pts', dot: 'bg-[#3B82F6]' },
              { name: 'Valerie', pts: '18 pts', dot: 'bg-[#1A1F22]' },
              { name: 'Lena', pts: '10 pts', dot: 'bg-[#D94F4F]' },
              { name: 'Kairos', pts: '29 pts', dot: 'bg-[#8F8137]' },
            ].map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => toast.info('Member Focus', `Highlighting tasks for ${p.name}`)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg border border-stone/20 dark:border-stone/10 bg-[#FAF9F5] dark:bg-[#202528] hover:bg-stone/15 text-xs font-serif text-ink dark:text-off-white cursor-pointer transition-colors"
              >
                <span className={`w-2 h-2 rounded-full ${p.dot}`} />
                <span>{p.name}</span>
                <span className="font-mono text-[10.5px] font-bold text-ink-4">{p.pts}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ---------------- 6 Team Member Capacity Cards (Workload 2 Combined on Same Screen) ---------------- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {members.map((m) => (
          <div
            key={m.name}
            className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs space-y-3"
          >
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-[#FAF9F5] dark:bg-[#202528] border border-stone/20 flex items-center justify-center font-mono text-xs font-bold text-ink-3">
                  {m.initials}
                </span>
                <div>
                  <h4 className="font-serif text-xs font-bold text-ink dark:text-off-white">
                    {m.name}
                  </h4>
                  <div className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold">
                    {m.role}
                  </div>
                </div>
              </div>

              <span className={`px-2 py-0.5 rounded-full font-mono text-[10.5px] font-bold ${m.badgeColor}`}>
                {m.utilizationBadge}
              </span>
            </div>

            {/* Utilisation Bar */}
            <div className="space-y-1">
              <div className="flex justify-between font-mono text-[10px] text-ink-4">
                <span>Utilisation</span>
                <span className="font-bold">{m.thresholdLabel}</span>
              </div>
              <div className="h-1.5 rounded-full bg-[#EFECE6] dark:bg-[#202528] overflow-hidden">
                <div
                  className={`h-full rounded-full ${m.barColor}`}
                  style={{ width: `${m.utilization}%` }}
                />
              </div>
            </div>

            {/* Active Commitments */}
            <div className="pt-1">
              <div className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold mb-1.5">
                ACTIVE COMMITMENTS ({m.commitments.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {m.commitments.map((c) => (
                  <span
                    key={c}
                    className="px-2 py-0.5 rounded-md border border-stone/20 dark:border-stone/10 bg-[#FAF9F5] dark:bg-[#202528] font-mono text-[10px] text-ink-3 dark:text-off-white"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
