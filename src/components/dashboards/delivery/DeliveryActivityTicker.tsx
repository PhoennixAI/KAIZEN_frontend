'use client';

import React from 'react';

export function DeliveryActivityTicker() {
  const activities = [
    { id: 1, text: 'Precious moved PAI-DEL-008 to In Progress', time: '2m ago', dot: 'bg-[#4E752D]' },
    { id: 2, text: 'Mayah updated design tokens', time: '12m ago', dot: 'bg-[#556970]' },
    { id: 3, text: 'George commented on PAI-DEL-010', time: '28m ago', dot: 'bg-[#4E752D]' },
    { id: 4, text: 'Kairos scored Sprint 13 trade-offs', time: '45m ago', dot: 'bg-[#F5B745]' },
  ];

  return (
    <footer className="h-9 bg-white dark:bg-[#1A1F22] border-t border-stone/30 dark:border-stone/20 px-6 flex items-center justify-between shrink-0 select-none overflow-x-auto font-mono text-[11px] text-ink-4 scrollbar-none z-10">
      <div className="flex items-center gap-6 min-w-max">
        {activities.map((item) => (
          <div key={item.id} className="flex items-center gap-1.5 shrink-0">
            <span className={`w-1.5 h-1.5 rounded-full ${item.dot} shrink-0`} />
            <span className="text-ink-2 dark:text-slate-light font-medium">
              {item.text}
            </span>
            <span className="text-ink-4">· {item.time}</span>
          </div>
        ))}
      </div>
    </footer>
  );
}
