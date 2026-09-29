'use client';

import React from 'react';

interface GanttTask {
  id: string;
  name: string;
  leftPercent: number;
  widthPercent: number;
  barColor: string;
}

const GANTT_ITEMS: GanttTask[] = [
  { id: 'PAI-DEL-012', name: 'Implement notific...', leftPercent: 10, widthPercent: 26, barColor: 'bg-[#4A5D64]' },
  { id: 'PAI-DEL-013', name: 'Pipeline stage gate...', leftPercent: 18, widthPercent: 23, barColor: 'bg-[#D94F4F]' },
  { id: 'PAI-DEL-014', name: 'Onboarding check...', leftPercent: 25, widthPercent: 20, barColor: 'bg-[#4A5D64]' },
  { id: 'PAI-DEL-008', name: 'Auth screens QA —...', leftPercent: 32, widthPercent: 16, barColor: 'bg-[#4A5D64]' },
  { id: 'PAI-DEL-009', name: 'Design system tok...', leftPercent: 39, widthPercent: 26, barColor: 'bg-[#4A5D64]' },
  { id: 'PAI-DEL-010', name: 'API layer — NVIDI...', leftPercent: 46, widthPercent: 23, barColor: 'bg-[#D94F4F]' },
  { id: 'PAI-DEL-006', name: 'ONB-002 stepper c...', leftPercent: 53, widthPercent: 19, barColor: 'bg-[#8F8137]' },
  { id: 'PAI-DEL-007', name: 'Employee handbo...', leftPercent: 60, widthPercent: 16, barColor: 'bg-[#8F8137]' },
  { id: 'PAI-DEL-003', name: 'Pre-acquisition po...', leftPercent: 67, widthPercent: 26, barColor: 'bg-[#4E752D]' },
  { id: 'PAI-DEL-004', name: 'Sidebar collapsed ...', leftPercent: 16, widthPercent: 23, barColor: 'bg-[#4E752D]' },
  { id: 'PAI-DEL-005', name: 'New joiner onboar...', leftPercent: 23, widthPercent: 20, barColor: 'bg-[#4E752D]' },
  { id: 'PAI-DEL-015', name: 'Onboarding walkt...', leftPercent: 31, widthPercent: 16, barColor: 'bg-[#4A5D64]' },
  { id: 'PAI-DEL-016', name: 'API documentatio...', leftPercent: 38, widthPercent: 26, barColor: 'bg-[#4A5D64]' },
  { id: 'PAI-DEL-017', name: 'Autonomous test a...', leftPercent: 45, widthPercent: 23, barColor: 'bg-[#4A5D64]' },
  { id: 'PAI-DEL-018', name: 'Evidence verificati...', leftPercent: 52, widthPercent: 19, barColor: 'bg-[#4A5D64]' },
  { id: 'PAI-DEL-019', name: 'Sprint 13 predictiv...', leftPercent: 59, widthPercent: 16, barColor: 'bg-[#4A5D64]' },
  { id: 'PAI-DEL-020', name: 'Database replicati...', leftPercent: 66, widthPercent: 26, barColor: 'bg-[#4A5D64]' },
  { id: 'PAI-DEL-021', name: 'GraphQL subscrip...', leftPercent: 15, widthPercent: 23, barColor: 'bg-[#4A5D64]' },
  { id: 'PAI-DEL-022', name: 'Multi-tenant desig...', leftPercent: 22, widthPercent: 20, barColor: 'bg-[#4A5D64]' },
  { id: 'PAI-DEL-023', name: 'Executive milesto...', leftPercent: 30, widthPercent: 16, barColor: 'bg-[#4A5D64]' },
];

export function TimelineTab() {
  const dateColumns = ['Jul 28', 'Jul 30', 'Aug 01', 'Aug 03', 'Aug 05', 'Aug 07'];

  return (
    <div className="p-6 space-y-6 select-none animate-fadeIn">
      {/* Header */}
      <div>
        <div className="font-mono text-[10.5px] uppercase tracking-widest text-ink-4 font-semibold mb-1">
          DELIVERY / TIMELINE
        </div>
        <h1 className="font-serif text-2xl font-bold text-ink dark:text-off-white tracking-tight">
          Gantt Schedule &amp; Execution Slack
        </h1>
        <p className="font-serif text-xs text-ink-4 mt-1">
          Every task plotted against its start-to-due window, with blocked critical paths highlighted.
        </p>
      </div>

      {/* Gantt Chart Container */}
      <div className="bg-white dark:bg-[#1A1F22] rounded-2xl border border-stone/30 dark:border-stone/20 shadow-2xs overflow-hidden">
        {/* Dates Header Row */}
        <div className="grid grid-cols-12 border-b border-stone/20 dark:border-stone/10 bg-[#FAF9F5] dark:bg-[#202528] py-3 px-5 font-mono text-[10.5px] uppercase tracking-wider text-ink-4">
          <div className="col-span-3 font-semibold">TASK</div>
          <div className="col-span-9 grid grid-cols-6 text-center">
            {dateColumns.map((col) => (
              <div key={col}>{col}</div>
            ))}
          </div>
        </div>

        {/* Task Rows */}
        <div className="divide-y divide-stone/10 dark:divide-stone/10 p-2">
          {GANTT_ITEMS.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-12 items-center py-2.5 px-3 hover:bg-stone/5 dark:hover:bg-white/5 transition-colors rounded-lg"
            >
              {/* Task Label */}
              <div className="col-span-3 pr-2 truncate font-mono text-xs flex items-center gap-2">
                <span className="text-ink-4">{item.id}</span>
                <span className="font-serif text-ink dark:text-off-white truncate">{item.name}</span>
              </div>

              {/* Gantt Bar Track */}
              <div className="col-span-9 relative h-7 bg-[#F4F3ED] dark:bg-[#22272A] rounded-lg overflow-hidden">
                {/* Vertical grid lines */}
                <div className="absolute inset-0 grid grid-cols-6 pointer-events-none divide-x divide-stone/20 dark:divide-stone/10">
                  <div />
                  <div />
                  <div />
                  <div />
                  <div />
                  <div />
                </div>

                {/* The Pill Bar */}
                <div
                  className={`absolute top-1 bottom-1 rounded-md px-2.5 flex items-center text-[10px] font-mono font-bold text-white shadow-xs truncate ${item.barColor}`}
                  style={{
                    left: `${item.leftPercent}%`,
                    width: `${item.widthPercent}%`,
                  }}
                >
                  <span className="truncate">{item.id}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
