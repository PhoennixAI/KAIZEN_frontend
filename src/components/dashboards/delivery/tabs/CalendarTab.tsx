'use client';

import React from 'react';
import { Plus } from 'lucide-react';
import { toast } from '@/lib/toast';

export function CalendarTab() {
  const daysOfWeek = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

  const calendarDays = [
    {
      date: '1',
      isCurrentMonth: true,
      tasks: [
        'PAI-DEL-009 · Design system to...',
        'PAI-DEL-007 · Employee handboo...',
        'PAI-DEL-016 · API documentatio...',
        'PAI-DEL-018 · Evidence verific...',
        'PAI-DEL-019 · Sprint 13 predic...',
        'PAI-DEL-021 · GraphQL subscrip...',
        'PAI-DEL-023 · Executive milest...',
        'PAI-DEL-024 · Autonomous stage...',
        'PAI-ARC-002 · Meridian stakeho...',
      ],
    },
    {
      date: '2',
      isCurrentMonth: true,
      tasks: ['PAI-DEL-025 · Enterprise audit...'],
    },
    {
      date: '3',
      isCurrentMonth: true,
      tasks: ['PAI-DEL-013 · Pipeline stage g...'],
    },
    {
      date: '4',
      isCurrentMonth: true,
      tasks: ['PAI-DEL-017 · Autonomous test ...'],
    },
    {
      date: '5',
      isCurrentMonth: true,
      tasks: ['PAI-DEL-015 · Onboarding walkt...'],
    },
    {
      date: '6',
      isCurrentMonth: true,
      tasks: ['PAI-DEL-014 · Onboarding check...'],
    },
    {
      date: '7',
      isCurrentMonth: true,
      tasks: [],
    },
    {
      date: '8',
      isHighlight: true,
      isCurrentMonth: true,
      tasks: ['PAI-DEL-020 · Database replica...'],
    },
    {
      date: '9',
      isCurrentMonth: true,
      tasks: ['PAI-DEL-022 · Multi-tenant des...'],
    },
    {
      date: '10',
      isCurrentMonth: true,
      tasks: ['PAI-ARC-002 · Meridian stakeho...'],
    },
    {
      date: '11',
      isCurrentMonth: true,
      tasks: ['PAI-DEL-023 · Executive milest...'],
    },
    {
      date: '12',
      isCurrentMonth: true,
      tasks: ['PAI-DEL-018 · Evidence verific...'],
    },
    {
      date: '13',
      isCurrentMonth: true,
      tasks: ['PAI-DEL-024 · Autonomous stage...'],
    },
    {
      date: '14',
      isCurrentMonth: true,
      tasks: ['PAI-DEL-016 · API documentatio...'],
    },
    {
      date: '15',
      isCurrentMonth: true,
      tasks: ['PAI-DEL-021 · GraphQL subscrip...'],
      badge: 'Sprint 12 ends',
    },
    { date: '', isCurrentMonth: false, tasks: [] },
    { date: '', isCurrentMonth: false, tasks: [] },
    { date: '', isCurrentMonth: false, tasks: [] },
    { date: '', isCurrentMonth: false, tasks: [] },
    { date: '', isCurrentMonth: false, tasks: [] },
    { date: '', isCurrentMonth: false, tasks: [] },
  ];

  return (
    <div className="p-6 space-y-6 select-none animate-fadeIn">
      {/* Top Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="font-mono text-[10.5px] uppercase tracking-widest text-ink-4 font-semibold mb-1">
            DELIVERY / CALENDAR
          </div>
          <h1 className="font-serif text-2xl font-bold text-ink dark:text-off-white tracking-tight">
            August 2026 Commitments
          </h1>
        </div>

        <button
          type="button"
          onClick={() => toast.info('Add Task', 'Opening quick task creation.')}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3E4F55] hover:bg-[#2F3B40] text-white font-serif text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add task</span>
        </button>
      </div>

      {/* Calendar Grid Container */}
      <div className="border border-stone/30 dark:border-stone/20 rounded-2xl overflow-hidden bg-white dark:bg-[#1A1F22] shadow-2xs">
        {/* Days Header */}
        <div className="grid grid-cols-7 border-b border-stone/20 dark:border-stone/10 bg-[#FAF9F5] dark:bg-[#202528]">
          {daysOfWeek.map((day) => (
            <div
              key={day}
              className="py-2.5 px-3 font-mono text-[10px] font-bold tracking-wider text-ink-4 border-r last:border-r-0 border-stone/20 dark:border-stone/10"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 divide-x divide-y divide-stone/20 dark:divide-stone/10">
          {calendarDays.map((cell, idx) => (
            <div
              key={idx}
              className={`min-h-[140px] p-2 flex flex-col justify-between transition-colors ${
                !cell.isCurrentMonth
                  ? 'bg-stone/10 dark:bg-stone/5'
                  : 'bg-white dark:bg-[#1A1F22] hover:bg-[#FAF9F5]/50'
              }`}
            >
              {cell.date && (
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`font-serif text-xs ${
                      cell.isHighlight
                        ? 'font-bold text-[#8F8137]'
                        : 'font-semibold text-ink dark:text-off-white'
                    }`}
                  >
                    {cell.date}
                  </span>
                </div>
              )}

              {/* Tasks in Day */}
              <div className="space-y-1 overflow-y-auto max-h-[160px]">
                {cell.tasks.map((task) => (
                  <div
                    key={task}
                    onClick={() => toast.info('Task Details', task)}
                    className="p-1.5 rounded-md bg-[#FAF9F5] dark:bg-[#202528] border border-stone/20 dark:border-stone/10 font-mono text-[10px] text-ink-3 dark:text-off-white hover:border-stone/40 truncate cursor-pointer transition-colors"
                  >
                    {task}
                  </div>
                ))}

                {cell.badge && (
                  <div className="p-1.5 rounded-md bg-[#E5EFDB] dark:bg-[#2A3B22] border border-[#D1E3C0] dark:border-[#384F2E] font-mono text-[10px] font-bold text-[#4E752D] dark:text-[#A7D180]">
                    {cell.badge}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
