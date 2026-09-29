'use client';

import React, { useState } from 'react';
import {
  Upload
} from 'lucide-react';
import { toast } from '@/lib/toast';

export function FilesTab() {
  const [activeFilter, setActiveFilter] = useState<'all' | 'specs' | 'policies' | 'evidence'>('all');

  const files = [
    {
      name: 'ONB-002 QA checklist.md',
      type: 'MD',
      typeColor: 'bg-[#FAF3D8] text-[#8F8137] border-[#EBE3BE]',
      meta: 'Sprint 12 · PAI-DEL-006 · Kairos reviewer run · Kairos',
      category: 'evidence',
    },
    {
      name: 'PAI-POL-001-Handbook.docx',
      type: 'DOC',
      typeColor: 'bg-[#E3F2FD] text-[#1976D2] border-[#BBDEFB]',
      meta: 'Sprint 12 · PAI-DEL-007 · source document v2.3 · Valerie',
      category: 'policies',
    },
    {
      name: 'Pipeline-Gate-Spec.pdf',
      type: 'PDF',
      typeColor: 'bg-[#FFEBEE] text-[#D32F2F] border-[#FFCDD2]',
      meta: 'Sprint 12 · PAI-DEL-013 · blocker evidence · George',
      category: 'specs',
    },
    {
      name: 'NVIDIA-NIM-Integration.md',
      type: 'MD',
      typeColor: 'bg-[#FAF3D8] text-[#8F8137] border-[#EBE3BE]',
      meta: 'Sprint 12 · PAI-DEL-010 · permission dependency · George',
      category: 'specs',
    },
    {
      name: 'Token diff report.md',
      type: 'MD',
      typeColor: 'bg-[#FAF3D8] text-[#8F8137] border-[#EBE3BE]',
      meta: 'Sprint 12 · PAI-DEL-009 · Kairos comparison · Mayah',
      category: 'evidence',
    },
    {
      name: 'Journey map.pdf',
      type: 'PDF',
      typeColor: 'bg-[#FFEBEE] text-[#D32F2F] border-[#FFCDD2]',
      meta: 'Sprint 11 · PAI-DEL-003 · completed evidence · Precious',
      category: 'evidence',
    },
  ];

  const filteredFiles = files.filter((f) => {
    if (activeFilter === 'all') return true;
    return f.category === activeFilter;
  });

  return (
    <div className="p-6 space-y-6 select-none animate-fadeIn">
      {/* Top Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="font-mono text-[10.5px] uppercase tracking-widest text-ink-4 font-semibold mb-1">
            DELIVERY / PROJECT EVIDENCE
          </div>
          <h1 className="font-serif text-2xl font-bold text-ink dark:text-off-white tracking-tight">
            Project Files &amp; Artifact Repository
          </h1>
          <p className="font-serif text-xs text-ink-4 mt-1">
            Project-scoped evidence organised by sprint, with first-class links to tasks, decisions, and agent runs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => toast.info('Upload File', 'Opening file uploader.')}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3E4F55] hover:bg-[#2F3B40] text-white font-serif text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Upload file</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveFilter('all')}
          className={`px-3.5 py-1.5 rounded-lg font-serif text-xs transition-colors cursor-pointer ${
            activeFilter === 'all'
              ? 'bg-[#3E4F55] text-white font-semibold'
              : 'bg-white dark:bg-[#1A1F22] border border-stone/25 text-ink-4 hover:text-ink'
          }`}
        >
          All files
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter('specs')}
          className={`px-3.5 py-1.5 rounded-lg font-serif text-xs transition-colors cursor-pointer ${
            activeFilter === 'specs'
              ? 'bg-[#3E4F55] text-white font-semibold'
              : 'bg-white dark:bg-[#1A1F22] border border-stone/25 text-ink-4 hover:text-ink'
          }`}
        >
          Specs
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter('policies')}
          className={`px-3.5 py-1.5 rounded-lg font-serif text-xs transition-colors cursor-pointer ${
            activeFilter === 'policies'
              ? 'bg-[#3E4F55] text-white font-semibold'
              : 'bg-white dark:bg-[#1A1F22] border border-stone/25 text-ink-4 hover:text-ink'
          }`}
        >
          Policies
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter('evidence')}
          className={`px-3.5 py-1.5 rounded-lg font-serif text-xs transition-colors cursor-pointer ${
            activeFilter === 'evidence'
              ? 'bg-[#3E4F55] text-white font-semibold'
              : 'bg-white dark:bg-[#1A1F22] border border-stone/25 text-ink-4 hover:text-ink'
          }`}
        >
          Agent evidence
        </button>
      </div>

      {/* File List Cards */}
      <div className="space-y-3">
        {filteredFiles.map((file) => (
          <div
            key={file.name}
            className="p-4 rounded-2xl bg-white dark:bg-[#1A1F22] border border-stone/30 dark:border-stone/20 shadow-2xs flex flex-wrap items-center justify-between gap-4 hover:border-stone/50 transition-all"
          >
            <div className="flex items-center gap-3.5">
              <span
                className={`w-10 h-10 rounded-xl border flex items-center justify-center font-mono text-xs font-bold shrink-0 ${file.typeColor}`}
              >
                {file.type}
              </span>
              <div>
                <h4 className="font-serif text-sm font-bold text-ink dark:text-off-white hover:text-olive transition-colors cursor-pointer">
                  {file.name}
                </h4>
                <p className="font-serif text-xs text-ink-4 mt-0.5">
                  {file.meta}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toast.info('Context', `Opening context for ${file.name}`)}
                className="px-3.5 py-1.5 rounded-xl border border-stone/25 hover:border-stone/40 bg-[#FAF9F5] dark:bg-[#202528] font-serif text-xs font-semibold text-ink dark:text-off-white cursor-pointer transition-colors"
              >
                Open context
              </button>
              <button
                type="button"
                onClick={() => toast.info('Evidence', `Verifying SHA-256 evidence for ${file.name}`)}
                className="px-3.5 py-1.5 rounded-xl border border-[#D1E3C0] dark:border-[#384F2E] bg-[#E5EFDB] dark:bg-[#2A3B22] font-serif text-xs font-semibold text-[#4E752D] dark:text-[#A7D180] cursor-pointer transition-colors"
              >
                View evidence
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
