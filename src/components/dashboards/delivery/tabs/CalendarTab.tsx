'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar as CalendarIcon,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ExternalLink,
  Users,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { toast } from '@/lib/toast';
import {
  fetchDeliveryTasks,
  fetchDeliveryBootstrap,
  createDeliveryTask,
  updateDeliveryTask,
  deleteDeliveryTask,
} from '@/lib/deliveryApi';
import { TaskCard, DeliveryPortfolio, DeliveryLabel, DeliveryTeamMember } from '../types';
import { TaskSlideOver } from '../TaskSlideOver';

interface CalendarTabProps {
  selectedProjectId?: string;
  selectedProjectName?: string;
  selectedProjectKey?: string;
  selectedSprintId?: string;
}

/**
 * Extracts year, month (0-indexed), and day from diverse due date string formats.
 * Supports:
 * - "2026-09-18" (ISO)
 * - "Sep 18", "Sep 18 · 24h", "Aug 01", "Jul 31 !"
 */
function parseTaskDueDate(dueDate?: string, fallbackYear: number = 2026): { year: number; month: number; day: number } | null {
  if (!dueDate) return null;
  const clean = dueDate.trim();

  // 1. Try ISO: YYYY-MM-DD
  const isoMatch = clean.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    return {
      year: parseInt(isoMatch[1], 10),
      month: parseInt(isoMatch[2], 10) - 1,
      day: parseInt(isoMatch[3], 10),
    };
  }

  // 2. Try Month Day (e.g. "Sep 22", "Aug 01")
  const monthMap: Record<string, number> = {
    jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
    jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
  };
  const textMatch = clean.match(/([a-zA-Z]{3,})\s+(\d{1,2})/i);
  if (textMatch) {
    const mStr = textMatch[1].toLowerCase().slice(0, 3);
    const day = parseInt(textMatch[2], 10);
    if (mStr in monthMap && !isNaN(day)) {
      return {
        year: fallbackYear,
        month: monthMap[mStr],
        day,
      };
    }
  }

  return null;
}

export function CalendarTab({
  selectedProjectId = 'kaizen',
  selectedProjectName = 'Kaizen.os',
  selectedProjectKey = 'KZN',
  selectedSprintId = 'sprint-12',
}: CalendarTabProps) {
  // Calendar View: Default to September 2026 (where active sprint tasks live)
  const [currentDate, setCurrentDate] = useState<Date>(() => new Date(2026, 8, 1));
  const [tasks, setTasks] = useState<TaskCard[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'todo' | 'in_progress' | 'in_review' | 'done' | 'blocked'>('all');

  // Slide-over state for creating or inspecting tasks
  const [selectedTask, setSelectedTask] = useState<TaskCard | null>(null);
  const [isSlideOverOpen, setIsSlideOverOpen] = useState(false);

  // Bootstrap reference data for SlideOver dropdowns
  const [portfolios, setPortfolios] = useState<DeliveryPortfolio[]>([]);
  const [labels, setLabels] = useState<DeliveryLabel[]>([]);
  const [teamMembers, setTeamMembers] = useState<DeliveryTeamMember[]>([]);

  const daysOfWeek = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

  // Load project tasks and slideover bootstrap data
  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      setIsLoading(true);
      try {
        const [fetchedTasks, bootstrap] = await Promise.all([
          fetchDeliveryTasks({ projectId: selectedProjectId }),
          fetchDeliveryBootstrap().catch(() => null),
        ]);

        if (!isMounted) return;
        setTasks(fetchedTasks || []);

        if (bootstrap) {
          if (bootstrap.portfolios) setPortfolios(bootstrap.portfolios);
          if (bootstrap.labels) setLabels(bootstrap.labels);
          if (bootstrap.teamMembers) setTeamMembers(bootstrap.teamMembers);
        }
      } catch (err) {
        console.error('Failed to load calendar tasks:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadData();
    return () => {
      isMounted = false;
    };
  }, [selectedProjectId]);

  // Year & Month details
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const currentMonthName = monthNames[currentMonth];

  // Navigation handlers
  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const handleToday = () => {
    // Jump to current active date (Sep 2026 in delivery timeline)
    setCurrentDate(new Date(2026, 8, 1));
  };

  // Build grid calendar cells (Monday to Sunday)
  const calendarCells = useMemo(() => {
    const firstDay = new Date(currentYear, currentMonth, 1);
    // getDay(): 0 is Sunday, 1 is Monday ... 6 is Saturday
    // We want Monday = 0, Sunday = 6
    const startDayOfWeek = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

    const cells: Array<{
      dateNumber: number;
      dateObj: Date;
      isCurrentMonth: boolean;
      isToday: boolean;
      dateStr: string;
      tasks: TaskCard[];
    }> = [];

    // 1. Previous month padding
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const dayNum = daysInPrevMonth - i;
      const d = new Date(currentYear, currentMonth - 1, dayNum);
      cells.push({
        dateNumber: dayNum,
        dateObj: d,
        isCurrentMonth: false,
        isToday: false,
        dateStr: d.toISOString().split('T')[0],
        tasks: [],
      });
    }

    // 2. Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(currentYear, currentMonth, day);
      const isToday =
        currentYear === 2026 && currentMonth === 8 && day === 15; // Realistic active today pointer

      cells.push({
        dateNumber: day,
        dateObj: d,
        isCurrentMonth: true,
        isToday,
        dateStr: d.toISOString().split('T')[0],
        tasks: [],
      });
    }

    // 3. Next month padding (complete grid to 35 or 42 cells)
    const totalSlots = cells.length > 35 ? 42 : 35;
    const remainingSlots = totalSlots - cells.length;
    for (let day = 1; day <= remainingSlots; day++) {
      const d = new Date(currentYear, currentMonth + 1, day);
      cells.push({
        dateNumber: day,
        dateObj: d,
        isCurrentMonth: false,
        isToday: false,
        dateStr: d.toISOString().split('T')[0],
        tasks: [],
      });
    }

    // 4. Map tasks to calendar cells
    return cells.map((cell) => {
      const cellYear = cell.dateObj.getFullYear();
      const cellMonth = cell.dateObj.getMonth();
      const cellDay = cell.dateObj.getDate();

      const cellTasks = tasks.filter((t) => {
        // Status filter
        if (filterStatus !== 'all') {
          if (filterStatus === 'blocked') {
            const isBlocked =
              t.status === 'blocked' ||
              (t.tags && t.tags.some((tag) => tag.toLowerCase().includes('block'))) ||
              !!t.dueAlert;
            if (!isBlocked) return false;
          } else if (t.status !== filterStatus) {
            return false;
          }
        }

        // Search query filter
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = t.title.toLowerCase().includes(q);
          const matchTicket = t.ticketId.toLowerCase().includes(q);
          const matchAssignee = t.assigneeName?.toLowerCase().includes(q);
          if (!matchTitle && !matchTicket && !matchAssignee) return false;
        }

        // Date matching
        const parsed = parseTaskDueDate(t.dueDate, currentYear);
        if (!parsed) return false;

        return (
          parsed.year === cellYear &&
          parsed.month === cellMonth &&
          parsed.day === cellDay
        );
      });

      return {
        ...cell,
        tasks: cellTasks,
      };
    });
  }, [currentYear, currentMonth, tasks, filterStatus, searchQuery]);

  // Tasks in current month summary stats
  const monthTasksSummary = useMemo(() => {
    const monthTasks = tasks.filter((t) => {
      const parsed = parseTaskDueDate(t.dueDate, currentYear);
      return parsed && parsed.year === currentYear && parsed.month === currentMonth;
    });

    const total = monthTasks.length;
    const done = monthTasks.filter((t) => t.status === 'done').length;
    const inProgress = monthTasks.filter((t) => t.status === 'in_progress').length;
    const inReview = monthTasks.filter((t) => t.status === 'in_review').length;
    const blocked = monthTasks.filter(
      (t) =>
        t.status === 'blocked' ||
        (t.tags && t.tags.some((tag) => tag.toLowerCase().includes('block'))) ||
        !!t.dueAlert
    ).length;

    return { total, done, inProgress, inReview, blocked };
  }, [tasks, currentYear, currentMonth]);

  // Handlers for Add Task & Slide-over
  const handleOpenAddTask = (targetDateObj?: Date) => {
    const formattedDate = targetDateObj
      ? targetDateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      : 'Sep 18';

    const isoDate = targetDateObj
      ? targetDateObj.toISOString().split('T')[0]
      : `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-18`;

    const nextCounter = tasks.length + 1;
    const ticketId = `${selectedProjectKey || 'KZN'}-${String(nextCounter).padStart(3, '0')}`;

    const newTask: TaskCard = {
      id: `task-${Date.now()}`,
      ticketId,
      project: selectedProjectName,
      projectId: selectedProjectId,
      sprintId: selectedSprintId,
      portfolioId: 'enterprise-os',
      portfolioName: 'Enterprise OS & Internal Systems',
      title: '',
      tags: ['Delivery'],
      priority: 'Medium',
      status: 'todo',
      dueDate: formattedDate,
      assigneeName: 'Valerie Wilcox',
      assigneeInitials: 'VW',
      points: 3,
      objective: `Deliver milestone scheduled for ${formattedDate}`,
      acceptanceCriteria: [
        { id: 'ac-1', text: 'Implementation ratified and verified', done: false },
      ],
      predecessors: [],
      artifacts: [],
      subtasks: [],
      comments: [],
    };

    setSelectedTask(newTask);
    setIsSlideOverOpen(true);
  };

  const handleOpenTaskDetails = (task: TaskCard) => {
    setSelectedTask(task);
    setIsSlideOverOpen(true);
  };

  const handleSaveTask = async (updated: TaskCard) => {
    // Optimistic state update
    setTasks((prev) => {
      const exists = prev.some((t) => t.id === updated.id);
      if (exists) {
        return prev.map((t) => (t.id === updated.id ? updated : t));
      }
      return [updated, ...prev];
    });

    setSelectedTask(updated);

    try {
      try {
        await updateDeliveryTask(updated.id, updated);
      } catch {
        await createDeliveryTask(updated);
      }
      window.dispatchEvent(new CustomEvent('delivery:activity_updated'));
      toast.success('Task Saved', `"${updated.title || updated.ticketId}" updated.`);
    } catch (err) {
      console.error('Failed to save task from calendar:', err);
      toast.error('Save Failed', 'Could not persist task to database.');
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    setIsSlideOverOpen(false);
    try {
      await deleteDeliveryTask(taskId);
      window.dispatchEvent(new CustomEvent('delivery:activity_updated'));
      toast.info('Task Deleted', 'Task removed from calendar.');
    } catch (err) {
      console.error('Failed to delete task:', err);
    }
  };

  // Status dot & badge color mapping
  const getTaskStatusColor = (task: TaskCard) => {
    if (
      task.status === 'blocked' ||
      (task.tags && task.tags.some((tag) => tag.toLowerCase().includes('block'))) ||
      !!task.dueAlert
    ) {
      return {
        bg: 'bg-[#FDEDEC] dark:bg-[#3D1A1A]',
        border: 'border-[#F87171]/40',
        dot: 'bg-[#D94F4F]',
        text: 'text-[#D94F4F] dark:text-[#F87171]',
      };
    }
    if (task.status === 'done') {
      return {
        bg: 'bg-[#E5EFDB] dark:bg-[#2A3B22]',
        border: 'border-[#4E752D]/30',
        dot: 'bg-[#4E752D]',
        text: 'text-[#4E752D] dark:text-[#A7D180]',
      };
    }
    if (task.status === 'in_review') {
      return {
        bg: 'bg-[#FBEFDB] dark:bg-[#3D3418]',
        border: 'border-[#8F8137]/30',
        dot: 'bg-[#8F8137]',
        text: 'text-[#8F8137] dark:text-[#E2C374]',
      };
    }
    if (task.status === 'in_progress') {
      return {
        bg: 'bg-white dark:bg-[#252B2F]',
        border: 'border-[#3E4F55]/30',
        dot: 'bg-[#3E4F55]',
        text: 'text-ink dark:text-off-white',
      };
    }
    return {
      bg: 'bg-[#FAF9F5] dark:bg-[#202528]',
      border: 'border-stone/20 dark:border-stone/10',
      dot: 'bg-[#5E7079]',
      text: 'text-ink-3 dark:text-off-white',
    };
  };

  return (
    <div className="p-6 space-y-6 select-none animate-fadeIn">
      {/* ---------------- SECTION 1: Top Navigation & Action Bar ---------------- */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-mono text-[10.5px] uppercase tracking-widest text-ink-4 font-semibold mb-1 flex items-center gap-2">
            <span>DELIVERY / CALENDAR</span>
            <span className="w-1 h-1 rounded-full bg-ink-4/40" />
            <span className="text-ink dark:text-off-white font-bold">{selectedProjectName}</span>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="font-serif text-2xl font-bold text-ink dark:text-off-white tracking-tight">
              {currentMonthName} {currentYear}
            </h1>

            {/* Month Navigation Buttons */}
            <div className="flex items-center gap-1 bg-[#FAF9F5] dark:bg-[#202528] p-1 rounded-xl border border-stone/20 dark:border-stone/10 shadow-2xs">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-[#1A1F22] text-ink-4 hover:text-ink transition-colors cursor-pointer"
                title="Previous Month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleToday}
                className="px-2.5 py-1 rounded-lg text-xs font-serif font-semibold text-ink dark:text-off-white hover:bg-white dark:hover:bg-[#1A1F22] transition-colors cursor-pointer"
              >
                Today
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-[#1A1F22] text-ink-4 hover:text-ink transition-colors cursor-pointer"
                title="Next Month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Action Controls & Add Task Button */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Quick Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-ink-4" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter tasks..."
              className="pl-8 pr-3 py-1.5 rounded-xl border border-stone/30 dark:border-stone/20 bg-white dark:bg-[#1A1F22] text-ink dark:text-off-white font-serif text-xs focus:outline-hidden focus:ring-1 focus:ring-[#3E4F55] w-40 sm:w-48"
            />
          </div>

          {/* Add Task Button */}
          <button
            type="button"
            onClick={() => handleOpenAddTask()}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3E4F55] hover:bg-[#2F3B40] text-white font-serif text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add task</span>
          </button>
        </div>
      </div>

      {/* ---------------- SECTION 2: Month Summary Cards & Filters ---------------- */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-white dark:bg-[#1A1F22] border border-stone/30 dark:border-stone/20 shadow-2xs">
        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[10px] text-ink-4 uppercase tracking-wider mr-1 font-semibold flex items-center gap-1">
            <Filter className="w-3 h-3" />
            <span>Filter:</span>
          </span>
          {(
            [
              { key: 'all', label: 'All' },
              { key: 'todo', label: 'To Do' },
              { key: 'in_progress', label: 'In Progress' },
              { key: 'in_review', label: 'In Review' },
              { key: 'done', label: 'Done' },
              { key: 'blocked', label: 'Blocked' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilterStatus(item.key)}
              className={`px-2.5 py-1 rounded-lg font-mono text-[10.5px] transition-colors cursor-pointer ${
                filterStatus === item.key
                  ? 'bg-[#3E4F55] text-white font-bold shadow-2xs'
                  : 'bg-[#FAF9F5] dark:bg-[#202528] text-ink-4 hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Month Deliverables Ticker */}
        <div className="flex items-center gap-4 font-mono text-[11px] text-ink-4">
          <span>
            Month Scope: <strong className="text-ink dark:text-off-white">{monthTasksSummary.total}</strong>
          </span>
          <span>
            Delivered: <strong className="text-[#4E752D]">{monthTasksSummary.done}</strong>
          </span>
          <span>
            Active: <strong className="text-[#8F8137]">{monthTasksSummary.inProgress + monthTasksSummary.inReview}</strong>
          </span>
          {monthTasksSummary.blocked > 0 && (
            <span className="text-[#D94F4F] font-bold">
              {monthTasksSummary.blocked} Blocked
            </span>
          )}
        </div>
      </div>

      {/* ---------------- SECTION 3: Calendar Grid ---------------- */}
      <div className="border border-stone/30 dark:border-stone/20 rounded-2xl overflow-hidden bg-white dark:bg-[#1A1F22] shadow-2xs">
        {/* Days Header */}
        <div className="grid grid-cols-7 border-b border-stone/20 dark:border-stone/10 bg-[#FAF9F5] dark:bg-[#202528]">
          {daysOfWeek.map((day) => (
            <div
              key={day}
              className="py-2.5 px-3 font-mono text-[10px] font-bold tracking-wider text-ink-4 border-r last:border-r-0 border-stone/20 dark:border-stone/10 text-center"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 divide-x divide-y divide-stone/20 dark:divide-stone/10">
          {calendarCells.map((cell, idx) => (
            <div
              key={idx}
              className={`min-h-[145px] p-2 flex flex-col justify-between transition-colors relative group ${
                !cell.isCurrentMonth
                  ? 'bg-stone/5 dark:bg-stone/5 opacity-40'
                  : cell.isToday
                  ? 'bg-[#FAF9F5]/80 dark:bg-[#202528]/80 ring-1 ring-inset ring-[#3E4F55]/20'
                  : 'bg-white dark:bg-[#1A1F22] hover:bg-[#FAF9F5]/40'
              }`}
            >
              {/* Date Header & Quick Add Button */}
              <div className="flex items-center justify-between mb-1.5">
                <span
                  className={`font-mono text-xs flex items-center justify-center w-6 h-6 rounded-full ${
                    cell.isToday
                      ? 'bg-[#3E4F55] text-white font-bold'
                      : cell.isCurrentMonth
                      ? 'font-semibold text-ink dark:text-off-white'
                      : 'text-ink-4 font-normal'
                  }`}
                >
                  {cell.dateNumber}
                </span>

                {/* Subtle "+" button on hover for that day */}
                <button
                  type="button"
                  onClick={() => handleOpenAddTask(cell.dateObj)}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded-md bg-[#FAF9F5] dark:bg-[#202528] hover:bg-[#3E4F55] hover:text-white border border-stone/20 text-ink-4 transition-all cursor-pointer"
                  title={`Add task for ${cell.dateObj.toLocaleDateString()}`}
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>

              {/* Tasks List on That Day */}
              <div className="space-y-1.5 overflow-y-auto max-h-[120px] scrollbar-none flex-1">
                {cell.tasks.map((task) => {
                  const style = getTaskStatusColor(task);

                  return (
                    <div
                      key={task.id}
                      onClick={() => handleOpenTaskDetails(task)}
                      className={`p-1.5 rounded-lg border font-mono text-[10px] cursor-pointer transition-all duration-150 hover:shadow-xs hover:scale-[1.01] ${style.bg} ${style.border}`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${style.dot}`} />
                        <span className="font-bold shrink-0 opacity-80">{task.ticketId}</span>
                        <span className="truncate text-ink dark:text-off-white font-serif">{task.title}</span>
                      </div>

                      {/* Sub-signals: Blocker or Priority tags */}
                      {task.dueAlert && (
                        <div className="flex items-center gap-1 text-[9px] text-[#D94F4F] mt-0.5 truncate pl-3">
                          <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
                          <span className="truncate">{task.dueAlert}</span>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Empty State visual indicator */}
                {cell.tasks.length === 0 && cell.isCurrentMonth && (
                  <div className="h-full" />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ---------------- SECTION 4: Task Slide-Over (View / Edit / Add) ---------------- */}
      <TaskSlideOver
        isOpen={isSlideOverOpen}
        onClose={() => setIsSlideOverOpen(false)}
        task={selectedTask}
        portfolios={portfolios}
        labels={labels}
        teamMembers={teamMembers}
        onSave={handleSaveTask}
        onDelete={handleDeleteTask}
      />
    </div>
  );
}
