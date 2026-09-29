'use client';

import React, { useState } from 'react';
import {
  Download,
  FolderKanban,
  ShieldCheck,
  Search,
  FileText,
  RotateCcw,
  Trash2
} from 'lucide-react';
import { toast } from '@/lib/toast';

interface ArchiveTabProps {
  onNavigateToProjects?: () => void;
}

export function ArchiveTab({ onNavigateToProjects }: ArchiveTabProps) {
  const [activeTab, setActiveTab] = useState<'projects' | 'tasks' | 'audit'>('projects');
  const [searchQuery, setSearchQuery] = useState('');

  const archivedProjects = [
    {
      name: 'Meridian Corp Acquisition Portal',
      code: 'MER',
      dotColor: 'bg-[#8F8137]',
      archivedDate: 'AUG 15, 2026',
      description: 'Dedicated enterprise dataroom and client onboarding pre-acquisition flow with full regulatory sign-off.',
      progress: '100%',
      closureJustification: 'Strategic initiative completed and accepted by executive committee.',
      owner: 'Precious Okafor',
      evidenceCount: 14,
    },
    {
      name: 'Legacy Token v1.9 Migration',
      code: 'LGC',
      dotColor: 'bg-[#9E9E9E]',
      archivedDate: 'JUL 20, 2026',
      description: 'Deprecated token mapping schema and retirement of legacy olive palettes across core UI.',
      progress: '100%',
      closureJustification: 'Superseded by v2.4 slate tokens release.',
      owner: 'Mayah Sinclair',
      evidenceCount: 8,
    },
  ];

  return (
    <div className="p-6 space-y-6 select-none animate-fadeIn">
      {/* Top Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="font-mono text-[10.5px] uppercase tracking-widest text-ink-4 font-semibold mb-1 flex items-center gap-1.5">
            <span>🔒</span>
            <span>KAIZEN OS · STRATEGIC GOVERNANCE &amp; COLD STORAGE</span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-ink dark:text-off-white tracking-tight">
            Archive Vault &amp; Historical Records
          </h1>
          <p className="font-serif text-xs text-ink-4 mt-1">
            Preserved repository for completed strategic initiatives, closed delivery projects, and archived sprint artifacts with immutable audit history.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => toast.info('Export Dossier', 'Exporting consolidated immutable archive bundle.')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone/30 dark:border-stone/20 bg-white dark:bg-[#1A1F22] hover:bg-[#FAF9F5] text-ink dark:text-off-white font-serif text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Dossier</span>
          </button>
          <button
            type="button"
            onClick={onNavigateToProjects || (() => toast.info('Projects', 'Navigating to active workspace.'))}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3E4F55] hover:bg-[#2F3B40] text-white font-serif text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <FolderKanban className="w-3.5 h-3.5" />
            <span>Active Projects Workspace</span>
          </button>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs">
          <div className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold">
            ARCHIVED PROJECTS
          </div>
          <div className="flex items-baseline gap-2.5 my-1">
            <span className="font-serif text-3xl font-bold text-ink dark:text-off-white">2</span>
            <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-stone/20 text-ink-4 font-bold">
              Cold storage
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs">
          <div className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold">
            ARCHIVED TASKS
          </div>
          <div className="flex items-baseline gap-2.5 my-1">
            <span className="font-serif text-3xl font-bold text-ink dark:text-off-white">3</span>
            <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-[#E5EFDB] text-[#4E752D] font-bold">
              Delivered
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs">
          <div className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold">
            EVIDENCE LINKED
          </div>
          <div className="flex items-baseline gap-2.5 my-1">
            <span className="font-serif text-3xl font-bold text-ink dark:text-off-white">25</span>
            <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-[#FAF3D8] text-[#8F8137] font-bold">
              Artifacts locked
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs">
          <div className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold">
            LEDGER INTEGRITY
          </div>
          <div className="flex items-center gap-1.5 my-1 pt-1 text-[#4E752D] dark:text-[#A7D180]">
            <ShieldCheck className="w-5 h-5" />
            <span className="font-mono text-sm font-bold">SHA-256 Immutable</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-2 rounded-2xl bg-white dark:bg-[#1A1F22] border border-stone/30 dark:border-stone/20 shadow-2xs">
        <div className="inline-flex rounded-xl p-1 bg-[#FAF9F5] dark:bg-[#202528] border border-stone/20 dark:border-stone/10">
          <button
            type="button"
            onClick={() => setActiveTab('projects')}
            className={`px-3 py-1 rounded-lg font-serif text-xs transition-colors cursor-pointer ${
              activeTab === 'projects'
                ? 'bg-white dark:bg-[#1A1F22] text-ink dark:text-off-white font-bold shadow-2xs'
                : 'text-ink-4 hover:text-ink'
            }`}
          >
            Archived Projects (2)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('tasks')}
            className={`px-3 py-1 rounded-lg font-serif text-xs transition-colors cursor-pointer ${
              activeTab === 'tasks'
                ? 'bg-white dark:bg-[#1A1F22] text-ink dark:text-off-white font-bold shadow-2xs'
                : 'text-ink-4 hover:text-ink'
            }`}
          >
            Archived Tasks (3)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('audit')}
            className={`px-3 py-1 rounded-lg font-serif text-xs transition-colors cursor-pointer ${
              activeTab === 'audit'
                ? 'bg-white dark:bg-[#1A1F22] text-ink dark:text-off-white font-bold shadow-2xs'
                : 'text-ink-4 hover:text-ink'
            }`}
          >
            Audit Log (3)
          </button>
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-ink-4" />
          <input
            type="text"
            placeholder="Search projects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-stone/20 dark:border-stone/10 bg-[#FAF9F5] dark:bg-[#202528] text-xs font-serif text-ink dark:text-off-white focus:outline-none focus:border-stone/40"
          />
        </div>
      </div>

      {/* Archived Projects List */}
      <div className="space-y-4">
        {archivedProjects
          .filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
          .map((proj) => (
            <div
              key={proj.name}
              className="bg-white dark:bg-[#1A1F22] rounded-2xl p-5 border border-stone/30 dark:border-stone/20 shadow-2xs space-y-3.5"
            >
              {/* Header & Status */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${proj.dotColor}`} />
                    <h3 className="font-serif text-base font-bold text-ink dark:text-off-white">
                      {proj.name}
                    </h3>
                    <span className="font-mono text-[9.5px] text-ink-4 px-1.5 py-0.5 rounded bg-stone/20">
                      {proj.code}
                    </span>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded-md bg-stone/15 text-ink-4 font-bold flex items-center gap-1">
                      <span>🔒</span>
                      <span>ARCHIVED · {proj.archivedDate}</span>
                    </span>
                  </div>
                  <p className="font-serif text-xs text-ink-4">
                    {proj.description}
                  </p>
                </div>

                <div className="text-right">
                  <div className="font-mono text-[10px] text-ink-4">Final Delivery</div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="font-serif text-sm font-bold text-ink dark:text-off-white">
                      {proj.progress}
                    </span>
                    <div className="w-20 h-1.5 rounded-full bg-[#EFECE6] dark:bg-[#202528] overflow-hidden">
                      <div className="h-full bg-[#4E752D] rounded-full w-full" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Closure Justification Banner */}
              <div className="p-3 rounded-xl bg-[#FAF9F5] dark:bg-[#202528] border border-stone/20 dark:border-stone/10 flex flex-wrap items-center justify-between gap-2 font-serif text-xs">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#4E752D] shrink-0" />
                  <span className="text-ink-3 dark:text-off-white">
                    <strong className="font-mono text-[10px] uppercase font-bold text-ink-4">
                      Closure Justification:
                    </strong>{' '}
                    {proj.closureJustification}
                  </span>
                </div>

                <div className="font-serif text-xs text-ink-4">
                  Owner: <strong className="text-ink dark:text-off-white">{proj.owner}</strong> · Evidence: <strong className="text-ink dark:text-off-white">{proj.evidenceCount} files</strong>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toast.info('Retrospective', `Loading dossier for ${proj.name}`)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone/25 hover:border-stone/40 bg-white dark:bg-[#1A1F22] font-serif text-xs font-semibold text-ink dark:text-off-white cursor-pointer transition-colors shadow-2xs"
                  >
                    <FileText className="w-3.5 h-3.5 text-ink-4" />
                    <span>View Retrospective Dossier</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toast.success('Workspace Restored', `${proj.name} unarchived to active delivery pipeline.`)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#D1E3C0] dark:border-[#384F2E] bg-[#E5EFDB] dark:bg-[#2A3B22] font-serif text-xs font-semibold text-[#4E752D] dark:text-[#A7D180] hover:opacity-90 cursor-pointer transition-opacity"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore to Active Workspace</span>
                  </button>
                </div>

                <div className="flex items-center gap-4 font-serif text-xs">
                  <button
                    type="button"
                    onClick={() => toast.info('Export', `Exporting ${proj.code} JSON schema.`)}
                    className="flex items-center gap-1 text-ink-4 hover:text-ink transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toast.error('Protected', 'Purging cold-storage artifacts requires Super Admin dual key.')}
                    className="flex items-center gap-1 text-ink-4 hover:text-[#D94F4F] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Purge Record</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
