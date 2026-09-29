'use client';

import React from 'react';
import {
  Sparkles,
  Plus,
  X
} from 'lucide-react';
import { toast } from '@/lib/toast';

export function BacklogTab() {
  const items = [
    {
      id: 'PAI-BL-001',
      title: 'Client portal self-service dashboard',
      subtext: 'Both items unblock the Meridian Corp portal deadline and have no open dependencies.',
      priority: 'HIGH',
      priorityColor: 'bg-[#FDE8E8] text-[#D94F4F]',
      effort: '8 pts',
      requester: 'Valerie',
    },
    {
      id: 'PAI-BL-002',
      title: 'Automated invoice generation from Pipeline gates',
      subtext: 'Eliminate manual accounting reconciliation between pipeline close and delivery start.',
      priority: 'HIGH',
      priorityColor: 'bg-[#FDE8E8] text-[#D94F4F]',
      effort: '5 pts',
      requester: 'Valerie',
    },
    {
      id: 'PAI-BL-003',
      title: 'Kairos context memory — cross-session persistence',
      subtext: 'Allows Kairos to recall architectural trade-offs, evidence records, and human notes across active sprints.',
      priority: 'MED',
      priorityColor: 'bg-[#FAF3D8] text-[#8F8137]',
      effort: '13 pts',
      requester: 'George',
    },
    {
      id: 'PAI-BL-004',
      title: 'Team availability calendar integration',
      subtext: 'Connect Google Calendar / Outlook busy blocks into Capacity auto-computation.',
      priority: 'MED',
      priorityColor: 'bg-[#FAF3D8] text-[#8F8137]',
      effort: '5 pts',
      requester: 'Mayah',
    },
    {
      id: 'PAI-BL-005',
      title: 'Ritual customisation — user-defined step order',
      subtext: 'Allow team members to customize daily delivery rituals and retrospectives.',
      priority: 'LOW',
      priorityColor: 'bg-stone/20 text-ink-4',
      effort: '3 pts',
      requester: 'Precious',
    },
    {
      id: 'PAI-BL-006',
      title: 'Dark mode theme support',
      subtext: 'Support low-light working environments across workbench views.',
      priority: 'LOW',
      priorityColor: 'bg-stone/20 text-ink-4',
      effort: '8 pts',
      requester: 'Mayah',
    },
    {
      id: 'PAI-BL-007',
      title: 'Scout agent — competitive intel scraping',
      subtext: 'Automate weekly market pulse summaries for product roadmap shaping.',
      priority: 'MED',
      priorityColor: 'bg-[#FAF3D8] text-[#8F8137]',
      effort: '13 pts',
      requester: 'Valerie',
    },
    {
      id: 'PAI-BL-008',
      title: 'Mobile responsive breakpoints (tablet + phone)',
      subtext: 'Refactor grid layouts for smaller screens.',
      priority: 'LOW',
      priorityColor: 'bg-stone/20 text-ink-4',
      effort: '8 pts',
      requester: 'George',
    },
  ];

  return (
    <div className="p-6 space-y-6 select-none animate-fadeIn">
      {/* Top Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="font-mono text-[10.5px] uppercase tracking-widest text-ink-4 font-semibold mb-1">
            DELIVERY / PRIORITISED BACKLOG
          </div>
          <h1 className="font-serif text-2xl font-bold text-ink dark:text-off-white tracking-tight">
            Backlog &amp; Kairos Sprint Recommendations
          </h1>
          <p className="font-serif text-xs text-ink-4 mt-1">
            Kairos recommends promotions using capacity, deadlines, dependencies, and the cost of inaction.
          </p>
        </div>

        <button
          type="button"
          onClick={() => toast.info('New Item', 'Opening backlog item creation modal.')}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3E4F55] hover:bg-[#2F3B40] text-white font-serif text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add item to backlog</span>
        </button>
      </div>

      {/* Kairos Sprint 13 Recommendation Box */}
      <div className="p-5 rounded-2xl border border-[#D9CE9B] dark:border-[#574E2B] bg-[#FAF8E8] dark:bg-[#292618] space-y-4 shadow-2xs">
        <div>
          <div className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#8F8137]">
            <Sparkles className="w-4 h-4" />
            <span>KAIROS SPRINT 13 RECOMMENDATION</span>
          </div>
          <p className="font-serif text-sm font-semibold text-ink dark:text-off-white mt-1">
            Promote <span className="font-mono text-xs font-bold text-[#8F8137]">PAI-BL-001</span> (Client portal) and <span className="font-mono text-xs font-bold text-[#8F8137]">PAI-BL-003</span> (Context memory) into active delivery.
          </p>
        </div>

        {/* Inner White Rationale Box */}
        <div className="p-4 rounded-xl bg-white dark:bg-[#1A1F22] border border-[#EBE3BE] dark:border-stone/20 space-y-2.5 font-serif text-xs">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-2">
            <span className="font-mono text-[10px] uppercase font-bold text-ink-4">
              WHY THIS
            </span>
            <span className="md:col-span-5 text-ink-3 dark:text-off-white">
              Both items unblock the Meridian Corp portal deadline and have zero unresolved dependencies.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-2">
            <span className="font-mono text-[10px] uppercase font-bold text-ink-4">
              WHY NOW
            </span>
            <span className="md:col-span-5 text-ink-3 dark:text-off-white">
              George Stavros has 45% capacity — the lowest of any engineer this sprint — and can absorb BL-003 cleanly.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-2">
            <span className="font-mono text-[10px] uppercase font-bold text-ink-4">
              DISPLACES
            </span>
            <span className="md:col-span-5 text-ink-3 dark:text-off-white">
              Mobile responsive breakpoints (PAI-BL-008) moves to Sprint 14 (low risk, no client-facing deadline attached).
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-2">
            <span className="font-mono text-[10px] uppercase font-bold text-ink-4">
              WHO CAN TAKE
            </span>
            <span className="md:col-span-5 text-ink-3 dark:text-off-white">
              George Stavros (BL-003, primary). Lena Okafor can shadow on BL-001 as part of onboarding ramp-up.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-2">
            <span className="font-mono text-[10px] uppercase font-bold text-ink-4">
              IF DO NOTHING
            </span>
            <span className="md:col-span-5 text-ink-3 dark:text-off-white">
              Portal deadline slips by at least one sprint — Precious flagged this as a client-visible escalation risk.
            </span>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => toast.success('Promotion Queued', 'PAI-BL-001 and PAI-BL-003 scheduled for Sprint 13.')}
            className="px-4 py-1.5 rounded-lg bg-[#8F8137] hover:bg-[#786D2E] text-white font-serif text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            Accept &amp; Promote
          </button>
          <button
            type="button"
            onClick={() => toast.info('Edit Recommendation', 'Opening rationale editor.')}
            className="px-3.5 py-1.5 rounded-lg border border-stone/30 dark:border-stone/20 bg-white dark:bg-[#1A1F22] hover:bg-[#FAF9F5] text-ink dark:text-off-white font-serif text-xs font-medium transition-colors cursor-pointer"
          >
            Edit recommendation
          </button>
          <button
            type="button"
            onClick={() => toast.info('Kairos Dialog', 'Asking Kairos for trade-off models.')}
            className="px-3.5 py-1.5 rounded-lg border border-stone/30 dark:border-stone/20 bg-white dark:bg-[#1A1F22] hover:bg-[#FAF9F5] text-ink dark:text-off-white font-serif text-xs font-medium transition-colors cursor-pointer"
          >
            Ask Kairos
          </button>
          <button
            type="button"
            onClick={() => toast.info('Dismissed', 'Recommendation dismissed.')}
            className="px-2 py-1 text-ink-4 hover:text-ink font-serif text-xs transition-colors cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      </div>

      {/* Prioritized Backlog Table */}
      <div className="border border-stone/30 dark:border-stone/20 rounded-2xl overflow-hidden bg-white dark:bg-[#1A1F22] shadow-2xs">
        {/* Table Header */}
        <div className="grid grid-cols-12 px-5 py-3 border-b border-stone/20 dark:border-stone/10 bg-[#FAF9F5] dark:bg-[#202528] font-mono text-[10px] font-bold tracking-wider text-ink-4 uppercase">
          <div className="col-span-2">ID</div>
          <div className="col-span-5">TITLE</div>
          <div className="col-span-1">PRIORITY</div>
          <div className="col-span-1">EFFORT</div>
          <div className="col-span-2">REQUESTER</div>
          <div className="col-span-1 text-right">ACTION</div>
        </div>

        {/* Table Rows */}
        <div className="divide-y divide-stone/20 dark:divide-stone/10">
          {items.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-12 px-5 py-3.5 items-center hover:bg-[#FAF9F5]/60 dark:hover:bg-[#202528]/50 transition-colors"
            >
              <div className="col-span-2 font-mono text-xs font-bold text-ink dark:text-off-white">
                {item.id}
              </div>

              <div className="col-span-5 pr-4">
                <div className="font-serif text-xs font-bold text-ink dark:text-off-white">
                  {item.title}
                </div>
                <p className="font-serif text-[11px] text-ink-4 line-clamp-1 mt-0.5">
                  {item.subtext}
                </p>
              </div>

              <div className="col-span-1">
                <span className={`px-2 py-0.5 rounded-md font-mono text-[9.5px] font-bold ${item.priorityColor}`}>
                  {item.priority}
                </span>
              </div>

              <div className="col-span-1 font-mono text-xs text-ink-3 dark:text-off-white">
                {item.effort}
              </div>

              <div className="col-span-2 font-serif text-xs text-ink-3 dark:text-off-white">
                {item.requester}
              </div>

              <div className="col-span-1 flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => toast.success('Promoted', `${item.id} promoted to next sprint.`)}
                  className="px-2.5 py-1 rounded-md border border-stone/25 hover:border-stone/50 bg-[#FAF9F5] dark:bg-[#202528] font-serif text-xs font-semibold text-ink dark:text-off-white cursor-pointer transition-colors"
                >
                  Promote
                </button>
                <button
                  type="button"
                  onClick={() => toast.info('Removed', `${item.id} removed from backlog.`)}
                  className="text-ink-4 hover:text-[#D94F4F] transition-colors cursor-pointer p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
