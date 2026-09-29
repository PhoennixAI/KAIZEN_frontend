'use client';

import React from 'react';
import {
  FolderKanban,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Plus,
  User
} from 'lucide-react';
import { toast } from '@/lib/toast';

export function PortfoliosTab() {
  const portfolios = [
    {
      id: 'enterprise-os',
      title: 'Enterprise OS & Internal Systems',
      status: 'ON TRACK',
      statusColor: 'bg-[#E5EFDB] text-[#4E752D] border-[#D1E3C0]',
      description: 'Core infrastructure, governance, operating systems, and automation daemons.',
      owner: 'Valerie Wilcox',
      dateRange: 'Jul 01 — Oct 31, 2026',
      progress: 71,
      projectsCount: 5,
      openTasks: 20,
      blockers: 3,
      projects: [
        {
          name: 'Kaizen.os',
          code: 'KZN',
          color: 'bg-[#3E4F55]',
          desc: 'Internal operating system delivery across product, people, and evidence.',
          progress: '58%',
        },
        {
          name: 'Admin / HR / Finance',
          code: 'ADM',
          color: 'bg-[#556970]',
          desc: 'Payroll verification, vendor SLA audits and operational ledger.',
          progress: '88%',
        },
        {
          name: 'Pulse.os',
          code: 'PLS',
          color: 'bg-[#8F8137]',
          desc: 'Real-time telemetry and server agent cluster health monitoring daemon.',
          progress: '28%',
        },
        {
          name: 'Document Management',
          code: 'DOC',
          color: 'bg-[#2979FF]',
          desc: 'Enterprise document repository, audit versioning and SHA-256 evidence links.',
          progress: '82%',
        },
        {
          name: 'Legacy Token v1.9 Migration',
          code: 'LGC',
          color: 'bg-[#9E9E9E]',
          desc: 'Deprecated token mapping schema and retirement of legacy olive palettes across core UI.',
          progress: '100%',
        },
      ],
    },
    {
      id: 'client-ecosystems',
      title: 'Client Ecosystems & Products',
      status: 'ON TRACK',
      statusColor: 'bg-[#E5EFDB] text-[#4E752D] border-[#D1E3C0]',
      description: 'Commercial client apps, brand marketing portals, and digital consumer products.',
      owner: 'Precious Okafor',
      dateRange: 'Aug 01 — Dec 15, 2026',
      progress: 67,
      projectsCount: 5,
      openTasks: 15,
      blockers: 1,
      projects: [
        {
          name: 'Phantom Studio',
          code: 'PHT',
          color: 'bg-[#7B5EA7]',
          desc: 'Interactive virtual production and real-time CGI visual pipeline.',
          progress: '42%',
        },
        {
          name: 'Agency Website',
          code: 'AGY',
          color: 'bg-[#4E752D]',
          desc: 'Brand marketing portal, case studies, high-contrast typography and showcase.',
          progress: '90%',
        },
        {
          name: 'Blessed Bites',
          code: 'BB',
          color: 'bg-[#E67E22]',
          desc: 'Food delivery and catering marketplace application with subscription logic.',
          progress: '35%',
        },
        {
          name: 'GCSE Revision App',
          code: 'GCS',
          color: 'bg-[#4E752D]',
          desc: 'Adaptive flashcards, revision quiz engine and student progress telemetry.',
          progress: '70%',
        },
        {
          name: 'Meridian Corp Acquisition Portal',
          code: 'MER',
          color: 'bg-[#8F8137]',
          desc: 'Dedicated enterprise dataroom and client onboarding pre-acquisition flow with full regulatory sign-off.',
          progress: '100%',
        },
      ],
    },
    {
      id: 'investor-governance',
      title: 'Investor & Leadership Governance',
      status: 'AT RISK',
      statusColor: 'bg-[#FBEFDB] text-[#D94F4F] border-[#F0D5BE]',
      description: 'Executive reporting, investor memos, capital allocation, and founder priority tracking.',
      owner: 'Valerie Wilcox',
      dateRange: 'Sep 01 — Nov 30, 2026',
      progress: 70,
      projectsCount: 2,
      openTasks: 6,
      blockers: 1,
      projects: [
        {
          name: 'NBTI Investor readiness',
          code: 'NBT',
          color: 'bg-[#D94F4F]',
          desc: 'Investor dataroom memo preparation, cap table audit and diligence pack.',
          progress: '65%',
        },
        {
          name: 'Valerie - Personal',
          code: 'VAL',
          color: 'bg-[#8F8137]',
          desc: 'Executive objectives, quarterly board reviews and personal strategic priorities.',
          progress: '75%',
        },
      ],
    },
  ];

  return (
    <div className="p-6 space-y-6 select-none animate-fadeIn">
      {/* ---------------- Top Header (Portfolios 1) ---------------- */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="font-mono text-[10.5px] uppercase tracking-widest text-ink-4 font-semibold mb-1">
            EXECUTIVE GOVERNANCE · MULTI-PROJECT PORTFOLIOS
          </div>
          <h1 className="font-serif text-2xl font-bold text-ink dark:text-off-white tracking-tight">
            Strategic Portfolios &amp; Cross-Project Rollups
          </h1>
          <p className="font-serif text-xs text-ink-4 mt-1">
            Monitor progress, health status, and resource distribution across multiple project initiatives from a single operational vantage point.
          </p>
        </div>

        <button
          type="button"
          onClick={() => toast.info('New Portfolio', 'Opening strategic portfolio creation drawer.')}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3E4F55] hover:bg-[#2F3B40] text-white font-serif text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Portfolio</span>
        </button>
      </div>

      {/* 3 Summary Metric Cards (Portfolios 1) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold">
              ACTIVE PORTFOLIOS
            </span>
            <FolderKanban className="w-4 h-4 text-ink-4" />
          </div>
          <div className="font-serif text-3xl font-bold text-ink dark:text-off-white my-1">
            3
          </div>
          <div className="font-serif text-[11px] text-ink-4">
            12 connected initiatives
          </div>
        </div>

        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold">
              ON TRACK PORTFOLIOS
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#4E752D]" />
          </div>
          <div className="font-serif text-3xl font-bold text-[#4E752D] dark:text-[#A7D180] my-1">
            2
          </div>
          <div className="font-serif text-[11px] text-[#4E752D] dark:text-[#A7D180]">
            Healthy milestone trajectory
          </div>
        </div>

        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9.5px] uppercase tracking-wider text-[#D94F4F] font-semibold">
              AT RISK PORTFOLIOS
            </span>
            <AlertTriangle className="w-4 h-4 text-[#D94F4F]" />
          </div>
          <div className="font-serif text-3xl font-bold text-[#D94F4F] my-1">
            1
          </div>
          <div className="font-serif text-[11px] text-[#D94F4F]">
            Attention required on dependencies
          </div>
        </div>
      </div>

      {/* ---------------- Portfolio Sections (Portfolios 1 & 2 Combined on Same Screen) ---------------- */}
      <div className="space-y-6">
        {portfolios.map((portfolio) => (
          <div
            key={portfolio.id}
            className="bg-white dark:bg-[#1A1F22] rounded-2xl p-5 border border-stone/30 dark:border-stone/20 shadow-2xs space-y-4"
          >
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="font-serif text-lg font-bold text-ink dark:text-off-white">
                    {portfolio.title}
                  </h2>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold border ${portfolio.statusColor}`}
                  >
                    {portfolio.status}
                  </span>
                </div>
                <p className="font-serif text-xs text-ink-4 mt-0.5">
                  {portfolio.description}
                </p>
              </div>

              <div className="flex items-center gap-2 font-serif text-xs text-ink-4">
                <User className="w-3.5 h-3.5" />
                <span>{portfolio.owner}</span>
                <span>·</span>
                <span className="font-mono text-[11px]">{portfolio.dateRange}</span>
              </div>
            </div>

            {/* Overall Progress Bar & Metric Numbers */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-stone/15 dark:border-stone/10">
              <div className="flex-1 min-w-[280px]">
                <div className="flex justify-between font-mono text-xs text-ink-4 mb-1.5">
                  <span>Overall Portfolio Progress</span>
                  <span className="font-bold text-ink dark:text-off-white">{portfolio.progress}%</span>
                </div>
                <div className="h-2 rounded-full bg-[#EFECE6] dark:bg-[#202528] overflow-hidden">
                  <div
                    className="h-full bg-[#3E4F55] rounded-full transition-all duration-500"
                    style={{ width: `${portfolio.progress}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-6 pl-4 border-l border-stone/15 dark:border-stone/10">
                <div className="text-center">
                  <div className="font-serif text-xl font-bold text-ink dark:text-off-white">
                    {portfolio.projectsCount}
                  </div>
                  <div className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold">
                    PROJECTS
                  </div>
                </div>

                <div className="text-center">
                  <div className="font-serif text-xl font-bold text-ink dark:text-off-white">
                    {portfolio.openTasks}
                  </div>
                  <div className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold">
                    OPEN TASKS
                  </div>
                </div>

                <div className="text-center">
                  <div className="font-serif text-xl font-bold text-[#D94F4F]">
                    {portfolio.blockers}
                  </div>
                  <div className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold">
                    BLOCKERS
                  </div>
                </div>
              </div>
            </div>

            {/* Connected Projects Subgrid */}
            <div className="pt-2">
              <div className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold mb-2.5">
                CONNECTED PROJECTS ({portfolio.projects.length})
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {portfolio.projects.map((proj, idx) => (
                  <div
                    key={proj.name}
                    onClick={() => toast.info('Project', `Navigating to ${proj.name}`)}
                    className={`p-3.5 rounded-xl border border-stone/20 dark:border-stone/10 bg-[#FAF9F5] dark:bg-[#202528] hover:border-stone/40 transition-all cursor-pointer flex items-center justify-between group ${
                      idx === 4 ? 'md:col-span-2' : ''
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <span className={`w-2.5 h-2.5 rounded-full ${proj.color} shrink-0 mt-1`} />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-serif text-xs font-bold text-ink dark:text-off-white group-hover:text-olive transition-colors">
                            {proj.name}
                          </span>
                          <span className="font-mono text-[9.5px] text-ink-4">
                            {proj.code}
                          </span>
                        </div>
                        <p className="font-serif text-[11px] text-ink-4 line-clamp-1 mt-0.5">
                          {proj.desc}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-ink dark:text-off-white pl-3 shrink-0">
                      <span>{proj.progress}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-ink-4 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
