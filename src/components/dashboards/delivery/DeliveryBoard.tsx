'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Briefcase,
  ChevronDown,
  Search,
  ChevronLeft,
  ChevronRight,
  Flame,
  Sparkles,
  Plus,
  Clock,
  AlertTriangle,
  Tag,
  GripVertical,
  Loader2,
} from 'lucide-react';
import {
  TaskCard,
  DeliveryPortfolio,
  DeliveryLabel,
  DeliveryTeamMember,
} from './types';
import { TaskSlideOver } from './TaskSlideOver';
import { toast } from '@/lib/toast';
import {
  fetchDeliveryBootstrap,
  fetchDeliveryTasks,
  moveDeliveryTask,
  createDeliveryTask,
  updateDeliveryTask,
  deleteDeliveryTask,
  createDeliveryPortfolio,
  createDeliveryLabel,
} from '@/lib/deliveryApi';

interface DeliveryBoardProps {
  onOpenSprintModal: () => void;
  onOpenKairos?: () => void;
  isWideBoard?: boolean;
  onToggleWideBoard?: () => void;
  selectedProjectId?: string;
  selectedSprintId?: string;
  selectedProjectName?: string;
  onMetricsUpdate?: (metrics: {
    needsDecision: number;
    blocked: number;
    working: number;
    completed: number;
  }) => void;
  isLoading?: boolean;
  onLoadingChange?: (loading: boolean) => void;
}

interface KanbanColumn {
  id: string;
  label: string;
  dotColor: string;
}

const INITIAL_COLUMNS: KanbanColumn[] = [
  { id: 'todo', label: 'To Do', dotColor: 'bg-[#9BA4A7]' },
  { id: 'in_progress', label: 'In Progress', dotColor: 'bg-[#4A5D64]' },
  { id: 'in_review', label: 'In Review', dotColor: 'bg-[#C89B3F]' },
  { id: 'done', label: 'Done', dotColor: 'bg-[#4E752D]' },
];

const INITIAL_TASKS: TaskCard[] = [
  // To Do
  {
    id: '1',
    ticketId: 'PAI-DEL-012',
    project: 'Kaizen.os',
    title: 'Implement notification preferences panel',
    tags: ['UI/UX', 'Preferences', 'Notifications'],
    priority: 'MED',
    status: 'todo',
    dueDate: 'Sep 22 · 24h',
    dueAlert: 'Due Soon',
    assigneeInitials: 'MS',
    aiNote: 'Kairos drafted UI states',
  },
  {
    id: '2',
    ticketId: 'PAI-DEL-013',
    project: 'Kaizen.os',
    title: 'Pipeline stage gate automation rules',
    tags: ['Policy', 'Governance', 'Automation'],
    priority: 'HIGH',
    status: 'todo',
  },
  {
    id: '3',
    ticketId: 'PAI-DEL-015',
    project: 'Kaizen.os',
    title: 'LiveKit voice room minimized pill overlay',
    tags: ['Frontend', 'Audio'],
    priority: 'MED',
    status: 'todo',
    dueDate: 'Sep 24',
    assigneeInitials: 'VW',
  },

  // In Progress
  {
    id: '4',
    ticketId: 'PAI-DEL-008',
    project: 'Kaizen.os',
    title: 'Auth screens QA — triple-tab login breakpoints',
    tags: ['QA', 'Authentication', 'UI/UX'],
    priority: 'HIGH',
    status: 'in_progress',
    dueDate: 'Jul 31 !',
    assigneeInitials: 'PO',
    humanReviewNote: 'Human review required',
  },
  {
    id: '5',
    ticketId: 'PAI-DEL-009',
    project: 'Kaizen.os',
    title: 'Design system token migration (olive → slate)',
    tags: ['UI/UX', 'Design Tokens'],
    priority: 'HIGH',
    status: 'in_progress',
    dueDate: 'Aug 02',
    assigneeInitials: 'MS',
  },

  // In Review
  {
    id: 'PAI-DEL-029',
    ticketId: 'PAI-DEL-029',
    project: 'Kaizen.os',
    title: 'Define work contract, execution criteria, and attached evidence.',
    tags: ['Execution', 'Contract', 'Evidence'],
    priority: 'Medium',
    status: 'in_review',
    dueDate: '05/08/2026',
    assigneeInitials: 'VW',
    assigneeName: 'Valerie',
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
  },
  {
    id: '6',
    ticketId: 'PAI-DEL-006',
    project: 'Kaizen.os',
    title: 'ONB-002 stepper components',
    tags: ['QA', 'Onboarding', 'Accessibility'],
    status: 'in_review',
    dueDate: 'Jul 31',
    humanReviewNote: 'Ready for your review',
    assigneeInitials: 'KI',
  },
  {
    id: '7',
    ticketId: 'PAI-DEL-007',
    project: 'People policy',
    title: 'Employee handbook policy draft v2.3 (PAI-POL-001)',
    tags: ['Policy', 'Governance', 'Legal'],
    status: 'in_review',
    dueDate: 'Aug 01',
    humanReviewNote: 'Legal checklist pending',
    assigneeInitials: 'VW',
  },

  // Done
  {
    id: '8',
    ticketId: 'PAI-DEL-001',
    project: 'Kaizen.os',
    title: 'Design token migration — Foundation styles',
    tags: ['Design Tokens', 'Architecture'],
    priority: 'LOW',
    status: 'done',
    dueDate: 'Jul 26 ✓',
    assigneeInitials: 'MS',
  },
  {
    id: '9',
    ticketId: 'PAI-DEL-002',
    project: 'Pulse.os',
    title: 'Server agent health telemetry monitor daemon',
    tags: ['Backend', 'Daemon'],
    priority: 'LOW',
    status: 'done',
    dueDate: 'Jul 27 ✓',
    assigneeInitials: 'GS',
  },
];

export function DeliveryBoard({
  onOpenSprintModal,
  onOpenKairos,
  isWideBoard,
  onToggleWideBoard,
  selectedProjectId,
  selectedSprintId,
  selectedProjectName,
  onMetricsUpdate,
  isLoading,
  onLoadingChange,
}: DeliveryBoardProps) {
  const [columns, setColumns] = useState<KanbanColumn[]>(INITIAL_COLUMNS);
  const [tasks, setTasks] = useState<TaskCard[]>(INITIAL_TASKS);
  const [internalLoading, setInternalLoading] = useState(false);
  const showPreloader = isLoading || internalLoading;
  const [searchQuery, setSearchQuery] = useState('');
  const [quickView, setQuickView] = useState<'all' | 'my' | 'high' | 'due'>('all');
  const [ticketCounter, setTicketCounter] = useState(29);

  // Dynamic API Data
  const [portfolios, setPortfolios] = useState<DeliveryPortfolio[]>([
    {
      id: 'enterprise-os',
      name: 'Enterprise OS & Internal Systems',
      initiativesCount: 4,
      completionPercentage: 64,
      color: '#3E4F55',
    },
    {
      id: 'client-ecosystems',
      name: 'Client Ecosystems & Products',
      initiativesCount: 4,
      completionPercentage: 58,
      color: '#4E752D',
    },
    {
      id: 'investor-governance',
      name: 'Investor & Leadership Governance',
      initiativesCount: 2,
      completionPercentage: 70,
      color: '#C89B3F',
    },
  ]);
  const [labels, setLabels] = useState<DeliveryLabel[]>([]);
  const [teamMembers, setTeamMembers] = useState<DeliveryTeamMember[]>([
    { id: 'tm-valerie', name: 'Valerie Wilcox', initials: 'VW', role: 'Delivery Lead', status: 'Reviewing' },
    { id: 'tm-precious', name: 'Precious Onwukwe', initials: 'PO', role: 'Staff Engineer', status: 'In Sprint 12' },
    { id: 'tm-mayah', name: 'Mayah Sinclair', initials: 'MS', role: 'Product Designer', status: 'Online' },
    { id: 'tm-george', name: 'George Stavros', initials: 'GS', role: 'Systems Engineer', status: 'Active' },
    { id: 'tm-kairos', name: 'Kairos AI', initials: 'KI', role: 'Autonomous Agent', status: 'Monitoring' },
  ]);

  // Filter states
  const [selectedPortfolioId, setSelectedPortfolioId] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [selectedOwner, setSelectedOwner] = useState<string>('all');
  const [selectedLabel, setSelectedLabel] = useState<string>('all');

  // Filter dropdown visibility
  const [showPortfolioDropdown, setShowPortfolioDropdown] = useState(false);
  const [showPriorityDropdown, setShowPriorityDropdown] = useState(false);
  const [showOwnerDropdown, setShowOwnerDropdown] = useState(false);
  const [showLabelDropdown, setShowLabelDropdown] = useState(false);

  // New portfolio/label inline inputs
  const [newPortfolioName, setNewPortfolioName] = useState('');
  const [isCreatingPortfolio, setIsCreatingPortfolio] = useState(false);
  const [newLabelName, setNewLabelName] = useState('');
  const [isCreatingLabel, setIsCreatingLabel] = useState(false);

  // Horizontal Board Scrolling Ref
  const boardScrollRef = useRef<HTMLDivElement>(null);

  // Slide-over drawer state
  const [selectedSlideOverTask, setSelectedSlideOverTask] = useState<TaskCard | null>(null);
  const [isSlideOverOpen, setIsSlideOverOpen] = useState(false);

  // Drag-and-drop state
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverColumnId, setDragOverColumnId] = useState<string | null>(null);

  // New column creation state
  const [isCreatingColumn, setIsCreatingColumn] = useState(false);
  const [newColumnName, setNewColumnName] = useState('');
  const [newColumnColor, setNewColumnColor] = useState('bg-[#4A5D64]');

  const colorOptions = [
    { label: 'Slate', color: 'bg-[#4A5D64]' },
    { label: 'Olive', color: 'bg-[#8F8137]' },
    { label: 'Green', color: 'bg-[#4E752D]' },
    { label: 'Amber', color: 'bg-[#C89B3F]' },
    { label: 'Blue', color: 'bg-[#2979FF]' },
    { label: 'Purple', color: 'bg-[#7B5EA7]' },
    { label: 'Red', color: 'bg-[#D94F4F]' },
  ];

  // Fetch initial bootstrap data from backend
  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        const data = await fetchDeliveryBootstrap();
        if (!isMounted || !data) return;

        if (data.portfolios && data.portfolios.length > 0) {
          setPortfolios(data.portfolios);
        }
        if (data.labels && data.labels.length > 0) {
          setLabels(data.labels);
        }
        if (data.teamMembers && data.teamMembers.length > 0) {
          setTeamMembers(data.teamMembers);
        }
        if (data.columns && data.columns.length > 0) {
          setColumns(
            data.columns.map((c) => ({
              id: c.id,
              label: c.label,
              dotColor: c.dotColor,
            }))
          );
        }
        if (data.tasks && data.tasks.length > 0) {
          setTasks(data.tasks);
        }
      } catch (err) {
        console.error('Failed to load delivery bootstrap:', err);
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch tasks when selectedProjectId changes
  useEffect(() => {
    let isMounted = true;
    async function loadProjectTasks() {
      if (!selectedProjectId) return;
      setInternalLoading(true);
      if (onLoadingChange) onLoadingChange(true);
      try {
        const projectTasks = await fetchDeliveryTasks({ projectId: selectedProjectId });
        if (isMounted && Array.isArray(projectTasks)) {
          setTasks(projectTasks);
        }
      } catch (err) {
        console.error('Failed to load tasks for selected project:', err);
      } finally {
        if (isMounted) {
          setInternalLoading(false);
          if (onLoadingChange) onLoadingChange(false);
        }
      }
    }
    loadProjectTasks();
    return () => {
      isMounted = false;
    };
  }, [selectedProjectId, onLoadingChange]);

  // Board horizontal scrolling handler
  const handleScrollBoard = (direction: 'left' | 'right') => {
    if (boardScrollRef.current) {
      const scrollAmount = 340;
      boardScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  // Create new portfolio inline
  const handleCreatePortfolio = async () => {
    if (!newPortfolioName.trim()) return;
    setIsCreatingPortfolio(true);
    try {
      const created = await createDeliveryPortfolio({ name: newPortfolioName.trim() });
      setPortfolios((prev) => [...prev, created]);
      setSelectedPortfolioId(created.id);
      setNewPortfolioName('');
      setShowPortfolioDropdown(false);
      toast.success('Portfolio Created', `"${created.name}" is now available in filters.`);
    } catch (err: any) {
      console.error(err);
      toast.error('Failed to create portfolio', err.message || 'Error creating portfolio');
    } finally {
      setIsCreatingPortfolio(false);
    }
  };

  // Create new label inline
  const handleCreateLabel = async () => {
    if (!newLabelName.trim()) return;
    setIsCreatingLabel(true);
    try {
      const created = await createDeliveryLabel(newLabelName.trim());
      setLabels((prev) => {
        if (prev.some((l) => l.name.toLowerCase() === created.name.toLowerCase())) return prev;
        return [...prev, created];
      });
      setSelectedLabel(created.name);
      setNewLabelName('');
      setShowLabelDropdown(false);
      toast.success('Label Created', `"${created.name}" is now available.`);
    } catch (err: any) {
      console.error(err);
      toast.error('Failed to create label', err.message || 'Error creating label');
    } finally {
      setIsCreatingLabel(false);
    }
  };

  // Filter tasks dynamically (memoized to prevent infinite re-render cycles)
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      // 0. Project Filter (if selectedProjectId is specified and not 'all')
      if (selectedProjectId && selectedProjectId !== 'all') {
        const isKaizenSelected = selectedProjectId === 'kaizen' || selectedProjectId === 'kaizen-os';
        const isTaskKaizen = t.projectId === 'kaizen' || t.projectId === 'kaizen-os' || !t.projectId;
        if (isKaizenSelected) {
          if (!isTaskKaizen) return false;
        } else {
          if (t.projectId !== selectedProjectId) return false;
        }
      }

      // 0b. Sprint Filter (if selectedSprintId is specified and not 'all')
      if (selectedSprintId && selectedSprintId !== 'all') {
        const normSelected = selectedSprintId.toLowerCase().replace(/[^a-z0-9]/g, '');
        const taskSprint = (t.sprintId || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        if (taskSprint) {
          const matchDirect = t.sprintId === selectedSprintId;
          const matchNorm = taskSprint.includes(normSelected) || normSelected.includes(taskSprint);
          const sprint12Match = normSelected.includes('sprint12') && taskSprint.includes('sprint12');
          const sprint11Match = normSelected.includes('sprint11') && taskSprint.includes('sprint11');
          const sprint13Match = normSelected.includes('sprint13') && taskSprint.includes('sprint13');
          if (!matchDirect && !matchNorm && !sprint12Match && !sprint11Match && !sprint13Match) {
            return false;
          }
        }
      }

      // 1. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = t.title?.toLowerCase().includes(q);
        const matchTicket = t.ticketId?.toLowerCase().includes(q);
        const matchTag = t.tags?.some((tag) => tag.toLowerCase().includes(q));
        const matchAssignee = t.assigneeName?.toLowerCase().includes(q);
        if (!matchTitle && !matchTicket && !matchTag && !matchAssignee) return false;
      }

      // 2. Portfolio Filter
      if (selectedPortfolioId !== 'all') {
        const activePort = portfolios.find((p) => p.id === selectedPortfolioId);
        const matchId = t.portfolioId === selectedPortfolioId;
        const matchName = activePort && t.portfolioName === activePort.name;
        if (!matchId && !matchName) return false;
      }

      // 3. Priority Filter
      if (selectedPriority !== 'all') {
        if (selectedPriority === 'Due soon') {
          const isDue = t.priority === 'Due soon' || !!t.dueAlert?.toLowerCase().includes('due soon');
          if (!isDue) return false;
        } else {
          const p = t.priority?.toUpperCase();
          const sel = selectedPriority.toUpperCase();
          if (p !== sel && (sel !== 'MEDIUM' || p !== 'MED')) return false;
        }
      }

      // 4. Owner Filter
      if (selectedOwner !== 'all') {
        const matchName = t.assigneeName === selectedOwner || t.assigneeInitials === selectedOwner;
        const matchId = t.assigneeId === selectedOwner;
        if (!matchName && !matchId) return false;
      }

      // 5. Label Filter
      if (selectedLabel !== 'all') {
        if (!t.tags || !t.tags.includes(selectedLabel)) return false;
      }

      // 6. Quick View
      if (quickView === 'high') {
        if (t.priority !== 'HIGH' && t.priority !== 'P0' && t.priority !== 'High') return false;
      }
      if (quickView === 'due') {
        if (!t.dueAlert && !t.dueDate?.includes('!')) return false;
      }
      if (quickView === 'my') {
        if (t.assigneeInitials !== 'VW' && t.assigneeName !== 'Valerie') return false;
      }

      return true;
    });
  }, [
    tasks,
    selectedProjectId,
    selectedSprintId,
    searchQuery,
    selectedPortfolioId,
    portfolios,
    selectedPriority,
    selectedOwner,
    selectedLabel,
    quickView,
  ]);

  // Computed metrics (memoized)
  const computedMetrics = useMemo(() => {
    const needsDecision = filteredTasks.filter(
      (t) => t.status === 'in_review' || (!t.isCheckpointApproved && !!t.checkpointAssignee)
    ).length;
    const blocked = filteredTasks.filter(
      (t) =>
        t.status === 'blocked' ||
        (t.tags && t.tags.some((tag) => tag.toLowerCase().includes('block'))) ||
        t.priority === 'Due soon' ||
        !!t.dueAlert
    ).length;
    const working = filteredTasks.filter((t) => t.status === 'in_progress').length;
    const completed = filteredTasks.filter((t) => t.status === 'done').length;

    return {
      needsDecision,
      blocked,
      working,
      completed,
    };
  }, [filteredTasks]);

  // Track last reported metrics to prevent infinite update loop
  const lastReportedMetricsRef = useRef<{
    needsDecision: number;
    blocked: number;
    working: number;
    completed: number;
  } | null>(null);

  // Automatically synchronize computed metrics to parent metrics bar ONLY when values actually change
  useEffect(() => {
    if (!onMetricsUpdate) return;
    const prev = lastReportedMetricsRef.current;
    if (
      !prev ||
      prev.needsDecision !== computedMetrics.needsDecision ||
      prev.blocked !== computedMetrics.blocked ||
      prev.working !== computedMetrics.working ||
      prev.completed !== computedMetrics.completed
    ) {
      lastReportedMetricsRef.current = computedMetrics;
      onMetricsUpdate(computedMetrics);
    }
  }, [computedMetrics, onMetricsUpdate]);

  const handleAddTask = (columnId: string = 'in_review') => {
    const nextNum = ticketCounter + 1;
    setTicketCounter(nextNum);
    const formattedNum = nextNum < 100 ? (nextNum < 10 ? `00${nextNum}` : `0${nextNum}`) : `${nextNum}`;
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
      portfolioId: selectedPortfolioId !== 'all' ? selectedPortfolioId : 'enterprise-os',
      portfolioName:
        selectedPortfolioId !== 'all'
          ? portfolios.find((p) => p.id === selectedPortfolioId)?.name || 'Enterprise OS & Internal Systems'
          : 'Enterprise OS & Internal Systems',
      title: '',
      tags: selectedLabel !== 'all' ? [selectedLabel] : ['Execution', 'Contract'],
      priority: selectedPriority !== 'all' ? (selectedPriority as any) : 'Medium',
      status: columnId,
      dueDate: '05/08/2026',
      assigneeInitials: 'VW',
      assigneeName: 'Valerie Wilcox',
      assigneeId: 'tm-valerie',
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

    setTasks((prev) => [newTask, ...prev]);
    setSelectedSlideOverTask(newTask);
    setIsSlideOverOpen(true);
  };

  const handleSaveTask = async (updated: TaskCard) => {
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    setSelectedSlideOverTask(updated);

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
      console.error('Failed to persist task delete:', err);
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

  // Drag and Drop handlers
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
    setDraggedTaskId(taskId);
  };

  const handleDragEnd = () => {
    setDraggedTaskId(null);
    setDragOverColumnId(null);
  };

  const handleDragOver = (e: React.DragEvent, colId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverColumnId !== colId) {
      setDragOverColumnId(colId);
    }
  };

  const handleDragLeave = (e: React.DragEvent, colId: string) => {
    const related = e.relatedTarget as Node | null;
    if (e.currentTarget.contains(related)) return;
    if (dragOverColumnId === colId) {
      setDragOverColumnId(null);
    }
  };

  const handleDrop = async (e: React.DragEvent, targetColId: string) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    if (!taskId) return;

    const task = tasks.find((t) => t.id === taskId);
    const targetCol = columns.find((c) => c.id === targetColId);

    if (task && targetCol && task.status !== targetColId) {
      // Optimistic move
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, status: targetColId } : t))
      );

      try {
        await moveDeliveryTask(taskId, targetColId);
        window.dispatchEvent(new CustomEvent('delivery:activity_updated'));
      } catch (err) {
        console.error('Failed to persist task move:', err);
      }
    }

    setDraggedTaskId(null);
    setDragOverColumnId(null);
  };

  // Create new status board handler
  const handleCreateColumn = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = newColumnName.trim();
    if (!trimmed) {
      toast.error('Name required', 'Please enter a name for the new status board.');
      return;
    }

    const newId = trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    if (columns.some((c) => c.id === newId)) {
      toast.error('Duplicate board', 'A status board with this name already exists.');
      return;
    }

    const newColumn: KanbanColumn = {
      id: newId,
      label: trimmed,
      dotColor: newColumnColor,
    };

    setColumns((prev) => [...prev, newColumn]);
    setNewColumnName('');
    setIsCreatingColumn(false);
    toast.success('Status Board Created', `"${trimmed}" board added to delivery flow.`);
  };

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 select-none relative overflow-hidden">
      
      {/* 1. FILTER & SEARCH TOOLBAR */}
      <div className="px-6 py-3 border-b border-stone/20 dark:border-stone/10 bg-[#FAF9F5] dark:bg-[#181C1E] space-y-2.5 shrink-0">
        
        {/* Row 1: Dropdowns */}
        <div className="flex items-center gap-2 overflow-x-visible relative">
          {/* Portfolio Filter */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowPortfolioDropdown(!showPortfolioDropdown);
                setShowPriorityDropdown(false);
                setShowOwnerDropdown(false);
                setShowLabelDropdown(false);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono font-medium cursor-pointer shadow-2xs transition-colors ${
                selectedPortfolioId !== 'all'
                  ? 'bg-[#3E4F55] text-white border-[#3E4F55]'
                  : 'border-stone/30 dark:border-stone/20 bg-white dark:bg-[#202528] text-ink-2 dark:text-slate-light hover:border-stone/50'
              }`}
            >
              <Briefcase className={`w-3.5 h-3.5 ${selectedPortfolioId !== 'all' ? 'text-white' : 'text-ink-4'}`} />
              <span>
                {selectedPortfolioId === 'all'
                  ? 'Portfolios (All)'
                  : portfolios.find((p) => p.id === selectedPortfolioId)?.name || 'Portfolio'}
              </span>
              <ChevronDown className={`w-3 h-3 ml-1 ${selectedPortfolioId !== 'all' ? 'text-white' : 'text-ink-4'}`} />
            </button>

            {showPortfolioDropdown && (
              <div className="absolute top-full left-0 mt-1.5 w-80 rounded-xl bg-white dark:bg-[#1E2428] border border-stone/20 dark:border-stone/10 shadow-xl p-2.5 z-40 font-serif text-xs">
                <div className="space-y-1 max-h-60 overflow-y-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPortfolioId('all');
                      setShowPortfolioDropdown(false);
                    }}
                    className={`w-full text-left p-2 rounded-lg transition-colors flex items-center justify-between cursor-pointer ${
                      selectedPortfolioId === 'all' ? 'bg-stone/15 dark:bg-white/10 font-bold' : 'hover:bg-stone/10'
                    }`}
                  >
                    <span className="text-ink dark:text-off-white">Portfolios (All)</span>
                    <span className="text-xs font-mono text-ink-4">{tasks.length} tasks</span>
                  </button>

                  {portfolios.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setSelectedPortfolioId(p.id);
                        setShowPortfolioDropdown(false);
                      }}
                      className={`w-full text-left p-2 rounded-lg transition-colors flex flex-col gap-1 cursor-pointer ${
                        selectedPortfolioId === p.id ? 'bg-stone/15 dark:bg-white/10 font-bold' : 'hover:bg-stone/10'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-xs text-ink dark:text-off-white">{p.name}</span>
                        <span className="text-[10px] font-mono font-bold text-ink-3 dark:text-slate-light">
                          {p.completionPercentage ?? 0}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-ink-4">
                        <span>{p.initiativesCount ?? 0} initiatives • {p.completionPercentage ?? 0}% completed</span>
                      </div>
                      <div className="w-full h-1 bg-stone/20 dark:bg-stone/10 rounded-full overflow-hidden mt-0.5">
                        <div
                          className="h-full bg-[#4A5D64] dark:bg-slate-light transition-all duration-300"
                          style={{ width: `${p.completionPercentage ?? 0}%` }}
                        />
                      </div>
                    </button>
                  ))}
                </div>

                {/* Add New Portfolio Inline */}
                <div className="mt-2 pt-2 border-t border-stone/20 dark:border-stone/10 flex items-center gap-1.5">
                  <input
                    type="text"
                    placeholder="Add new portfolio..."
                    value={newPortfolioName}
                    onChange={(e) => setNewPortfolioName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleCreatePortfolio();
                    }}
                    className="flex-1 bg-stone/10 dark:bg-black/20 rounded-lg px-2.5 py-1 text-xs outline-none text-ink dark:text-off-white placeholder:text-ink-4 font-sans"
                  />
                  <button
                    type="button"
                    onClick={handleCreatePortfolio}
                    disabled={isCreatingPortfolio || !newPortfolioName.trim()}
                    className="px-2.5 py-1 rounded-lg bg-[#3E4F55] hover:bg-[#2F3B40] text-white text-[11px] font-mono font-medium disabled:opacity-50 cursor-pointer transition-colors shrink-0"
                  >
                    {isCreatingPortfolio ? '...' : '+ Add'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Priority Filter */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowPriorityDropdown(!showPriorityDropdown);
                setShowPortfolioDropdown(false);
                setShowOwnerDropdown(false);
                setShowLabelDropdown(false);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono font-medium cursor-pointer shadow-2xs transition-colors ${
                selectedPriority !== 'all'
                  ? 'bg-[#3E4F55] text-white border-[#3E4F55]'
                  : 'border-stone/30 dark:border-stone/20 bg-white dark:bg-[#202528] text-ink-2 dark:text-slate-light hover:border-stone/50'
              }`}
            >
              <span className={selectedPriority !== 'all' ? 'text-white/80 uppercase text-[10px]' : 'text-ink-4 uppercase text-[10px]'}>Priority:</span>
              <span>{selectedPriority === 'all' ? 'All Priorities' : selectedPriority}</span>
              <ChevronDown className={`w-3 h-3 ml-1 ${selectedPriority !== 'all' ? 'text-white' : 'text-ink-4'}`} />
            </button>

            {showPriorityDropdown && (
              <div className="absolute top-full left-0 mt-1.5 w-48 rounded-xl bg-white dark:bg-[#1E2428] border border-stone/20 dark:border-stone/10 shadow-xl p-1.5 z-40 font-serif text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPriority('all');
                    setShowPriorityDropdown(false);
                  }}
                  className={`w-full text-left px-3 py-1.5 rounded-lg flex items-center justify-between cursor-pointer ${
                    selectedPriority === 'all' ? 'bg-stone/15 dark:bg-white/10 font-bold' : 'hover:bg-stone/10'
                  }`}
                >
                  <span>All Priorities</span>
                </button>

                {[
                  { label: 'High', color: 'bg-red-500' },
                  { label: 'Medium', color: 'bg-amber-500' },
                  { label: 'Low', color: 'bg-blue-500' },
                  { label: 'Due soon', color: 'bg-orange-500' },
                ].map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      setSelectedPriority(p.label);
                      setShowPriorityDropdown(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 rounded-lg flex items-center gap-2 cursor-pointer ${
                      selectedPriority === p.label ? 'bg-stone/15 dark:bg-white/10 font-bold' : 'hover:bg-stone/10'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${p.color}`} />
                    <span>{p.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Owner Filter */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowOwnerDropdown(!showOwnerDropdown);
                setShowPortfolioDropdown(false);
                setShowPriorityDropdown(false);
                setShowLabelDropdown(false);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono font-medium cursor-pointer shadow-2xs transition-colors ${
                selectedOwner !== 'all'
                  ? 'bg-[#3E4F55] text-white border-[#3E4F55]'
                  : 'border-stone/30 dark:border-stone/20 bg-white dark:bg-[#202528] text-ink-2 dark:text-slate-light hover:border-stone/50'
              }`}
            >
              <span className={selectedOwner !== 'all' ? 'text-white/80 uppercase text-[10px]' : 'text-ink-4 uppercase text-[10px]'}>Owner:</span>
              <span>{selectedOwner === 'all' ? 'All Owners' : selectedOwner}</span>
              <ChevronDown className={`w-3 h-3 ml-1 ${selectedOwner !== 'all' ? 'text-white' : 'text-ink-4'}`} />
            </button>

            {showOwnerDropdown && (
              <div className="absolute top-full left-0 mt-1.5 w-60 rounded-xl bg-white dark:bg-[#1E2428] border border-stone/20 dark:border-stone/10 shadow-xl p-1.5 z-40 font-serif text-xs max-h-64 overflow-y-auto">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOwner('all');
                    setShowOwnerDropdown(false);
                  }}
                  className={`w-full text-left px-3 py-1.5 rounded-lg flex items-center justify-between cursor-pointer ${
                    selectedOwner === 'all' ? 'bg-stone/15 dark:bg-white/10 font-bold' : 'hover:bg-stone/10'
                  }`}
                >
                  <span>All Owners</span>
                </button>

                {teamMembers.map((m) => (
                  <button
                    key={m.id || m.name}
                    type="button"
                    onClick={() => {
                      setSelectedOwner(m.name);
                      setShowOwnerDropdown(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 rounded-lg flex items-center gap-2 cursor-pointer ${
                      selectedOwner === m.name ? 'bg-stone/15 dark:bg-white/10 font-bold' : 'hover:bg-stone/10'
                    }`}
                  >
                    <div className="w-5 h-5 rounded-full bg-[#3E4F55] text-white text-[9px] font-bold flex items-center justify-center shrink-0">
                      {m.initials}
                    </div>
                    <div className="flex flex-col truncate">
                      <span className="truncate font-medium text-ink dark:text-off-white">{m.name}</span>
                      {m.role && <span className="text-[10px] text-ink-4 truncate">{m.role}</span>}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Label Filter */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowLabelDropdown(!showLabelDropdown);
                setShowPortfolioDropdown(false);
                setShowPriorityDropdown(false);
                setShowOwnerDropdown(false);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono font-medium cursor-pointer shadow-2xs transition-colors ${
                selectedLabel !== 'all'
                  ? 'bg-[#3E4F55] text-white border-[#3E4F55]'
                  : 'border-stone/30 dark:border-stone/20 bg-white dark:bg-[#202528] text-ink-2 dark:text-slate-light hover:border-stone/50'
              }`}
            >
              <Tag className={`w-3.5 h-3.5 ${selectedLabel !== 'all' ? 'text-white' : 'text-ink-4'}`} />
              <span className={selectedLabel !== 'all' ? 'text-white/80 uppercase text-[10px]' : 'text-ink-4 uppercase text-[10px]'}>Label:</span>
              <span>{selectedLabel === 'all' ? 'All Labels' : selectedLabel}</span>
              <ChevronDown className={`w-3 h-3 ml-1 ${selectedLabel !== 'all' ? 'text-white' : 'text-ink-4'}`} />
            </button>

            {showLabelDropdown && (
              <div className="absolute top-full left-0 mt-1.5 w-60 rounded-xl bg-white dark:bg-[#1E2428] border border-stone/20 dark:border-stone/10 shadow-xl p-2 z-40 font-serif text-xs">
                <div className="space-y-1 max-h-52 overflow-y-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedLabel('all');
                      setShowLabelDropdown(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 rounded-lg flex items-center justify-between cursor-pointer ${
                      selectedLabel === 'all' ? 'bg-stone/15 dark:bg-white/10 font-bold' : 'hover:bg-stone/10'
                    }`}
                  >
                    <span>All Labels</span>
                  </button>

                  {Array.from(
                    new Set([
                      ...labels.map((l) => l.name),
                      'UI/UX',
                      'Governance',
                      'Execution',
                      'Contract',
                      'Frontend',
                      'API',
                      'QA',
                      'Policy',
                      'Automation',
                      'Accessibility',
                    ])
                  ).map((lbl) => (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => {
                        setSelectedLabel(lbl);
                        setShowLabelDropdown(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 rounded-lg flex items-center justify-between cursor-pointer ${
                        selectedLabel === lbl ? 'bg-stone/15 dark:bg-white/10 font-bold' : 'hover:bg-stone/10'
                      }`}
                    >
                      <span>{lbl}</span>
                      <span className="text-[10px] font-mono text-ink-4">
                        {tasks.filter((t) => t.tags?.includes(lbl)).length}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Add New Label Inline */}
                <div className="mt-2 pt-2 border-t border-stone/20 dark:border-stone/10 flex items-center gap-1.5">
                  <input
                    type="text"
                    placeholder="Add new label..."
                    value={newLabelName}
                    onChange={(e) => setNewLabelName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleCreateLabel();
                    }}
                    className="flex-1 bg-stone/10 dark:bg-black/20 rounded-lg px-2.5 py-1 text-xs outline-none text-ink dark:text-off-white placeholder:text-ink-4 font-sans"
                  />
                  <button
                    type="button"
                    onClick={handleCreateLabel}
                    disabled={isCreatingLabel || !newLabelName.trim()}
                    className="px-2.5 py-1 rounded-lg bg-[#3E4F55] hover:bg-[#2F3B40] text-white text-[11px] font-mono font-medium disabled:opacity-50 cursor-pointer transition-colors shrink-0"
                  >
                    {isCreatingLabel ? '...' : '+ Add'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Row 2: Search, Sprint Scrolling, Kairos, Quick Views */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {/* Search Input */}
            <div className="relative flex items-center w-52 sm:w-60">
              <Search className="w-3.5 h-3.5 text-ink-4 absolute left-3 pointer-events-none" />
              <input
                type="text"
                placeholder="Search cards, label"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white dark:bg-[#202528] border border-stone/30 dark:border-stone/20 rounded-xl pl-8 pr-3 py-1.5 font-mono text-xs text-ink dark:text-off-white placeholder:text-ink-4/70 outline-none focus:border-[#4A5D64] transition-colors shadow-2xs"
              />
            </div>

            {/* Paging / Horizontal Board Scroll Buttons */}
            <div className="flex items-center border border-stone/30 dark:border-stone/20 rounded-xl bg-white dark:bg-[#202528] p-0.5 shadow-2xs">
              <button
                type="button"
                onClick={() => handleScrollBoard('left')}
                className="p-1 hover:bg-stone/10 rounded-lg text-ink-4 hover:text-ink cursor-pointer transition-colors"
                title="Scroll board left"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleScrollBoard('right')}
                className="p-1 hover:bg-stone/10 rounded-lg text-ink-4 hover:text-ink cursor-pointer transition-colors"
                title="Scroll board right"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Add Task Button */}
            <button
              type="button"
              onClick={() => handleAddTask('in_review')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#3E4F55] hover:bg-[#2F3B40] text-white font-mono text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
              title="Add task with slide-over"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Task</span>
            </button>
          </div>

          {/* Quick Views */}
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase text-ink-4 font-bold">
              QUICK VIEW:
            </span>

            <div className="inline-flex rounded-xl p-0.5 bg-stone/20 dark:bg-stone/10">
              {[
                { id: 'all', label: 'All Tasks' },
                { id: 'my', label: 'My Tasks' },
                { id: 'high', label: 'High Priority' },
                { id: 'due', label: 'Due Soon' },
              ].map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setQuickView(q.id as 'all' | 'my' | 'high' | 'due')}
                  className={`px-3 py-1 rounded-lg font-mono text-[11px] transition-all cursor-pointer ${
                    quickView === q.id
                      ? 'bg-[#3E4F55] text-white font-bold shadow-xs'
                      : 'text-ink-4 hover:text-ink dark:hover:text-off-white'
                  }`}
                >
                  {q.label}
                </button>
              ))}
            </div>

            <span className="font-mono text-xs text-ink-4 ml-2">
              Showing {filteredTasks.length} of {tasks.length} tasks
            </span>
          </div>
        </div>
      </div>

      {/* 2. HORIZONTALLY SCROLLABLE KANBAN BOARDS CONTAINER */}
      <div
        ref={boardScrollRef}
        className="flex-1 min-h-0 overflow-x-auto overflow-y-hidden p-6 bg-[#F8F7F2] dark:bg-[#15181A] scroll-smooth relative"
      >
        {/* Sleek Preloader Overlay while loading project tasks */}
        {showPreloader && (
          <div className="absolute inset-0 z-30 bg-[#F8F7F2]/80 dark:bg-[#15181A]/80 backdrop-blur-xs flex flex-col items-center justify-center animate-fadeIn">
            <div className="flex flex-col items-center gap-3.5 p-6 rounded-2xl bg-white/95 dark:bg-[#1E2427]/95 border border-stone/20 dark:border-stone/10 shadow-lg max-w-sm w-full mx-4 text-center">
              <div className="relative flex items-center justify-center w-12 h-12 rounded-2xl bg-[#EAE8E1]/60 dark:bg-white/5">
                <Loader2 className="w-6 h-6 text-[#3E4F55] dark:text-[#A7D180] animate-spin" />
                <span className="absolute w-2 h-2 rounded-full bg-[#3E4F55] dark:bg-[#A7D180]" />
              </div>
              <div className="space-y-1">
                <div className="font-serif text-sm font-bold text-ink dark:text-off-white">
                  Loading {selectedProjectName || 'Project'} Tasks
                </div>
                <p className="font-mono text-[11px] text-ink-4">
                  Preparing Kanban board, active sprints &amp; initiatives...
                </p>
              </div>
              <div className="w-full h-1 bg-stone/20 dark:bg-stone/10 rounded-full overflow-hidden">
                <div className="h-full bg-[#3E4F55] dark:bg-[#A7D180] rounded-full animate-pulse w-3/4" />
              </div>
            </div>
          </div>
        )}

        <div className="flex gap-4 h-full min-w-max items-stretch pb-2">
          {columns.map((col) => {
            const columnTasks = filteredTasks.filter((t) => t.status === col.id);
            const isDragOver = dragOverColumnId === col.id;

            return (
              <div
                key={col.id}
                onDragOver={(e) => handleDragOver(e, col.id)}
                onDragLeave={(e) => handleDragLeave(e, col.id)}
                onDrop={(e) => handleDrop(e, col.id)}
                className={`w-80 min-w-[320px] flex flex-col h-full rounded-2xl border transition-all duration-200 overflow-hidden ${
                  isDragOver
                    ? 'border-2 border-dashed border-[#3E4F55] bg-[#E5ECEF]/90 dark:bg-[#20272B] ring-2 ring-[#3E4F55]/20 shadow-md'
                    : 'border-stone/30 dark:border-stone/15 bg-[#EFECE5]/80 dark:bg-[#1B2023]'
                }`}
              >
                {/* Column Header */}
                <div className="p-3.5 pb-2.5 flex items-center justify-between border-b border-stone/20 dark:border-stone/10 bg-white/60 dark:bg-white/5 shrink-0">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${col.dotColor}`} />
                    <span className="font-serif text-sm font-bold text-ink dark:text-off-white">
                      {col.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-stone/20 dark:bg-stone/10 font-mono text-xs font-semibold text-ink-4">
                      {columnTasks.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAddTask(col.id)}
                      className="p-1 rounded-lg hover:bg-stone/20 text-ink-4 hover:text-ink cursor-pointer transition-colors"
                      title="Add task"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Task Cards List (Draggable Cards with vertical scrolling inside column) */}
                <div className="flex-1 overflow-y-auto p-3 space-y-3 min-h-0">
                  {/* Drop Placeholder if dragging over empty column */}
                  {isDragOver && columnTasks.length === 0 && (
                    <div className="py-8 border-2 border-dashed border-[#3E4F55]/40 rounded-xl text-center font-mono text-xs text-[#3E4F55] dark:text-slate-light animate-pulse bg-white/40 dark:bg-white/5">
                      + Drop task here
                    </div>
                  )}

                  {columnTasks.map((task) => {
                    const isBeingDragged = draggedTaskId === task.id;

                    return (
                      <div
                        key={task.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task.id)}
                        onDragEnd={handleDragEnd}
                        onClick={() => {
                          if (isBeingDragged) return;
                          setSelectedSlideOverTask(task);
                          setIsSlideOverOpen(true);
                        }}
                        className={`bg-white dark:bg-[#1E2427] rounded-xl p-3.5 border transition-all cursor-pointer group space-y-2.5 ${
                          isBeingDragged
                            ? 'opacity-40 border-2 border-dashed border-[#3E4F55] scale-95 shadow-inner'
                            : 'border-stone/20 dark:border-stone/10 shadow-2xs hover:border-stone/40 dark:hover:border-stone/30 hover:shadow-xs'
                        }`}
                      >
                        {/* Card Header: Drag Handle, Ticket ID, Project, Priority, Due Alert */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <GripVertical className="w-3.5 h-3.5 text-stone/40 group-hover:text-ink-4 transition-colors shrink-0" />
                            <span className="font-mono text-xs font-bold text-ink dark:text-off-white">
                              {task.ticketId}
                            </span>
                            <span className="font-serif text-[10.5px] text-ink-4 px-1.5 py-0.5 rounded-md bg-stone/10 dark:bg-stone/5">
                              {task.project}
                            </span>
                          </div>

                          <div className="flex items-center gap-1">
                            {task.dueAlert && (
                              <span className="flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[9px] font-bold uppercase bg-[#F7EBEB] text-[#D94F4F]">
                                <AlertTriangle className="w-2.5 h-2.5" />
                                <span>{task.dueAlert}</span>
                              </span>
                            )}

                            {task.priority && (
                              <span
                                className={`px-1.5 py-0.5 rounded-md font-mono text-[9px] font-bold uppercase ${
                                  task.priority === 'HIGH' || task.priority === 'P0'
                                    ? 'bg-red-500/15 text-red-600 dark:text-red-400'
                                    : 'bg-stone/20 text-ink-2 dark:text-slate-light'
                                }`}
                              >
                                {task.priority}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Card Title */}
                        <h4 className="font-serif text-sm font-semibold text-ink dark:text-off-white leading-snug group-hover:text-olive transition-colors">
                          {task.title}
                        </h4>

                        {/* Tags */}
                        {task.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {task.tags.map((tag) => (
                              <span
                                key={tag}
                                className="font-mono text-[10px] px-2 py-0.5 rounded-md bg-[#FAF9F5] dark:bg-[#262C2F] text-ink-4 border border-stone/20 dark:border-stone/10"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* AI or Review Note if present */}
                        {task.aiNote && (
                          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#FAF9F0] dark:bg-[#252A24] border border-[#E5E0C2] dark:border-[#38432F] font-mono text-[11px] text-[#8F8137] dark:text-[#D1BE5C]">
                            <Sparkles className="w-3 h-3 shrink-0" />
                            <span>{task.aiNote}</span>
                          </div>
                        )}

                        {task.humanReviewNote && (
                          <div className="font-mono text-[10.5px] text-[#C89B3F] font-medium">
                            {task.humanReviewNote}
                          </div>
                        )}

                        {/* Card Footer: Due Date & Assignee */}
                        <div className="pt-2 border-t border-stone/15 dark:border-stone/10 flex items-center justify-between font-mono text-xs text-ink-4">
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-ink-4/70" />
                            <span className="text-[11px]">{task.dueDate || 'Sprint 12'}</span>
                          </div>

                          {task.assigneeInitials && (
                            <div className="w-5 h-5 rounded-full bg-slate-dark text-white flex items-center justify-center font-mono text-[9px] font-bold">
                              {task.assigneeInitials}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {/* Add task button in column */}
                  <button
                    type="button"
                    onClick={() => handleAddTask(col.id)}
                    className="w-full py-2 border border-dashed border-stone/40 dark:border-stone/20 rounded-xl font-mono text-xs text-ink-4 hover:text-ink dark:hover:text-off-white hover:border-stone/60 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add task</span>
                  </button>
                </div>
              </div>
            );
          })}

          {/* 3. DASHED EMPTY STATUS BOARD (Used to create a new status board) */}
          <div className="w-80 min-w-[320px] shrink-0 h-full flex flex-col">
            {!isCreatingColumn ? (
              <div
                onClick={() => setIsCreatingColumn(true)}
                className="flex-1 rounded-2xl border-2 border-dashed border-stone/35 dark:border-stone/25 bg-white/40 dark:bg-white/5 hover:border-[#3E4F55] hover:bg-white/70 dark:hover:bg-[#1E2427]/60 transition-all flex flex-col items-center justify-center p-6 text-center cursor-pointer group shadow-2xs"
                title="Create a new status board"
              >
                <div className="w-14 h-14 rounded-2xl border-2 border-dashed border-stone/40 dark:border-stone/30 group-hover:border-[#3E4F55] group-hover:bg-[#3E4F55] group-hover:text-white flex items-center justify-center text-ink-3 dark:text-off-white transition-all shadow-2xs mb-3.5 group-hover:scale-105">
                  <Plus className="w-7 h-7" />
                </div>
                <h4 className="font-serif text-sm font-bold text-ink dark:text-off-white group-hover:text-[#3E4F55] dark:group-hover:text-white transition-colors">
                  Add Status Board
                </h4>
                <p className="font-serif text-xs text-ink-4 mt-1 max-w-[200px]">
                  Create a new status board stage for this sprint
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleCreateColumn}
                className="flex-1 rounded-2xl border-2 border-dashed border-[#3E4F55] bg-white dark:bg-[#1A1F22] p-5 flex flex-col justify-between shadow-2xs animate-fadeIn"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-stone/20">
                    <h4 className="font-serif text-sm font-bold text-ink dark:text-off-white">
                      New Status Board
                    </h4>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCreatingColumn(false);
                        setNewColumnName('');
                      }}
                      className="text-ink-4 hover:text-ink text-xs font-mono cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-mono text-[10px] uppercase font-bold text-ink-4">
                      Board Status Name
                    </label>
                    <input
                      type="text"
                      autoFocus
                      placeholder="e.g. QA Testing, Deployed"
                      value={newColumnName}
                      onChange={(e) => setNewColumnName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone/30 dark:border-stone/20 bg-[#FAF9F5] dark:bg-[#202528] font-serif text-xs text-ink dark:text-off-white placeholder:text-ink-4/60 focus:outline-none focus:border-[#3E4F55]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-mono text-[10px] uppercase font-bold text-ink-4">
                      Status Color Dot
                    </label>
                    <div className="flex items-center gap-2">
                      {colorOptions.map((opt) => (
                        <button
                          key={opt.color}
                          type="button"
                          onClick={() => setNewColumnColor(opt.color)}
                          className={`w-6 h-6 rounded-full ${opt.color} transition-all cursor-pointer ${
                            newColumnColor === opt.color
                              ? 'ring-2 ring-offset-2 ring-[#3E4F55] scale-110'
                              : 'opacity-70 hover:opacity-100'
                          }`}
                          title={opt.label}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-4">
                  <button
                    type="submit"
                    className="flex-1 py-2 rounded-xl bg-[#3E4F55] hover:bg-[#2F3B40] text-white font-serif text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                  >
                    Create Board
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreatingColumn(false);
                      setNewColumnName('');
                    }}
                    className="px-3 py-2 rounded-xl border border-stone/30 dark:border-stone/20 text-ink dark:text-off-white font-serif text-xs font-medium hover:bg-stone/10 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Re-expand Agent Pane Tab (Visible when Wide Board is active) */}
      {isWideBoard && onToggleWideBoard && (
        <button
          type="button"
          onClick={onToggleWideBoard}
          className="absolute top-1/2 -translate-y-1/2 right-0 z-20 flex items-center gap-1.5 px-2 py-3 rounded-l-xl bg-[#3E4F55] text-white font-mono text-xs shadow-md hover:bg-[#2F3B40] transition-all cursor-pointer group"
          title="Expand Kairos Agent Pane"
        >
          <ChevronLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
          <span className="[writing-mode:vertical-lr] rotate-180 text-[10px] tracking-wider uppercase font-semibold">
            Agent Pane
          </span>
        </button>
      )}

      {/* Task Slide-Over Drawer */}
      <TaskSlideOver
        isOpen={isSlideOverOpen}
        onClose={() => setIsSlideOverOpen(false)}
        task={selectedSlideOverTask}
        portfolios={portfolios}
        labels={labels}
        teamMembers={teamMembers}
        onAddPortfolio={(newP) => setPortfolios((prev) => [...prev, newP])}
        onAddLabel={(newL) => setLabels((prev) => [...prev, newL])}
        onSave={handleSaveTask}
        onDelete={handleDeleteTask}
        onApproveCheckpoint={handleApproveCheckpoint}
      />
    </div>
  );
}
