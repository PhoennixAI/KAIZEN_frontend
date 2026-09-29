'use client';

import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { toast } from '@/lib/toast';

interface ListTaskItem {
  id: string;
  ticketId: string;
  project: string;
  title: string;
  status: string;
  statusSub: string;
  owner: string;
  due: string;
  priority: 'HIGH' | 'MED' | 'LOW';
  category: 'open' | 'review' | 'completed';
}

const INITIAL_LIST_TASKS: ListTaskItem[] = [
  {
    id: '1',
    ticketId: 'PAI-DEL-012',
    project: 'Kaizen.os',
    title: 'Implement notification preferences panel',
    status: 'Todo',
    statusSub: 'Kairos drafted UI states',
    owner: 'Mayah Sinclair',
    due: 'Sep 22 · 24h',
    priority: 'MED',
    category: 'open',
  },
  {
    id: '2',
    ticketId: 'PAI-DEL-013',
    project: 'Kaizen.os',
    title: 'Pipeline stage gate automation rules',
    status: 'Todo',
    statusSub: 'Blocked by policy decision',
    owner: 'George Stavros',
    due: 'Aug 3',
    priority: 'HIGH',
    category: 'open',
  },
  {
    id: '3',
    ticketId: 'PAI-DEL-014',
    project: 'Onboarding',
    title: 'Onboarding checklist progress persistence',
    status: 'Todo',
    statusSub: 'Kairos is preparing test matrix',
    owner: 'Precious Okafor',
    due: 'Aug 6',
    priority: 'LOW',
    category: 'open',
  },
  {
    id: '4',
    ticketId: 'PAI-DEL-008',
    project: 'Kaizen.os',
    title: 'Auth screens QA — triple-tab login breakpoints',
    status: 'In Progress',
    statusSub: 'Human review required',
    owner: 'Precious Okafor',
    due: 'Jul 31 !',
    priority: 'HIGH',
    category: 'open',
  },
  {
    id: '5',
    ticketId: 'PAI-DEL-009',
    project: 'Kaizen.os',
    title: 'Design system token migration (olive → slate)',
    status: 'In Progress',
    statusSub: 'Kairos completed comparison',
    owner: 'Mayah Sinclair',
    due: 'Aug 1',
    priority: 'HIGH',
    category: 'open',
  },
  {
    id: '6',
    ticketId: 'PAI-DEL-010',
    project: 'Kaizen.os',
    title: 'API layer — NVIDIA NIM integration scaffold',
    status: 'In Progress',
    statusSub: 'Awaiting permission',
    owner: 'George Stavros',
    due: 'Sep 23 · 40h',
    priority: 'MED',
    category: 'open',
  },
  {
    id: '7',
    ticketId: 'PAI-DEL-006',
    project: 'Kaizen.os',
    title: 'ONB-002 stepper component — final QA',
    status: 'Review',
    statusSub: 'Ready for your review',
    owner: 'Valerie Wilcox',
    due: 'Jul 31',
    priority: 'HIGH',
    category: 'review',
  },
  {
    id: '8',
    ticketId: 'PAI-DEL-007',
    project: 'People policies',
    title: 'Employee handbook policy document (PAI-POL-001)',
    status: 'Review',
    statusSub: '2 comments unresolved',
    owner: 'Valerie Wilcox',
    due: 'Aug 1',
    priority: 'MED',
    category: 'review',
  },
  {
    id: '9',
    ticketId: 'PAI-DEL-003',
    project: 'Client delivery',
    title: 'Pre-acquisition portal flow',
    status: 'Done',
    statusSub: 'Completed with evidence',
    owner: 'Precious Okafor',
    due: 'Jul 28 ✓',
    priority: 'LOW',
    category: 'completed',
  },
  {
    id: '10',
    ticketId: 'PAI-DEL-004',
    project: 'Kaizen.os',
    title: 'Sidebar collapsed state implementation',
    status: 'Done',
    statusSub: 'Completed with evidence',
    owner: 'George Stavros',
    due: 'Jul 29 ✓',
    priority: 'LOW',
    category: 'completed',
  },
  {
    id: '11',
    ticketId: 'PAI-DEL-005',
    project: 'Onboarding',
    title: 'New joiner onboarding walkthrough screens',
    status: 'Done',
    statusSub: 'Completed with evidence',
    owner: 'Mayah Sinclair',
    due: 'Jul 30 ✓',
    priority: 'LOW',
    category: 'completed',
  },
  {
    id: '12',
    ticketId: 'PAI-DEL-015',
    project: 'Onboarding',
    title: 'Onboarding walkthrough review & local environment setup',
    status: 'In Progress',
    statusSub: 'Pairing with Mayah on tokens',
    owner: 'Lena Okafor',
    due: 'Aug 5',
    priority: 'MED',
    category: 'open',
  },
  {
    id: '13',
    ticketId: 'PAI-DEL-016',
    project: 'Kaizen.os',
    title: 'API documentation & schema sync',
    status: 'Todo',
    statusSub: 'Scheduled for Sprint 13',
    owner: 'Lena Okafor',
    due: 'Aug 14',
    priority: 'LOW',
    category: 'open',
  },
  {
    id: '14',
    ticketId: 'PAI-DEL-017',
    project: 'Kaizen.os',
    title: 'Autonomous test agent runtime health monitor',
    status: 'In Progress',
    statusSub: 'Continuous 5m loop active',
    owner: 'Kairos',
    due: 'Aug 4',
    priority: 'HIGH',
    category: 'open',
  },
];

interface ListTabProps {
  onOpenSprintModal?: () => void;
}

export function ListTab({ onOpenSprintModal }: ListTabProps) {
  const [filter, setFilter] = useState<'all' | 'open' | 'review' | 'completed'>('all');
  const [tasks, setTasks] = useState(INITIAL_LIST_TASKS);
  const [ticketSeq, setTicketSeq] = useState(18);

  const filteredTasks = tasks.filter((t) => {
    if (filter === 'all') return true;
    return t.category === filter;
  });

  const handleAddTask = () => {
    const nextSeq = ticketSeq + 1;
    setTicketSeq(nextSeq);
    const newId = `PAI-DEL-0${nextSeq}`;
    const newTask: ListTaskItem = {
      id: newId,
      ticketId: newId,
      project: 'Kaizen.os',
      title: 'New sprint register task',
      status: 'Todo',
      statusSub: 'Drafted in register',
      owner: 'Valerie Wilcox',
      due: 'Upcoming',
      priority: 'MED',
      category: 'open',
    };
    setTasks((prev) => [newTask, ...prev]);
    toast.success('Task Added', `${newId} added to task register.`);
  };

  return (
    <div className="p-6 space-y-6 select-none animate-fadeIn">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="font-mono text-[10.5px] uppercase tracking-widest text-ink-4 font-semibold mb-1">
            DELIVERY / TASKS
          </div>
          <h1 className="font-serif text-2xl font-bold text-ink dark:text-off-white tracking-tight">
            Task Register
          </h1>
          <p className="font-serif text-xs text-ink-4 mt-1">
            The accountable unit of Delivery work: objective, owner, status, acceptance criteria, and human checkpoint.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {onOpenSprintModal && (
            <button
              type="button"
              onClick={onOpenSprintModal}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone/30 dark:border-stone/20 bg-white dark:bg-[#1A1F22] hover:bg-[#FAF9F5] text-ink dark:text-off-white font-serif text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
            >
              <span>🔥 Sprint 12</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleAddTask}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3E4F55] hover:bg-[#2F3B40] text-white font-serif text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add task</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5">
        {(
          [
            { id: 'all', label: 'All tasks' },
            { id: 'open', label: 'Open' },
            { id: 'review', label: 'In review' },
            { id: 'completed', label: 'Completed' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-xl font-mono text-xs transition-all cursor-pointer ${
              filter === tab.id
                ? 'bg-[#3E4F55] text-white font-bold shadow-xs'
                : 'bg-white dark:bg-[#1E2427] border border-stone/30 dark:border-stone/20 text-ink-4 hover:text-ink dark:hover:text-off-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Task Register Table */}
      <div className="bg-white dark:bg-[#1A1F22] rounded-2xl border border-stone/30 dark:border-stone/20 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone/20 dark:border-stone/10 bg-[#FAF9F5] dark:bg-[#202528] font-mono text-[10px] uppercase tracking-wider text-ink-4">
                <th className="py-3 px-5 font-semibold">Task</th>
                <th className="py-3 px-5 font-semibold">Status</th>
                <th className="py-3 px-5 font-semibold">Owner / Due</th>
                <th className="py-3 px-5 font-semibold">Priority</th>
                <th className="py-3 px-5 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone/15 dark:divide-stone/10 font-serif text-xs">
              {filteredTasks.map((t) => (
                <tr key={t.id} className="hover:bg-stone/5 dark:hover:bg-white/5 transition-colors group">
                  {/* Task Column */}
                  <td className="py-3.5 px-5">
                    <div className="font-semibold text-ink dark:text-off-white group-hover:text-olive transition-colors">
                      {t.title}
                    </div>
                    <div className="font-mono text-[10.5px] text-ink-4 mt-0.5">
                      {t.ticketId} · {t.project}
                    </div>
                  </td>

                  {/* Status Column */}
                  <td className="py-3.5 px-5">
                    <div className="font-semibold text-ink dark:text-off-white">
                      {t.status}
                    </div>
                    <div className="font-mono text-[10.5px] text-ink-4 mt-0.5">
                      {t.statusSub}
                    </div>
                  </td>

                  {/* Owner / Due Column */}
                  <td className="py-3.5 px-5">
                    <div className="font-semibold text-ink dark:text-off-white">
                      {t.owner}
                    </div>
                    <div className="font-mono text-[10.5px] text-ink-4 mt-0.5">
                      {t.due}
                    </div>
                  </td>

                  {/* Priority Column */}
                  <td className="py-3.5 px-5">
                    <span
                      className={`px-2 py-0.5 rounded-md font-mono text-[9.5px] font-bold uppercase ${
                        t.priority === 'HIGH'
                          ? 'bg-red-500/15 text-red-600 dark:text-red-400'
                          : t.priority === 'MED'
                          ? 'bg-[#FAF7ED] dark:bg-[#2D2A20] text-[#8F8137] border border-[#EAE3CB] dark:border-[#403B2A]'
                          : 'bg-stone/20 text-ink-2 dark:text-slate-light'
                      }`}
                    >
                      {t.priority}
                    </span>
                  </td>

                  {/* Action Column */}
                  <td className="py-3.5 px-5 text-right">
                    <button
                      type="button"
                      onClick={() => toast.info('Inspect Task', `Opening ${t.ticketId} audit evidence.`)}
                      className="px-3 py-1 rounded-xl border border-stone/30 dark:border-stone/20 hover:bg-stone/10 font-serif text-xs text-ink dark:text-off-white transition-colors cursor-pointer"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
