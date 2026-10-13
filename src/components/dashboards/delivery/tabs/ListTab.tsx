'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Search,
  Flame,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FolderOpen,
  ShieldCheck,
  Loader2,
  Tag,
  ArrowUpDown,
  Filter,
} from 'lucide-react';
import { TaskCard } from '../types';
import { TaskSlideOver } from '../TaskSlideOver';
import {
  fetchDeliveryTasks,
  createDeliveryTask,
  updateDeliveryTask,
  deleteDeliveryTask,
} from '@/lib/deliveryApi';
import { toast } from '@/lib/toast';

interface ListTabProps {
  selectedProjectId?: string;
  selectedProjectName?: string;
  selectedProjectKey?: string;
  selectedSprintId?: string;
  selectedSprintName?: string;
  onOpenSprintModal?: () => void;
}

export function ListTab({
  selectedProjectId = 'kaizen',
  selectedProjectName = 'Kaizen.os',
  selectedProjectKey = 'KZN',
  selectedSprintId = 'sprint-12',
  selectedSprintName = 'Sprint 12',
  onOpenSprintModal,
}: ListTabProps) {
  const [tasks, setTasks] = useState<TaskCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'open' | 'review' | 'completed'>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [ticketSeq, setTicketSeq] = useState(30);

  // Slide-over drawer state
  const [selectedTask, setSelectedTask] = useState<TaskCard | null>(null);
  const [isSlideOverOpen, setIsSlideOverOpen] = useState(false);

  // Fetch tasks dynamically for the selected project and sprint
  const loadSprintTasks = async () => {
    setIsLoading(true);
    try {
      const data = await fetchDeliveryTasks({
        projectId: selectedProjectId,
        sprintId: selectedSprintId,
      });
      if (Array.isArray(data)) {
        setTasks(data);
      }
    } catch (err) {
      console.error('Failed to load tasks for sprint list:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSprintTasks();

    const handleRefresh = () => {
      loadSprintTasks();
    };

    window.addEventListener('delivery:activity_updated', handleRefresh);
    window.addEventListener('delivery:refresh_tasks', handleRefresh);

    return () => {
      window.removeEventListener('delivery:activity_updated', handleRefresh);
      window.removeEventListener('delivery:refresh_tasks', handleRefresh);
    };
  }, [selectedProjectId, selectedSprintId]);

  // Counts for filter pills
  const openCount = useMemo(
    () => tasks.filter((t) => t.status === 'todo' || t.status === 'in_progress').length,
    [tasks]
  );
  const reviewCount = useMemo(
    () => tasks.filter((t) => t.status === 'in_review').length,
    [tasks]
  );
  const completedCount = useMemo(
    () => tasks.filter((t) => t.status === 'done').length,
    [tasks]
  );

  // Filter tasks based on category tab, priority, and search
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      // 1. Category Filter
      if (filter === 'open' && t.status !== 'todo' && t.status !== 'in_progress') {
        return false;
      }
      if (filter === 'review' && t.status !== 'in_review') {
        return false;
      }
      if (filter === 'completed' && t.status !== 'done') {
        return false;
      }

      // 2. Priority Filter
      if (priorityFilter !== 'all') {
        const p = (t.priority || '').toLowerCase();
        const sel = priorityFilter.toLowerCase();
        if (sel === 'med' || sel === 'medium') {
          if (p !== 'med' && p !== 'medium') return false;
        } else if (!p.includes(sel)) {
          return false;
        }
      }

      // 3. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = t.title?.toLowerCase().includes(q);
        const matchTicket = t.ticketId?.toLowerCase().includes(q);
        const matchAssignee = t.assigneeName?.toLowerCase().includes(q);
        const matchTags = t.tags?.some((tag) => tag.toLowerCase().includes(q));
        if (!matchTitle && !matchTicket && !matchAssignee && !matchTags) {
          return false;
        }
      }

      return true;
    });
  }, [tasks, filter, priorityFilter, searchQuery]);

  // Add Task Handler for current project & sprint
  const handleAddTask = async () => {
    const nextSeq = ticketSeq + 1;
    setTicketSeq(nextSeq);
    const formattedNum = nextSeq < 100 ? (nextSeq < 10 ? `00${nextSeq}` : `0${nextSeq}`) : `${nextSeq}`;
    const projPrefix =
      selectedProjectId === 'kaizen'
        ? 'PAI-DEL'
        : `PAI-${(selectedProjectId || 'DEL').substring(0, 3).toUpperCase()}`;
    const newId = `${projPrefix}-${formattedNum}`;

    const newTask: TaskCard = {
      id: newId,
      ticketId: newId,
      project: selectedProjectName || 'Kaizen.os',
      projectId: selectedProjectId || 'kaizen',
      sprintId: selectedSprintId || 'sprint-12',
      portfolioId: 'enterprise-os',
      title: '',
      tags: ['Execution', 'Sprint'],
      priority: 'Medium',
      status: 'in_review',
      dueDate: '05/08/2026',
      assigneeInitials: 'VW',
      assigneeName: 'Valerie Wilcox',
      objective: 'Define work contract, execution criteria, and attached evidence.',
      acceptanceCriteria: [
        { id: '1', text: 'Implementation criteria met per project design system' },
        { id: '2', text: 'Verification evidence attached and reviewed by delivery lead' },
      ],
      predecessors: [],
      artifacts: [],
      subtasks: [
        { id: '1', title: 'Prepare execution outline', completed: false },
        { id: '2', title: 'Run Kairos verification check', completed: false },
      ],
      comments: [],
      isCheckpointApproved: false,
      checkpointAssignee: 'Valerie Wilcox',
      kairosBundleStatus: {
        title: 'Kairos prepared QA evidence bundle',
        subtitle: 'All safe internal steps completed · Confidence 86% · Waiting for human sign-off',
        confidence: 86,
      },
    };

    // Optimistic UI update
    setTasks((prev) => [newTask, ...prev]);
    setSelectedTask(newTask);
    setIsSlideOverOpen(true);

    try {
      await createDeliveryTask(newTask);
      window.dispatchEvent(new CustomEvent('delivery:activity_updated'));
    } catch (err: any) {
      console.error('Failed to create task:', err);
    }
  };

  const handleOpenTaskSlideOver = (t: TaskCard) => {
    setSelectedTask(t);
    setIsSlideOverOpen(true);
  };

  const handleSaveSlideOverTask = async (updated: TaskCard) => {
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    setSelectedTask(updated);

    try {
      try {
        await updateDeliveryTask(updated.id, updated);
      } catch {
        await createDeliveryTask(updated);
      }
      window.dispatchEvent(new CustomEvent('delivery:activity_updated'));
    } catch (err) {
      console.error('Failed to persist task save:', err);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    setIsSlideOverOpen(false);
    try {
      await deleteDeliveryTask(taskId);
      window.dispatchEvent(new CustomEvent('delivery:activity_updated'));
    } catch (err) {
      console.error('Failed to persist task deletion:', err);
    }
  };

  const handleApproveCheckpoint = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              isCheckpointApproved: true,
              humanReviewNote: 'Checkpoint Approved by Valerie Wilcox',
            }
          : t
      )
    );
    window.dispatchEvent(new CustomEvent('delivery:activity_updated'));
  };

  // Helper for status formatting
  const getStatusDisplay = (status: string) => {
    switch (status) {
      case 'todo':
        return { label: 'To Do', dot: 'bg-[#9BA4A7]', badge: 'bg-stone/20 text-ink-2 dark:text-slate-light' };
      case 'in_progress':
        return { label: 'In Progress', dot: 'bg-[#4A5D64]', badge: 'bg-[#4A5D64]/15 text-[#3E4F55] dark:text-[#A7D180]' };
      case 'in_review':
        return { label: 'In Review', dot: 'bg-[#C89B3F]', badge: 'bg-[#C89B3F]/15 text-[#C89B3F]' };
      case 'done':
        return { label: 'Done', dot: 'bg-[#4E752D]', badge: 'bg-[#4E752D]/15 text-[#4E752D]' };
      default:
        return { label: status, dot: 'bg-stone/40', badge: 'bg-stone/15 text-ink-3' };
    }
  };

  return (
    <div className="p-6 space-y-6 select-none animate-fadeIn relative min-h-[500px]">
      {/* ---------------- Preloader Overlay ---------------- */}
      {isLoading && (
        <div className="absolute inset-0 z-30 bg-[#F8F7F2]/85 dark:bg-[#15191C]/85 backdrop-blur-xs flex flex-col items-center justify-center animate-fadeIn rounded-2xl">
          <div className="flex flex-col items-center gap-3.5 p-6 rounded-2xl bg-white/95 dark:bg-[#1E2427]/95 border border-stone/20 dark:border-stone/10 shadow-lg max-w-sm w-full mx-4 text-center">
            <div className="relative flex items-center justify-center w-12 h-12 rounded-2xl bg-[#EAE8E1]/60 dark:bg-white/5">
              <Loader2 className="w-6 h-6 text-[#3E4F55] dark:text-[#A7D180] animate-spin" />
              <span className="absolute w-2 h-2 rounded-full bg-[#3E4F55] dark:bg-[#A7D180]" />
            </div>
            <div className="space-y-1">
              <div className="font-serif text-sm font-bold text-ink dark:text-off-white">
                Loading {selectedProjectName} — {selectedSprintName} Register
              </div>
              <p className="font-mono text-[11px] text-ink-4">
                Fetching accountable task units, assignees &amp; evidence checkpoints...
              </p>
            </div>
            <div className="w-full h-1 bg-stone/20 dark:bg-stone/10 rounded-full overflow-hidden">
              <div className="h-full bg-[#3E4F55] dark:bg-[#A7D180] rounded-full animate-pulse w-3/4" />
            </div>
          </div>
        </div>
      )}

      {/* ---------------- 1. Top Header ---------------- */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="font-mono text-[10.5px] uppercase tracking-widest text-ink-4 font-semibold mb-1">
            {selectedProjectKey} · {selectedProjectName.toUpperCase()} · {selectedSprintName.toUpperCase()} TASK REGISTER
          </div>
          <h1 className="font-serif text-2xl font-bold text-ink dark:text-off-white tracking-tight">
            Sprint Task Register — {selectedSprintName}
          </h1>
          <p className="font-serif text-xs text-ink-4 mt-1 max-w-3xl leading-relaxed">
            The accountable unit of delivery work in {selectedProjectName}: objective, owner, status, acceptance criteria, and human checkpoint sign-off.
          </p>
        </div>

        {/* Far Right Action Buttons */}
        <div className="flex items-center gap-2.5 shrink-0">
          {onOpenSprintModal && (
            <button
              type="button"
              onClick={onOpenSprintModal}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone/30 dark:border-stone/20 bg-white dark:bg-[#1A1F22] hover:bg-[#FAF9F5] text-ink dark:text-off-white font-serif text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
              title="Open sprint lifecycle transition modal"
            >
              <Flame className="w-3.5 h-3.5 text-[#D97736]" />
              <span>{selectedSprintName}</span>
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

      {/* ---------------- 2. Filters & Search Bar ---------------- */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Status Category Tabs */}
        <div className="flex items-center gap-1.5">
          {(
            [
              { id: 'all', label: `All tasks (${tasks.length})` },
              { id: 'open', label: `Open (${openCount})` },
              { id: 'review', label: `In review (${reviewCount})` },
              { id: 'completed', label: `Completed (${completedCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl font-mono text-xs transition-all cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#3E4F55] text-white font-bold shadow-xs'
                  : 'bg-white dark:bg-[#1E2427] border border-stone/30 dark:border-stone/20 text-ink-4 hover:text-ink dark:hover:text-off-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Right Search & Priority Controls */}
        <div className="flex items-center gap-2">
          {/* Priority Pill Select */}
          <div className="flex items-center gap-1 bg-white dark:bg-[#1E2427] px-2 py-1 rounded-xl border border-stone/30 dark:border-stone/20 text-xs font-mono">
            <span className="text-ink-4 uppercase text-[10px] font-semibold">Priority:</span>
            {['all', 'high', 'medium', 'low'].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriorityFilter(p)}
                className={`px-2 py-0.5 rounded-md text-[11px] capitalize cursor-pointer transition-colors ${
                  priorityFilter === p
                    ? 'bg-[#3E4F55] text-white font-bold'
                    : 'text-ink-4 hover:text-ink dark:hover:text-off-white'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-ink-4" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks, tickets..."
              className="pl-8 pr-3 py-1.5 rounded-xl border border-stone/30 dark:border-stone/20 bg-white dark:bg-[#1E2427] text-xs font-serif text-ink dark:text-off-white focus:outline-none focus:border-stone/60 w-52 placeholder:text-ink-4"
            />
          </div>
        </div>
      </div>

      {/* ---------------- 3. Tasks Table ---------------- */}
      <div className="bg-white dark:bg-[#1A1F22] rounded-2xl border border-stone/30 dark:border-stone/20 shadow-2xs overflow-hidden">
        {filteredTasks.length === 0 && !isLoading ? (
          /* Empty State */
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-stone/10 dark:bg-white/5 mx-auto flex items-center justify-center text-ink-4">
              <FolderOpen className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-serif text-base font-bold text-ink dark:text-off-white">
                No tasks found for {selectedSprintName}
              </h3>
              <p className="font-serif text-xs text-ink-4 max-w-sm mx-auto">
                There are currently no tasks registered under {selectedProjectName} matching your filter criteria.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddTask}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3E4F55] hover:bg-[#2F3B40] text-white font-serif text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add first task to {selectedSprintName}</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone/20 dark:border-stone/10 bg-[#FAF9F5] dark:bg-[#202528] font-mono text-[10px] uppercase tracking-wider text-ink-4">
                  <th className="py-3 px-5 font-semibold">Task / Objective</th>
                  <th className="py-3 px-5 font-semibold">Status &amp; Verification</th>
                  <th className="py-3 px-5 font-semibold">Assignee &amp; Due Date</th>
                  <th className="py-3 px-5 font-semibold">Priority</th>
                  <th className="py-3 px-5 font-semibold">Checkpoint</th>
                  <th className="py-3 px-5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone/15 dark:divide-stone/10 font-serif text-xs">
                {filteredTasks.map((t) => {
                  const statusInfo = getStatusDisplay(t.status);
                  const isHighPriority =
                    t.priority?.toUpperCase() === 'HIGH' || t.priority?.toUpperCase() === 'P0';
                  const isMediumPriority =
                    t.priority?.toUpperCase() === 'MEDIUM' ||
                    t.priority?.toUpperCase() === 'MED';

                  return (
                    <tr
                      key={t.id}
                      onClick={() => handleOpenTaskSlideOver(t)}
                      className="hover:bg-stone/5 dark:hover:bg-white/5 transition-colors group cursor-pointer"
                    >
                      {/* Task / Objective Column */}
                      <td className="py-3.5 px-5 max-w-md">
                        <div className="font-semibold text-ink dark:text-off-white group-hover:text-olive transition-colors leading-snug">
                          {t.title || 'Untitled task'}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span className="font-mono text-[10px] font-bold text-[#3E4F55] dark:text-[#A7D180]">
                            {t.ticketId}
                          </span>
                          <span className="text-ink-4 text-[10px]">·</span>
                          <span className="font-mono text-[10.5px] text-ink-4 truncate">
                            {t.project || selectedProjectName}
                          </span>
                          {t.tags && t.tags.length > 0 && (
                            <div className="flex items-center gap-1">
                              {t.tags.slice(0, 2).map((tag) => (
                                <span
                                  key={tag}
                                  className="px-1.5 py-0.5 rounded-md bg-stone/15 dark:bg-white/10 font-mono text-[9px] text-ink-3 dark:text-slate-light"
                                >
                                  {tag}
                                </span>
                              ))}
                              {t.tags.length > 2 && (
                                <span className="text-[9px] font-mono text-ink-4">
                                  +{t.tags.length - 2}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Status Column */}
                      <td className="py-3.5 px-5">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-medium bg-stone/10 dark:bg-white/5">
                          <span className={`w-2 h-2 rounded-full ${statusInfo.dot}`} />
                          <span className="text-ink dark:text-off-white font-semibold">
                            {statusInfo.label}
                          </span>
                        </div>
                        <div className="font-mono text-[10px] text-ink-4 mt-1 line-clamp-1 max-w-[220px]">
                          {t.kairosBundleStatus?.title ||
                            t.humanReviewNote ||
                            (t.status === 'done' ? 'Completed with evidence' : 'Drafted in sprint register')}
                        </div>
                      </td>

                      {/* Assignee / Due Column */}
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-[#EAE8E1] dark:bg-[#202528] text-ink dark:text-off-white font-mono text-[9.5px] font-bold flex items-center justify-center shrink-0">
                            {t.assigneeInitials || 'TM'}
                          </span>
                          <span className="font-serif text-xs font-medium text-ink dark:text-off-white truncate">
                            {t.assigneeName || 'Unassigned'}
                          </span>
                        </div>
                        <div className="font-mono text-[10px] text-ink-4 mt-0.5 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-ink-4 shrink-0" />
                          <span>{t.dueDate || 'Flexible'}</span>
                          {t.dueAlert && (
                            <span className="text-[#D94F4F] font-bold ml-1">
                              ! {t.dueAlert}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Priority Column */}
                      <td className="py-3.5 px-5">
                        <span
                          className={`px-2 py-0.5 rounded-md font-mono text-[9.5px] font-bold uppercase inline-block ${
                            isHighPriority
                              ? 'bg-red-500/15 text-red-600 dark:text-red-400'
                              : isMediumPriority
                              ? 'bg-[#FAF7ED] dark:bg-[#2D2A20] text-[#8F8137] border border-[#EAE3CB] dark:border-[#403B2A]'
                              : 'bg-stone/20 text-ink-2 dark:text-slate-light'
                          }`}
                        >
                          {t.priority || 'Medium'}
                        </span>
                      </td>

                      {/* Checkpoint Column */}
                      <td className="py-3.5 px-5">
                        {t.isCheckpointApproved ? (
                          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#4E752D]/15 text-[#4E752D] font-mono text-[9.5px] font-bold">
                            <ShieldCheck className="w-3 h-3" />
                            <span>Signed Off</span>
                          </div>
                        ) : t.status === 'in_review' ? (
                          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#C89B3F]/15 text-[#C89B3F] font-mono text-[9.5px] font-bold">
                            <Clock className="w-3 h-3" />
                            <span>Pending Review</span>
                          </div>
                        ) : (
                          <span className="font-mono text-[10px] text-ink-4">
                            In Execution
                          </span>
                        )}
                      </td>

                      {/* Action Column */}
                      <td className="py-3.5 px-5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenTaskSlideOver(t);
                          }}
                          className="px-3 py-1 rounded-xl border border-stone/30 dark:border-stone/20 hover:bg-stone/10 font-serif text-xs text-ink dark:text-off-white transition-colors cursor-pointer"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ---------------- 4. Task Slide-Over Drawer ---------------- */}
      <TaskSlideOver
        isOpen={isSlideOverOpen}
        onClose={() => setIsSlideOverOpen(false)}
        task={selectedTask}
        onSave={handleSaveSlideOverTask}
        onDelete={handleDeleteTask}
        onApproveCheckpoint={handleApproveCheckpoint}
      />
    </div>
  );
}
