'use client';

import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  FileText,
  FileCode2
} from 'lucide-react';
import { toast } from '@/lib/toast';

interface OverviewTabProps {
  onNavigateToBoard: () => void;
  selectedProjectId?: string;
  selectedProjectName?: string;
}

export function OverviewTab({ onNavigateToBoard, selectedProjectId, selectedProjectName }: OverviewTabProps) {
  const milestones = [
    {
      id: 1,
      name: 'Gate 1: Verification Contracts & Audit Spec',
      status: 'completed',
      date: 'Jul 28, 2026',
    },
    {
      id: 2,
      name: 'Gate 2: ONB Stepper & Evidence Review Workspace',
      status: 'active',
      date: 'Aug 15, 2026',
    },
    {
      id: 3,
      name: 'Gate 3: NVIDIA NIM Autonomous Agent Integration',
      status: 'upcoming',
      date: 'Sep 30, 2026',
    },
    {
      id: 4,
      name: 'Gate 4: Multi-Project Executive Governance Signoff',
      status: 'upcoming',
      date: 'Oct 31, 2026',
    },
  ];

  const roles = [
    { name: 'Valerie Wilcox', role: 'Super Admin / Lead', initials: 'VW', bg: 'bg-[#3E4F55]' },
    { name: 'Precious Okafor', role: 'Delivery Lead', initials: 'PO', bg: 'bg-[#7B5EA7]' },
    { name: 'Mayah Sinclair', role: 'Design Systems & QA', initials: 'MS', bg: 'bg-[#3F968A]' },
    { name: 'George Stavros', role: 'Integration Engineer', initials: 'GS', bg: 'bg-[#556970]' },
    { name: 'Kairos Autonomous Agent', role: 'AI Verification Daemon', initials: 'KI', bg: 'bg-[#8F8137]' },
  ];

  const resources = [
    {
      name: 'Architecture & Spec.pdf',
      meta: 'Updated 2d ago · PDF',
      icon: FileText,
    },
    {
      name: 'NIM Verification Protocol.md',
      meta: 'Updated yesterday · Markdown',
      icon: FileText,
    },
    {
      name: 'Gate 2 Evidence Bundle.fig',
      meta: 'Figma · Design signoff',
      icon: FileCode2,
    },
  ];

  return (
    <div className="p-6 space-y-6 select-none animate-fadeIn">
      {/* Top Banner */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="font-mono text-[10.5px] uppercase tracking-widest text-ink-4 font-semibold mb-1">
            PROJECT OVERVIEW · {selectedProjectId ? selectedProjectId.substring(0, 3).toUpperCase() : 'KZN'}
          </div>
          <h1 className="font-serif text-2xl font-bold text-ink dark:text-off-white tracking-tight">
            {selectedProjectName || 'Kaizen.os'}
          </h1>
          <p className="font-serif text-xs text-ink-4 mt-1">
            Live delivery stream across product, engineering, and evidence.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded-full font-mono text-xs font-semibold uppercase bg-[#E5EFDB] dark:bg-[#2A3B22] text-[#4E752D] dark:text-[#A7D180] border border-[#D1E3C0] dark:border-[#384F2E]">
            On track
          </span>
          <button
            type="button"
            onClick={onNavigateToBoard}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3E4F55] hover:bg-[#2F3B40] text-white font-serif text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <span>Go to Board</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs">
          <div className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold">
            DELIVERY PROGRESS
          </div>
          <div className="font-serif text-3xl font-bold text-ink dark:text-off-white my-1">
            58%
          </div>
        </div>

        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs">
          <div className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold">
            ACTIVE SPRINT TASKS
          </div>
          <div className="font-serif text-3xl font-bold text-ink dark:text-off-white my-1">
            19
          </div>
        </div>

        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs">
          <div className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold">
            VERIFIED EVIDENCE
          </div>
          <div className="font-serif text-3xl font-bold text-[#4E752D] dark:text-[#A7D180] my-1">
            6
          </div>
        </div>

        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs">
          <div className="font-mono text-[9.5px] uppercase tracking-wider text-[#D94F4F] font-semibold">
            ACTIVE BLOCKERS
          </div>
          <div className="font-serif text-3xl font-bold text-[#D94F4F] my-1">
            1
          </div>
        </div>
      </div>

      {/* Middle Grid: Milestones & Roles */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left: Milestones & Stage Gates */}
        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-5 border border-stone/30 dark:border-stone/20 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-base font-bold text-ink dark:text-off-white flex items-center gap-2">
              <span>⚑</span>
              <span>Milestones &amp; Stage Gates</span>
            </h3>
            <span className="font-mono text-xs text-ink-4">Gate 2 in review</span>
          </div>

          <div className="space-y-2.5">
            {milestones.map((m) => (
              <div
                key={m.id}
                className="p-3.5 rounded-xl border border-stone/20 dark:border-stone/10 bg-[#FAF9F5] dark:bg-[#202528] flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  {m.status === 'completed' && (
                    <CheckCircle2 className="w-4 h-4 text-[#4E752D] shrink-0" />
                  )}
                  {m.status === 'active' && (
                    <span className="w-4 h-4 rounded-full border-2 border-[#8F8137] flex items-center justify-center shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#8F8137]" />
                    </span>
                  )}
                  {m.status === 'upcoming' && (
                    <Circle className="w-4 h-4 text-stone shrink-0" />
                  )}
                  <div>
                    <div className="font-serif text-xs font-semibold text-ink dark:text-off-white">
                      {m.name}
                    </div>
                    <div className="font-mono text-[9.5px] uppercase tracking-wider font-bold mt-0.5">
                      {m.status === 'completed' && (
                        <span className="text-[#4E752D]">COMPLETED</span>
                      )}
                      {m.status === 'active' && (
                        <span className="text-[#8F8137]">ACTIVE</span>
                      )}
                      {m.status === 'upcoming' && (
                        <span className="text-ink-4">UPCOMING</span>
                      )}
                    </div>
                  </div>
                </div>

                <span className="font-mono text-xs text-ink-4">{m.date}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Project Roles */}
        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-5 border border-stone/30 dark:border-stone/20 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-base font-bold text-ink dark:text-off-white flex items-center gap-2">
              <span>👥</span>
              <span>Project Roles</span>
            </h3>
            <span className="font-mono text-xs text-ink-4">5 assigned</span>
          </div>

          <div className="space-y-2.5">
            {roles.map((r) => (
              <div
                key={r.name}
                className="p-3 rounded-xl border border-stone/20 dark:border-stone/10 bg-[#FAF9F5] dark:bg-[#202528] flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-7 h-7 rounded-full text-white flex items-center justify-center font-mono text-[10.5px] font-bold shrink-0 ${r.bg}`}
                  >
                    {r.initials}
                  </div>
                  <div>
                    <div className="font-serif text-xs font-semibold text-ink dark:text-off-white">
                      {r.name}
                    </div>
                    <div className="font-serif text-[11px] text-ink-4">{r.role}</div>
                  </div>
                </div>

                <span className="font-serif text-xs text-ink-4">Active</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom: Key Resources & Brief */}
      <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-5 border border-stone/30 dark:border-stone/20 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-base font-bold text-ink dark:text-off-white flex items-center gap-2">
            <span>📄</span>
            <span>Key Resources &amp; Brief</span>
          </h3>
          <button
            type="button"
            onClick={() => toast.info('Artifacts', 'Opening project files repository.')}
            className="font-mono text-xs text-ink-4 hover:text-ink transition-colors cursor-pointer"
          >
            View all files
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {resources.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.name}
                onClick={() => toast.info('Resource', `Opening ${item.name}`)}
                className="p-4 rounded-xl border border-stone/20 dark:border-stone/10 bg-[#FAF9F5] dark:bg-[#202528] hover:border-stone/40 transition-all cursor-pointer space-y-1 group"
              >
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-ink-4 group-hover:text-olive transition-colors shrink-0" />
                  <span className="font-serif text-xs font-semibold text-ink dark:text-off-white truncate group-hover:text-olive">
                    {item.name}
                  </span>
                </div>
                <div className="font-mono text-[10.5px] text-ink-4">{item.meta}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
