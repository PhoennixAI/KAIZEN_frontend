'use client';

import React, { useState } from 'react';
import { X, Download } from 'lucide-react';
import { toast } from '@/lib/toast';

type ReportTab = 'week' | 'month' | 'quarter';

interface ReportSnapshot {
  activeProjects: string | number;
  avgCapacity: string;
  pipelineValue: string;
  tasksDone: string;
  capacities: { name: string; pct: number }[];
}

const REPORT_DATA: Record<ReportTab, ReportSnapshot> = {
  week: {
    activeProjects: 7,
    avgCapacity: '68%',
    pipelineValue: '£84k',
    tasksDone: '12 tasks done',
    capacities: [
      { name: 'Valerie Wilcox', pct: 100 },
      { name: 'Precious Onwukwe', pct: 90 },
      { name: 'Mayah Shobooye', pct: 85 },
      { name: 'Gbemsi', pct: 60 },
      { name: 'Jayden', pct: 45 },
    ],
  },
  month: {
    activeProjects: 9,
    avgCapacity: '71%',
    pipelineValue: '£212k',
    tasksDone: '54 tasks done',
    capacities: [
      { name: 'Valerie Wilcox', pct: 100 },
      { name: 'Precious Onwukwe', pct: 90 },
      { name: 'Mayah Shobooye', pct: 85 },
      { name: 'Gbemsi', pct: 60 },
      { name: 'Jayden', pct: 45 },
    ],
  },
  quarter: {
    activeProjects: 14,
    avgCapacity: '74%',
    pipelineValue: '£640k',
    tasksDone: '187 tasks done',
    capacities: [
      { name: 'Valerie Wilcox', pct: 100 },
      { name: 'Precious Onwukwe', pct: 90 },
      { name: 'Mayah Shobooye', pct: 85 },
      { name: 'Gbemsi', pct: 60 },
      { name: 'Jayden', pct: 45 },
    ],
  },
};

interface ReportsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: ReportTab;
}

export function ReportsModal({ isOpen, onClose, initialTab = 'week' }: ReportsModalProps) {
  const [currentTab, setCurrentTab] = useState<ReportTab>(initialTab);

  if (!isOpen) return null;

  const data = REPORT_DATA[currentTab];

  const handleExport = () => {
    const periodLabel = currentTab === 'week' ? 'This Week' : currentTab === 'month' ? 'This Month' : 'This Quarter';
    const csvContent = "data:text/csv;charset=utf-8," + 
      `Period,${periodLabel}\n` +
      `Active Projects,${data.activeProjects}\n` +
      `Avg Team Capacity,${data.avgCapacity}\n` +
      `Pipeline Value,${data.pipelineValue}\n` +
      `Completed Tasks,${data.tasksDone}\n\n` +
      `Team Member,Capacity\n` +
      data.capacities.map(c => `"${c.name}",${c.pct}%`).join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `kaizen_report_${currentTab}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success('Report Exported', `${periodLabel} business report CSV downloaded.`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 dark:bg-black/80 backdrop-blur-xs animate-fadeIn">
      <div 
        className="w-full max-w-xl bg-white dark:bg-[#1A1F22] rounded-2xl border border-stone/50 dark:border-stone/20 shadow-2xl overflow-hidden flex flex-col animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-stone/30 dark:border-stone/15 flex items-start justify-between shrink-0">
          <div>
            <h2 className="font-serif text-lg font-bold text-ink dark:text-off-white">
              Reports
            </h2>
            <p className="font-mono text-xs text-ink-4 mt-0.5">
              Business snapshot for PhoennixAI
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-stone/40 dark:border-stone/20 flex items-center justify-center text-ink-4 hover:text-ink dark:hover:text-white hover:bg-stone/10 dark:hover:bg-stone/5 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 overflow-y-auto max-h-[75vh]">
          {/* Segmented Period Tabs */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#D3CEBE]/40 dark:bg-stone/20 rounded-xl font-mono text-xs text-ink-3 dark:text-ink-4">
            <button
              type="button"
              onClick={() => setCurrentTab('week')}
              className={`py-2 px-3 rounded-lg font-mono uppercase tracking-wider transition-all cursor-pointer ${
                currentTab === 'week'
                  ? 'bg-white dark:bg-[#2A3135] text-ink dark:text-off-white font-bold shadow-xs'
                  : 'text-ink-4 hover:text-ink dark:hover:text-off-white'
              }`}
            >
              THIS WEEK
            </button>
            <button
              type="button"
              onClick={() => setCurrentTab('month')}
              className={`py-2 px-3 rounded-lg font-mono uppercase tracking-wider transition-all cursor-pointer ${
                currentTab === 'month'
                  ? 'bg-white dark:bg-[#2A3135] text-ink dark:text-off-white font-bold shadow-xs'
                  : 'text-ink-4 hover:text-ink dark:hover:text-off-white'
              }`}
            >
              THIS MONTH
            </button>
            <button
              type="button"
              onClick={() => setCurrentTab('quarter')}
              className={`py-2 px-3 rounded-lg font-mono uppercase tracking-wider transition-all cursor-pointer ${
                currentTab === 'quarter'
                  ? 'bg-white dark:bg-[#2A3135] text-ink dark:text-off-white font-bold shadow-xs'
                  : 'text-ink-4 hover:text-ink dark:hover:text-off-white'
              }`}
            >
              THIS QUATER
            </button>
          </div>

          {/* 4 Metrics Grid */}
          <div className="grid grid-cols-2 gap-3.5">
            <div className="bg-[#EBE7DF]/50 dark:bg-stone/10 rounded-xl p-4 border border-stone/30 dark:border-stone/15">
              <div className="font-serif text-2xl font-normal text-ink dark:text-off-white">{data.activeProjects}</div>
              <div className="font-mono text-[11px] text-ink-4 mt-1">Active projects</div>
            </div>

            <div className="bg-[#EBE7DF]/50 dark:bg-stone/10 rounded-xl p-4 border border-stone/30 dark:border-stone/15">
              <div className="font-serif text-2xl font-normal text-ink dark:text-off-white">{data.avgCapacity}</div>
              <div className="font-mono text-[11px] text-ink-4 mt-1">Avg. team capacity</div>
            </div>

            <div className="bg-[#EBE7DF]/50 dark:bg-stone/10 rounded-xl p-4 border border-stone/30 dark:border-stone/15">
              <div className="font-serif text-2xl font-normal text-ink dark:text-off-white">{data.pipelineValue}</div>
              <div className="font-mono text-[11px] text-ink-4 mt-1">Pipeline value</div>
            </div>

            <div className="bg-[#EBE7DF]/50 dark:bg-stone/10 rounded-xl p-4 border border-stone/30 dark:border-stone/15">
              <div className="font-serif text-2xl font-normal text-ink dark:text-off-white">{data.tasksDone}</div>
              <div className="font-mono text-[11px] text-ink-4 mt-1">Completed</div>
            </div>
          </div>

          {/* Capacity By Person Section */}
          <div className="space-y-3 pt-2">
            <div className="font-mono text-[10px] uppercase font-bold tracking-wider text-ink-4">
              CAPACITY BY PERSON
            </div>

            <div className="space-y-3">
              {data.capacities.map((item) => (
                <div key={item.name} className="flex items-center justify-between gap-4">
                  <span className="font-serif text-sm font-semibold text-ink dark:text-off-white w-36 shrink-0 truncate">
                    {item.name}
                  </span>
                  
                  {/* Progress Bar */}
                  <div className="flex-1 h-3 bg-[#E2DDD3] dark:bg-stone/20 rounded-full overflow-hidden flex items-center">
                    <div 
                      className="h-full bg-[#4C5E65] dark:bg-[#6A848E] rounded-full transition-all duration-500 ease-out" 
                      style={{ width: `${item.pct}%` }} 
                    />
                  </div>

                  <span className="font-mono text-xs text-ink-3 dark:text-ink-4 w-10 text-right shrink-0">
                    {item.pct}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4.5 border-t border-stone/30 dark:border-stone/15 bg-fog/20 dark:bg-stone/5 shrink-0">
          <button
            type="button"
            onClick={handleExport}
            className="w-full py-3 px-4 rounded-xl bg-[#4D5F66] hover:bg-[#3D4D54] text-white font-serif text-sm font-semibold transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export Report (.csv)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
