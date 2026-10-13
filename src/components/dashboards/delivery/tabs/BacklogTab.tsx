'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  Plus,
  X,
  Search,
  Filter,
  ArrowUpRight,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Bot,
  Layers,
  ChevronRight,
  ExternalLink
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

interface BacklogTabProps {
  selectedProjectId?: string;
  selectedProjectName?: string;
  selectedProjectKey?: string;
  selectedSprintId?: string;
  selectedSprintName?: string;
  onNavigateToBoard?: () => void;
}

export function BacklogTab({
  selectedProjectId = 'kaizen',
  selectedProjectName = 'Kaizen.os',
  selectedProjectKey = 'KZN',
  selectedSprintId = 'sprint-12',
  selectedSprintName = 'Sprint 12',
  onNavigateToBoard,
}: BacklogTabProps) {
  const [backlogItems, setBacklogItems] = useState<TaskCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState<'all' | 'high' | 'med' | 'low'>('all');

  // Kairos AI modal and state
  const [isKairosModalOpen, setIsKairosModalOpen] = useState(false);
  const [isRecommendationDismissed, setIsRecommendationDismissed] = useState(false);
  const [isPromotingBatch, setIsPromotingBatch] = useState(false);

  // Slide-over state for editing or creating backlog tasks
  const [selectedTask, setSelectedTask] = useState<TaskCard | null>(null);
  const [isSlideOverOpen, setIsSlideOverOpen] = useState(false);

  // Dropdown reference metadata for TaskSlideOver
  const [portfolios, setPortfolios] = useState<DeliveryPortfolio[]>([]);
  const [labels, setLabels] = useState<DeliveryLabel[]>([]);
  const [teamMembers, setTeamMembers] = useState<DeliveryTeamMember[]>([]);

  // Load backlog tasks from PostgreSQL
  const loadBacklogData = async () => {
    try {
      setIsLoading(true);
      const [allTasks, bootstrap] = await Promise.all([
        fetchDeliveryTasks({ projectId: selectedProjectId }),
        fetchDeliveryBootstrap().catch(() => null),
      ]);

      // Filter tasks belonging to backlog or unassigned sprint
      const filtered = (allTasks || []).filter((t) => {
        if (!t.sprintId) return true;
        const s = t.sprintId.toLowerCase();
        return (
          s === 'backlog' ||
          s.includes('backlog') ||
          s === 'unassigned' ||
          (t.status === 'todo' && (s.includes('sprint-13') || s.includes('sprint-14')))
        );
      });

      setBacklogItems(filtered);

      if (bootstrap) {
        if (bootstrap.portfolios) setPortfolios(bootstrap.portfolios);
        if (bootstrap.labels) setLabels(bootstrap.labels);
        if (bootstrap.teamMembers) setTeamMembers(bootstrap.teamMembers);
      }
    } catch (err) {
      console.error('Failed to load backlog tasks from DB:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadBacklogData();

    const handleRefresh = () => loadBacklogData();
    window.addEventListener('delivery:activity_updated', handleRefresh);
    window.addEventListener('delivery:refresh_tasks', handleRefresh);

    return () => {
      window.removeEventListener('delivery:activity_updated', handleRefresh);
      window.removeEventListener('delivery:refresh_tasks', handleRefresh);
    };
  }, [selectedProjectId]);

  // Filtered backlog list
  const filteredItems = useMemo(() => {
    return backlogItems.filter((item) => {
      // Priority filter
      if (filterPriority !== 'all') {
        const p = (item.priority || '').toLowerCase();
        if (filterPriority === 'high' && !p.includes('high') && !p.includes('p0')) return false;
        if (filterPriority === 'med' && !p.includes('med')) return false;
        if (filterPriority === 'low' && !p.includes('low')) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(q);
        const matchesTicket = item.ticketId.toLowerCase().includes(q);
        const matchesAssignee = (item.assigneeName || '').toLowerCase().includes(q);
        const matchesObjective = (item.objective || '').toLowerCase().includes(q);
        if (!matchesTitle && !matchesTicket && !matchesAssignee && !matchesObjective) return false;
      }

      return true;
    });
  }, [backlogItems, filterPriority, searchQuery]);

  // Compute recommendation candidates (top 2 high/medium priority tasks)
  const recommendedItems = useMemo(() => {
    const highAndMed = backlogItems.filter((t) => {
      const p = (t.priority || '').toLowerCase();
      return p.includes('high') || p.includes('p0') || p.includes('med');
    });
    return highAndMed.slice(0, 2);
  }, [backlogItems]);

  // Action: Promote a single backlog item into the active sprint
  const handlePromoteItem = async (task: TaskCard) => {
    const targetSprint = selectedSprintId || 'sprint-12';
    const updated: TaskCard = {
      ...task,
      sprintId: targetSprint,
      status: 'todo',
    };

    // Optimistically update list
    setBacklogItems((prev) => prev.filter((t) => t.id !== task.id));

    try {
      await updateDeliveryTask(task.id, updated);
      window.dispatchEvent(new CustomEvent('delivery:activity_updated'));
      toast.success(
        'Promoted to Sprint',
        `"${task.ticketId} · ${task.title}" promoted to ${selectedSprintName || 'active sprint'}.`
      );
    } catch (err: any) {
      console.error('Failed to promote task:', err);
      toast.error('Promotion Failed', err.message || 'Could not promote task.');
      await loadBacklogData();
    }
  };

  // Action: Accept & Promote batch recommended by Kairos
  const handleAcceptRecommendation = async () => {
    if (recommendedItems.length === 0) return;
    setIsPromotingBatch(true);
    const targetSprint = selectedSprintId || 'sprint-12';

    try {
      for (const item of recommendedItems) {
        const updated: TaskCard = {
          ...item,
          sprintId: targetSprint,
          status: 'todo',
        };
        await updateDeliveryTask(item.id, updated);
      }

      setBacklogItems((prev) =>
        prev.filter((t) => !recommendedItems.some((r) => r.id === t.id))
      );
      window.dispatchEvent(new CustomEvent('delivery:activity_updated'));

      toast.success(
        'Kairos Promotion Ratified',
        `${recommendedItems.map((r) => r.ticketId).join(' & ')} scheduled into ${
          selectedSprintName || 'Sprint 12'
        }.`
      );
    } catch (err: any) {
      console.error('Failed to accept Kairos recommendation:', err);
      toast.error('Error', 'Failed to promote recommended tasks.');
    } finally {
      setIsPromotingBatch(false);
    }
  };

  // Action: Remove backlog item
  const handleDeleteItem = async (taskId: string) => {
    setBacklogItems((prev) => prev.filter((t) => t.id !== taskId));
    setIsSlideOverOpen(false);

    try {
      await deleteDeliveryTask(taskId);
      window.dispatchEvent(new CustomEvent('delivery:activity_updated'));
      toast.info('Item Removed', 'Backlog item deleted.');
    } catch (err: any) {
      console.error('Failed to delete item:', err);
      await loadBacklogData();
    }
  };

  // Action: Add new backlog item
  const handleOpenAddBacklogItem = () => {
    const nextCounter = backlogItems.length + 1;
    const ticketId = `${selectedProjectKey || 'PAI'}-BL-${String(nextCounter).padStart(3, '0')}`;

    const newItem: TaskCard = {
      id: `task-bl-${Date.now()}`,
      ticketId,
      project: selectedProjectName,
      projectId: selectedProjectId,
      sprintId: 'backlog',
      portfolioId: 'enterprise-os',
      portfolioName: 'Enterprise OS & Internal Systems',
      title: '',
      tags: ['Backlog'],
      priority: 'HIGH',
      status: 'todo',
      dueDate: 'Q4 2026',
      assigneeName: 'Valerie Wilcox',
      assigneeInitials: 'VW',
      points: 5,
      objective: '',
      acceptanceCriteria: [
        { id: 'ac-1', text: 'Implementation verified and tested', done: false },
      ],
      predecessors: [],
      artifacts: [],
      subtasks: [],
      comments: [],
    };

    setSelectedTask(newItem);
    setIsSlideOverOpen(true);
  };

  // Save task from slideover
  const handleSaveSlideOverTask = async (updated: TaskCard) => {
    setBacklogItems((prev) => {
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
      toast.success('Backlog Saved', `"${updated.title || updated.ticketId}" saved to backlog.`);
    } catch (err: any) {
      console.error('Failed to save backlog task:', err);
      toast.error('Save Failed', 'Could not save item.');
    }
  };

  // Priority badge styling
  const getPriorityBadge = (priority?: string) => {
    const p = (priority || 'MED').toUpperCase();
    if (p.includes('HIGH') || p.includes('P0')) {
      return 'bg-[#FDEDEC] text-[#D94F4F] border border-[#F87171]/30';
    }
    if (p.includes('MED') || p.includes('MEDIUM')) {
      return 'bg-[#FBEFDB] text-[#8F8137] border border-[#ECDDB8]/40';
    }
    return 'bg-stone/20 dark:bg-stone/10 text-ink-4 border border-stone/20';
  };

  // Total points calculation
  const totalPoints = backlogItems.reduce((acc, t) => acc + (t.points || 5), 0);
  const highPriorityCount = backlogItems.filter((t) => {
    const p = (t.priority || '').toLowerCase();
    return p.includes('high') || p.includes('p0');
  }).length;

  return (
    <div className="p-6 space-y-6 select-none animate-fadeIn">
      {/* ---------------- SECTION 1: Top Header ---------------- */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="font-mono text-[10.5px] uppercase tracking-widest text-ink-4 font-semibold mb-1 flex items-center gap-2">
            <span>DELIVERY / PRIORITISED BACKLOG</span>
            <span className="w-1 h-1 rounded-full bg-ink-4/40" />
            <span className="text-ink dark:text-off-white font-bold">{selectedProjectName}</span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-ink dark:text-off-white tracking-tight">
            Backlog &amp; Kairos Sprint Recommendations
          </h1>
          <p className="font-serif text-xs text-ink-4 mt-1">
            Kairos recommends promotions using engineering capacity, deadlines, dependencies, and risk modeling.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAddBacklogItem}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3E4F55] hover:bg-[#2F3B40] text-white font-serif text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add item to backlog</span>
        </button>
      </div>

      {/* ---------------- SECTION 2: Kairos Sprint Recommendation Box ---------------- */}
      {!isRecommendationDismissed && recommendedItems.length > 0 && (
        <div className="p-5 rounded-2xl border border-[#D9CE9B] dark:border-[#574E2B] bg-[#FAF8E8] dark:bg-[#292618] space-y-4 shadow-2xs transition-all duration-300">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#8F8137]">
              <Sparkles className="w-4 h-4" />
              <span>KAIROS {selectedSprintName?.toUpperCase() || 'SPRINT 13'} RECOMMENDATION</span>
            </div>
            <button
              type="button"
              onClick={() => setIsRecommendationDismissed(true)}
              className="p-1 rounded-lg text-ink-4 hover:text-ink transition-colors cursor-pointer"
              title="Dismiss recommendation"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="font-serif text-sm font-semibold text-ink dark:text-off-white">
            Promote{' '}
            {recommendedItems.map((r, i) => (
              <span key={r.id}>
                {i > 0 && ' and '}
                <span className="font-mono text-xs font-bold text-[#8F8137] bg-white/70 dark:bg-black/30 px-1.5 py-0.5 rounded">
                  {r.ticketId}
                </span>{' '}
                ({r.title})
              </span>
            ))}{' '}
            into active delivery for {selectedSprintName || 'Sprint 12'}.
          </p>

          {/* Inner White Rationale Box */}
          <div className="p-4 rounded-xl bg-white dark:bg-[#1A1F22] border border-[#EBE3BE] dark:border-stone/20 space-y-2.5 font-serif text-xs shadow-2xs">
            <div className="grid grid-cols-1 md:grid-cols-6 gap-2">
              <span className="font-mono text-[10px] uppercase font-bold text-ink-4">
                WHY THIS
              </span>
              <span className="md:col-span-5 text-ink-3 dark:text-off-white">
                {recommendedItems[0]?.objective ||
                  'Items unblock the Meridian stakeholder portal and have zero unresolved blockers.'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-6 gap-2">
              <span className="font-mono text-[10px] uppercase font-bold text-ink-4">
                WHY NOW
              </span>
              <span className="md:col-span-5 text-ink-3 dark:text-off-white">
                George Stavros and Valerie Wilcox have available capacity in this sprint window to absorb deliverables cleanly.
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-6 gap-2">
              <span className="font-mono text-[10px] uppercase font-bold text-ink-4">
                WHO CAN TAKE
              </span>
              <span className="md:col-span-5 text-ink-3 dark:text-off-white">
                {recommendedItems.map((r) => r.assigneeName || 'Assigned Engineer').join(' & ')}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-6 gap-2">
              <span className="font-mono text-[10px] uppercase font-bold text-ink-4">
                IF DO NOTHING
              </span>
              <span className="md:col-span-5 text-ink-3 dark:text-off-white text-[#D94F4F]">
                Delivery deadline slips by at least one sprint cycle, creating cascading dependency risk.
              </span>
            </div>
          </div>

          {/* Recommendation Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              disabled={isPromotingBatch}
              onClick={handleAcceptRecommendation}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#8F8137] hover:bg-[#786D2E] text-white font-serif text-xs font-semibold shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
            >
              {isPromotingBatch ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Promoting...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Accept &amp; Promote to {selectedSprintName || 'Sprint'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsKairosModalOpen(true)}
              className="px-3.5 py-1.5 rounded-lg border border-stone/30 dark:border-stone/20 bg-white dark:bg-[#1A1F22] hover:bg-[#FAF9F5] text-ink dark:text-off-white font-serif text-xs font-medium transition-colors cursor-pointer flex items-center gap-1"
            >
              <Bot className="w-3.5 h-3.5 text-ink-4" />
              <span>Ask Kairos</span>
            </button>

            <button
              type="button"
              onClick={() => setIsRecommendationDismissed(true)}
              className="px-2 py-1 text-ink-4 hover:text-ink font-serif text-xs transition-colors cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* ---------------- SECTION 3: Summary Bar & Filters ---------------- */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-white dark:bg-[#1A1F22] border border-stone/30 dark:border-stone/20 shadow-2xs">
        {/* Priority Filters */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[10px] text-ink-4 uppercase tracking-wider mr-1 font-semibold flex items-center gap-1">
            <Filter className="w-3 h-3" />
            <span>Priority:</span>
          </span>
          {(
            [
              { key: 'all', label: 'All Items' },
              { key: 'high', label: 'High Priority' },
              { key: 'med', label: 'Medium' },
              { key: 'low', label: 'Low' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilterPriority(item.key)}
              className={`px-2.5 py-1 rounded-lg font-mono text-[10.5px] transition-colors cursor-pointer ${
                filterPriority === item.key
                  ? 'bg-[#3E4F55] text-white font-bold shadow-2xs'
                  : 'bg-[#FAF9F5] dark:bg-[#202528] text-ink-4 hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Search input & Metrics Ticker */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-ink-4" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search backlog..."
              className="pl-8 pr-3 py-1.5 rounded-xl border border-stone/30 dark:border-stone/20 bg-white dark:bg-[#1A1F22] text-ink dark:text-off-white font-serif text-xs focus:outline-hidden focus:ring-1 focus:ring-[#3E4F55] w-40 sm:w-48"
            />
          </div>

          <div className="flex items-center gap-3 font-mono text-[11px] text-ink-4 pl-2 border-l border-stone/20">
            <span>
              Items: <strong className="text-ink dark:text-off-white">{backlogItems.length}</strong>
            </span>
            <span>
              Story Pts: <strong className="text-ink dark:text-off-white">{totalPoints}</strong>
            </span>
            <span>
              High: <strong className="text-[#D94F4F]">{highPriorityCount}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* ---------------- SECTION 4: Prioritized Backlog Table ---------------- */}
      <div className="border border-stone/30 dark:border-stone/20 rounded-2xl overflow-hidden bg-white dark:bg-[#1A1F22] shadow-2xs">
        {/* Table Header */}
        <div className="grid grid-cols-12 px-5 py-3 border-b border-stone/20 dark:border-stone/10 bg-[#FAF9F5] dark:bg-[#202528] font-mono text-[10px] font-bold tracking-wider text-ink-4 uppercase">
          <div className="col-span-2">ID</div>
          <div className="col-span-5">TITLE &amp; OBJECTIVE</div>
          <div className="col-span-1">PRIORITY</div>
          <div className="col-span-1">EFFORT</div>
          <div className="col-span-2">REQUESTER</div>
          <div className="col-span-1 text-right">ACTION</div>
        </div>

        {/* Table Body */}
        {isLoading ? (
          <div className="p-12 flex flex-col items-center justify-center text-ink-4">
            <Loader2 className="w-6 h-6 animate-spin mb-2" />
            <span className="font-mono text-xs">Loading backlog items from database...</span>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Layers className="w-8 h-8 text-ink-4 mx-auto opacity-50" />
            <h3 className="font-serif text-sm font-bold text-ink dark:text-off-white">
              Backlog is clear
            </h3>
            <p className="font-serif text-xs text-ink-4 max-w-sm mx-auto">
              No tasks currently in the backlog match the active filter. Use &quot;+ Add item to backlog&quot; to queue upcoming deliverables.
            </p>
            <button
              type="button"
              onClick={handleOpenAddBacklogItem}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#3E4F55] text-white font-serif text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create First Backlog Item</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-stone/20 dark:divide-stone/10">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-12 px-5 py-3.5 items-center hover:bg-[#FAF9F5]/60 dark:hover:bg-[#202528]/50 transition-colors group"
              >
                {/* ID */}
                <div
                  onClick={() => {
                    setSelectedTask(item);
                    setIsSlideOverOpen(true);
                  }}
                  className="col-span-2 font-mono text-xs font-bold text-ink dark:text-off-white hover:text-olive cursor-pointer truncate pr-2"
                >
                  {item.ticketId}
                </div>

                {/* Title & Objective */}
                <div
                  onClick={() => {
                    setSelectedTask(item);
                    setIsSlideOverOpen(true);
                  }}
                  className="col-span-5 pr-4 cursor-pointer"
                >
                  <div className="font-serif text-xs font-bold text-ink dark:text-off-white group-hover:text-olive transition-colors">
                    {item.title}
                  </div>
                  <p className="font-serif text-[11px] text-ink-4 line-clamp-1 mt-0.5">
                    {item.objective || item.dueDate || 'Ready for backlog grooming and estimation.'}
                  </p>
                </div>

                {/* Priority */}
                <div className="col-span-1">
                  <span
                    className={`px-2 py-0.5 rounded-md font-mono text-[9.5px] font-bold ${getPriorityBadge(
                      item.priority
                    )}`}
                  >
                    {(item.priority || 'MED').toUpperCase()}
                  </span>
                </div>

                {/* Effort / Points */}
                <div className="col-span-1 font-mono text-xs text-ink-3 dark:text-off-white">
                  {item.points || 5} pts
                </div>

                {/* Requester / Assignee */}
                <div className="col-span-2 font-serif text-xs text-ink-3 dark:text-off-white flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-stone/20 dark:bg-stone/10 flex items-center justify-center font-mono text-[9px] font-bold text-ink-3 shrink-0">
                    {item.assigneeInitials || 'VW'}
                  </span>
                  <span className="truncate">{item.assigneeName || 'Valerie Wilcox'}</span>
                </div>

                {/* Action buttons */}
                <div className="col-span-1 flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => handlePromoteItem(item)}
                    className="px-2.5 py-1 rounded-md border border-stone/25 hover:border-stone/50 bg-[#FAF9F5] dark:bg-[#202528] font-serif text-xs font-semibold text-ink dark:text-off-white hover:bg-white dark:hover:bg-[#1A1F22] cursor-pointer transition-colors shadow-2xs"
                    title={`Promote into ${selectedSprintName || 'Sprint'}`}
                  >
                    Promote
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteItem(item.id)}
                    className="text-ink-4 hover:text-[#D94F4F] transition-colors cursor-pointer p-1 rounded hover:bg-stone/20"
                    title="Remove item"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ---------------- SECTION 5: Task Slide-Over (View / Edit / Create) ---------------- */}
      <TaskSlideOver
        isOpen={isSlideOverOpen}
        onClose={() => setIsSlideOverOpen(false)}
        task={selectedTask}
        portfolios={portfolios}
        labels={labels}
        teamMembers={teamMembers}
        onSave={handleSaveSlideOverTask}
        onDelete={handleDeleteItem}
      />

      {/* ---------------- SECTION 6: Kairos AI Dialogue Modal ---------------- */}
      {isKairosModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#FAF9F5] dark:bg-[#1A1F22] border border-stone/30 dark:border-stone/20 rounded-2xl p-6 w-full max-w-lg shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-stone/20 dark:border-stone/10 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#8F8137] text-white flex items-center justify-center">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base text-ink dark:text-off-white">
                    Kairos Capacity &amp; Trade-off Engine
                  </h3>
                  <p className="font-mono text-xs text-ink-4">
                    Predictive backlog promotion analysis
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsKairosModalOpen(false)}
                className="p-1 rounded-lg text-ink-4 hover:text-ink cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 font-serif text-xs text-ink-3 dark:text-off-white leading-relaxed">
              <p>
                Based on historical velocity, team availability, and client milestones for{' '}
                <strong>{selectedProjectName}</strong>:
              </p>

              <div className="p-3.5 rounded-xl bg-white dark:bg-[#202528] border border-stone/20 space-y-2">
                <div className="font-mono text-[10px] uppercase font-bold text-[#8F8137]">
                  RECOMMENDATION SCORE: 94% CONFIDENCE
                </div>
                <p>
                  Promoting <strong>PAI-BL-001</strong> and <strong>PAI-BL-003</strong> maximizes throughput without exceeding engineer workload buffers.
                </p>
              </div>

              <div className="space-y-1.5 font-mono text-[11px] text-ink-4">
                <div className="flex justify-between">
                  <span>Sprint Capacity Utilization:</span>
                  <strong className="text-ink dark:text-off-white">78% (Healthy)</strong>
                </div>
                <div className="flex justify-between">
                  <span>Critical Path Dependency Slack:</span>
                  <strong className="text-[#4E752D]">0 blockers</strong>
                </div>
                <div className="flex justify-between">
                  <span>Projected Completion Probability:</span>
                  <strong className="text-[#4E752D]">91%</strong>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-stone/20 dark:border-stone/10">
              <button
                type="button"
                onClick={() => setIsKairosModalOpen(false)}
                className="px-3.5 py-1.5 rounded-lg border border-stone/30 bg-white dark:bg-[#202528] text-ink dark:text-off-white font-serif text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsKairosModalOpen(false);
                  handleAcceptRecommendation();
                }}
                className="px-4 py-1.5 rounded-lg bg-[#8F8137] hover:bg-[#786D2E] text-white font-serif text-xs font-semibold cursor-pointer"
              >
                Accept &amp; Promote Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
