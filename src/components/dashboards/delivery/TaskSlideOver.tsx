'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Maximize2,
  Minimize2,
  Check,
  Calendar,
  Flame,
  FileText,
  Share2,
  ExternalLink,
  Link2,
  ShieldCheck,
  Plus,
  MessageSquare,
  Send,
  ChevronDown,
  Bot,
  Sparkles,
  Paperclip,
  Trash2,
  User,
  CheckCircle2,
  Briefcase,
  Tag,
} from 'lucide-react';
import {
  TaskCard,
  TaskCriteria,
  TaskPredecessor,
  TaskArtifact,
  TaskSubtask,
  TaskComment,
  DeliveryPortfolio,
  DeliveryLabel,
  DeliveryTeamMember,
} from './types';
import { toast } from '@/lib/toast';
import { createDeliveryPortfolio, createDeliveryLabel } from '@/lib/deliveryApi';

interface TaskSlideOverProps {
  isOpen: boolean;
  onClose: () => void;
  task: TaskCard | null;
  portfolios?: DeliveryPortfolio[];
  labels?: DeliveryLabel[];
  teamMembers?: DeliveryTeamMember[];
  onSave: (updatedTask: TaskCard) => void;
  onDelete?: (taskId: string) => void;
  onApproveCheckpoint?: (taskId: string) => void;
  onAddPortfolio?: (newPortfolio: DeliveryPortfolio) => void;
  onAddLabel?: (newLabel: DeliveryLabel) => void;
}

export function TaskSlideOver({
  isOpen,
  onClose,
  task,
  portfolios = [],
  labels = [],
  teamMembers = [],
  onSave,
  onDelete,
  onApproveCheckpoint,
  onAddPortfolio,
  onAddLabel,
}: TaskSlideOverProps) {
  // Size control: 'standard' (max-w-2xl), 'wide' (max-w-4xl), 'max' (max-w-6xl)
  const [paneWidth, setPaneWidth] = useState<'standard' | 'wide' | 'max'>('wide');
  const [isMaximized, setIsMaximized] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState<string>('In Review');
  const [priority, setPriority] = useState<string>('Medium');
  const [assignee, setAssignee] = useState({ name: 'Valerie', initials: 'VW', id: '' });
  const [portfolioId, setPortfolioId] = useState<string>('enterprise-os');
  const [portfolioName, setPortfolioName] = useState<string>('Enterprise OS & Internal Systems');
  const [tags, setTags] = useState<string[]>([]);
  const [dueDate, setDueDate] = useState('05/08/2026');
  const [objective, setObjective] = useState(
    'Define work contract, execution criteria, and attached evidence.'
  );
  const [criteria, setCriteria] = useState<TaskCriteria[]>([
    { id: '1', text: 'Implementation criteria met per project design system' },
    { id: '2', text: 'Verification evidence attached and reviewed by delivery lead' },
  ]);
  const [predecessors, setPredecessors] = useState<TaskPredecessor[]>([]);
  const [artifacts, setArtifacts] = useState<TaskArtifact[]>([]);
  const [subtasks, setSubtasks] = useState<TaskSubtask[]>([
    { id: '1', title: 'Prepare execution outline', completed: false },
    { id: '2', title: 'Run Kairos verification check', completed: false },
  ]);
  const [comments, setComments] = useState<TaskComment[]>([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [isCheckpointApproved, setIsCheckpointApproved] = useState(false);
  const [isMarkedComplete, setIsMarkedComplete] = useState(false);

  // Inline adding states
  const [isAddingCriteria, setIsAddingCriteria] = useState(false);
  const [newCriteriaText, setNewCriteriaText] = useState('');
  const [isAddingSubtask, setIsAddingSubtask] = useState(false);
  const [newSubtaskText, setNewSubtaskText] = useState('');
  const [isAddingPredecessor, setIsAddingPredecessor] = useState(false);
  const [newPredecessorTitle, setNewPredecessorTitle] = useState('');
  const [isLinkingArtifact, setIsLinkingArtifact] = useState(false);
  const [newArtifactName, setNewArtifactName] = useState('');

  // Dropdown states
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showPriorityDropdown, setShowPriorityDropdown] = useState(false);
  const [showAssigneeDropdown, setShowAssigneeDropdown] = useState(false);
  const [showPortfolioDropdown, setShowPortfolioDropdown] = useState(false);
  const [newPortfolioName, setNewPortfolioName] = useState('');
  const [isCreatingPortfolio, setIsCreatingPortfolio] = useState(false);
  const [showTagDropdown, setShowTagDropdown] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');

  const titleInputRef = useRef<HTMLTextAreaElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Default fallback portfolios
  const defaultPortfolios: DeliveryPortfolio[] = [
    {
      id: 'enterprise-os',
      name: 'Enterprise OS & Internal Systems',
      initiativesCount: 4,
      completionPercentage: 64,
    },
    {
      id: 'client-ecosystems',
      name: 'Client Ecosystems & Products',
      initiativesCount: 4,
      completionPercentage: 58,
    },
    {
      id: 'investor-governance',
      name: 'Investor & Leadership Governance',
      initiativesCount: 2,
      completionPercentage: 70,
    },
  ];

  const availablePortfolios = portfolios.length > 0 ? portfolios : defaultPortfolios;

  // Default fallback personas
  const defaultTeamMembers: DeliveryTeamMember[] = [
    { id: 'tm-valerie', name: 'Valerie Wilcox', initials: 'VW', role: 'Delivery Lead', status: 'Reviewing' },
    { id: 'tm-precious', name: 'Precious Onwukwe', initials: 'PO', role: 'Staff Engineer', status: 'In Sprint 12' },
    { id: 'tm-mayah', name: 'Mayah Sinclair', initials: 'MS', role: 'Product Designer', status: 'Online' },
    { id: 'tm-george', name: 'George Stavros', initials: 'GS', role: 'Systems Engineer', status: 'Active' },
    { id: 'tm-kairos', name: 'Kairos AI', initials: 'KI', role: 'Autonomous Agent', status: 'Monitoring' },
  ];

  const availableTeamMembers = teamMembers.length > 0 ? teamMembers : defaultTeamMembers;

  // Sync state whenever task changes or slide-over opens
  useEffect(() => {
    if (task) {
      setTitle(task.title || '');
      setStatus(
        task.status === 'in_review'
          ? 'In Review'
          : task.status === 'in_progress'
          ? 'In Progress'
          : task.status === 'todo'
          ? 'Todo'
          : task.status === 'done'
          ? 'Done'
          : task.status || 'In Review'
      );
      if (task.priority) {
        if (task.priority === 'HIGH' || task.priority === 'P0' || task.priority === 'High') {
          setPriority('High');
        } else if (task.priority === 'LOW' || task.priority === 'Low') {
          setPriority('Low');
        } else if (task.priority === 'Due soon' || task.dueAlert?.toLowerCase().includes('due soon')) {
          setPriority('Due soon');
        } else {
          setPriority('Medium');
        }
      } else {
        setPriority('Medium');
      }

      setAssignee({
        name: task.assigneeName || 'Valerie',
        initials: task.assigneeInitials || 'VW',
        id: task.assigneeId || '',
      });
      setPortfolioId(task.portfolioId || 'enterprise-os');
      setPortfolioName(
        task.portfolioName ||
          availablePortfolios.find((p) => p.id === task.portfolioId)?.name ||
          'Enterprise OS & Internal Systems'
      );
      setTags(task.tags || []);
      setDueDate(task.dueDate || '05/08/2026');
      setObjective(
        task.objective ||
          'Define work contract, execution criteria, and attached evidence.'
      );
      setCriteria(
        task.acceptanceCriteria && task.acceptanceCriteria.length > 0
          ? task.acceptanceCriteria
          : [
              {
                id: '1',
                text: 'Implementation criteria met per project design system',
              },
              {
                id: '2',
                text: 'Verification evidence attached and reviewed by delivery lead',
              },
            ]
      );
      setPredecessors(task.predecessors || []);
      setArtifacts(task.artifacts || []);
      setSubtasks(
        task.subtasks && task.subtasks.length > 0
          ? task.subtasks
          : [
              { id: '1', title: 'Prepare execution outline', completed: false },
              { id: '2', title: 'Run Kairos verification check', completed: false },
            ]
      );
      setComments(task.comments || []);
      setIsCheckpointApproved(!!task.isCheckpointApproved);
      setIsMarkedComplete(task.status === 'done');
    }

    if (isOpen && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [task, isOpen]);

  // Focus on title input when drawer opens if empty
  useEffect(() => {
    if (isOpen && !task?.title && titleInputRef.current) {
      setTimeout(() => {
        titleInputRef.current?.focus();
      }, 150);
    }
    if (isOpen && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [isOpen, task]);

  // Keyboard navigation: Escape key closes drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !task) return null;

  // Save changes back to parent
  const handleSaveAll = (overrides?: Partial<TaskCard>) => {
    const updated: TaskCard = {
      ...task,
      title: title || 'Untitled Task',
      status: overrides?.status !== undefined ? overrides.status : status.toLowerCase().replace(' ', '_'),
      priority: (overrides?.priority as any) || priority,
      assigneeName: assignee.name,
      assigneeInitials: assignee.initials,
      assigneeId: assignee.id,
      portfolioId,
      portfolioName,
      tags,
      dueDate,
      objective,
      acceptanceCriteria: criteria,
      predecessors,
      artifacts,
      subtasks,
      comments,
      isCheckpointApproved:
        overrides?.isCheckpointApproved !== undefined
          ? overrides.isCheckpointApproved
          : isCheckpointApproved,
      ...overrides,
    };
    onSave(updated);
  };

  // Create new portfolio inline
  const handleCreatePortfolio = async () => {
    if (!newPortfolioName.trim()) return;
    setIsCreatingPortfolio(true);
    try {
      const created = await createDeliveryPortfolio({ name: newPortfolioName.trim() });
      setPortfolioId(created.id);
      setPortfolioName(created.name);
      onAddPortfolio?.(created);
      setNewPortfolioName('');
      setShowPortfolioDropdown(false);
      toast.success('Portfolio Created', `"${created.name}" added and assigned to task.`);
    } catch (err: any) {
      console.error(err);
      toast.error('Failed to create portfolio', err.message || 'Error creating portfolio');
    } finally {
      setIsCreatingPortfolio(false);
    }
  };

  // Add tag
  const handleAddTag = async (tagToAdd?: string) => {
    const tagName = (tagToAdd || newTagInput).trim();
    if (!tagName) return;
    if (tags.includes(tagName)) {
      setNewTagInput('');
      setShowTagDropdown(false);
      return;
    }
    const updatedTags = [...tags, tagName];
    setTags(updatedTags);
    setNewTagInput('');
    setShowTagDropdown(false);

    try {
      const created = await createDeliveryLabel(tagName);
      onAddLabel?.(created);
    } catch {
      // Ignored
    }
  };

  // Remove tag
  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  // Toggle Mark Complete
  const handleToggleComplete = () => {
    const newDoneState = !isMarkedComplete;
    setIsMarkedComplete(newDoneState);
    const newStatus = newDoneState ? 'Done' : 'In Review';
    setStatus(newStatus);
    if (newDoneState) {
      setIsCheckpointApproved(true);
      toast.success(
        'Task Marked Complete',
        `${task.ticketId} has passed execution criteria and moved to Done.`
      );
    } else {
      toast.info('Task Reopened', `${task.ticketId} status reverted to In Review.`);
    }
    handleSaveAll({
      status: newDoneState ? 'done' : 'in_review',
      isCheckpointApproved: newDoneState,
    });
  };

  // Approve Checkpoint
  const handleApprove = () => {
    setIsCheckpointApproved(true);
    if (onApproveCheckpoint) {
      onApproveCheckpoint(task.id);
    }
    toast.success(
      'Human Checkpoint Approved',
      `Sign-off confirmed by ${assignee.name} Wilcox for ${task.ticketId}.`
    );
    handleSaveAll({ isCheckpointApproved: true });
  };

  // Kairos AI Action (bot button)
  const handleKairosEnrich = () => {
    toast.info(
      'Kairos Agent Activated',
      'Synthesizing objective, acceptance criteria, and QA requirements...'
    );
    setTimeout(() => {
      if (!title) {
        setTitle('Implement telemetry event stream and verification gates');
      }
      setObjective(
        'Establish deterministic execution contract with attached evidence, contract validation, and human sign-off checkpoint.'
      );
      setCriteria([
        {
          id: 'k1',
          text: 'Telemetry stream conforms to Kaizen design system telemetry contract',
        },
        {
          id: 'k2',
          text: 'Automated verification evidence bundle generated with confidence > 85%',
        },
        {
          id: 'k3',
          text: 'Peer delivery lead sign-off confirmed before sprint close',
        },
      ]);
      setSubtasks([
        { id: 'ks1', title: 'Prepare execution outline and API spec', completed: true },
        { id: 'ks2', title: 'Run Kairos automated verification check', completed: true },
        { id: 'ks3', title: 'Verify staging integration and telemetry logs', completed: false },
      ]);
      toast.success('Kairos Synthesized Plan', 'Task contract and acceptance criteria updated.');
    }, 600);
  };

  // Add Acceptance Criteria
  const handleAddCriteria = () => {
    if (!newCriteriaText.trim()) return;
    const newItem: TaskCriteria = {
      id: Date.now().toString(),
      text: newCriteriaText.trim(),
    };
    setCriteria((prev) => [...prev, newItem]);
    setNewCriteriaText('');
    setIsAddingCriteria(false);
    toast.success('Criteria Added', 'Acceptance criterion registered under Kairos governance.');
  };

  // Add Subtask
  const handleAddSubtask = () => {
    if (!newSubtaskText.trim()) return;
    const newSub: TaskSubtask = {
      id: Date.now().toString(),
      title: newSubtaskText.trim(),
      completed: false,
    };
    setSubtasks((prev) => [...prev, newSub]);
    setNewSubtaskText('');
    setIsAddingSubtask(false);
  };

  // Toggle Subtask
  const handleToggleSubtask = (subId: string) => {
    setSubtasks((prev) =>
      prev.map((s) => (s.id === subId ? { ...s, completed: !s.completed } : s))
    );
  };

  // Add Predecessor
  const handleAddPredecessor = () => {
    if (!newPredecessorTitle.trim()) return;
    const newPred: TaskPredecessor = {
      id: Date.now().toString(),
      ticketId: `PAI-DEL-0${Math.floor(Math.random() * 20 + 1)}`,
      title: newPredecessorTitle.trim(),
      status: 'In Progress',
    };
    setPredecessors((prev) => [...prev, newPred]);
    setNewPredecessorTitle('');
    setIsAddingPredecessor(false);
    toast.success('Predecessor Linked', `${newPred.ticketId} added as blocker dependency.`);
  };

  // Link Artifact
  const handleLinkArtifact = () => {
    if (!newArtifactName.trim()) return;
    const newArt: TaskArtifact = {
      id: Date.now().toString(),
      name: newArtifactName.trim(),
      type: 'document',
      date: 'Just now',
    };
    setArtifacts((prev) => [...prev, newArt]);
    setNewArtifactName('');
    setIsLinkingArtifact(false);
    toast.success('Artifact Linked', `"${newArt.name}" attached to task evidence.`);
  };

  // Add Comment
  const handleAddComment = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newCommentText.trim()) return;
    const newComment: TaskComment = {
      id: Date.now().toString(),
      author: `${assignee.name} Wilcox`,
      authorInitials: assignee.initials,
      text: newCommentText.trim(),
      timestamp: 'Just now',
    };
    setComments((prev) => [...prev, newComment]);
    setNewCommentText('');
    toast.success('Note Logged', 'Activity update added to task timeline.');
  };

  // Quick Action Buttons
  const handleAddEvidence = () => {
    setIsLinkingArtifact(true);
  };

  const handleShareTask = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard?.writeText(
        `${window.location.origin}/dashboard/admin/delivery?task=${task.ticketId}`
      );
      toast.info('Link Copied', `Direct link to ${task.ticketId} copied to clipboard.`);
    }
  };

  const handleOpenReview = () => {
    toast.info(
      'Review Environment',
      `Opening QA evidence review for ${task.ticketId} (Confidence 86%).`
    );
  };

  // Drawer Width Class
  const getDrawerWidthClass = () => {
    if (isMaximized) return 'w-full max-w-full';
    if (paneWidth === 'standard') return 'w-full max-w-2xl';
    if (paneWidth === 'max') return 'w-full max-w-6xl';
    return 'w-full max-w-4xl'; // Default: Wide (matching screenshot)
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden select-none">
      {/* 1. Backdrop */}
      <div
        onClick={() => {
          handleSaveAll();
          onClose();
        }}
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px] transition-opacity duration-200 cursor-pointer"
        aria-hidden="true"
      />

      {/* 2. Slide-Over Panel */}
      <div
        className={`fixed inset-y-0 right-0 ${getDrawerWidthClass()} bg-[#FFFFFF] dark:bg-[#1A1F22] shadow-2xl flex flex-col transition-all duration-300 ease-out border-l border-stone/20 dark:border-stone/10 z-10`}
      >
        {/* TOP HEADER */}
        <div className="px-6 py-4 flex items-center justify-between border-b border-stone/20 dark:border-stone/10 bg-white dark:bg-[#1A1F22] shrink-0">
          {/* Left: Close button, Ticket ID, Project Pill */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                handleSaveAll();
                onClose();
              }}
              className="p-1 rounded-lg hover:bg-stone/10 text-ink-3 dark:text-slate-light hover:text-ink cursor-pointer transition-colors"
              title="Close drawer (Esc)"
            >
              <X className="w-5 h-5 text-ink-4 hover:text-ink dark:hover:text-off-white" />
            </button>

            <span className="font-mono text-sm font-bold tracking-wide text-[#232A2E] dark:text-off-white">
              {task.ticketId}
            </span>

            <span className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#E8E6CE] text-[#69652A] dark:bg-[#343A27] dark:text-[#D1C987]">
              {task.project || 'Kaizen.os'}
            </span>
          </div>

          {/* Right: Width switchers, Maximize icon, Mark complete button */}
          <div className="flex items-center gap-2.5">
            {/* Segmented Width Switcher */}
            <div className="bg-[#EFEFEA] dark:bg-[#252B2E] p-0.5 rounded-lg flex items-center text-xs font-mono text-[#5A656B]">
              <button
                type="button"
                onClick={() => {
                  setPaneWidth('standard');
                  setIsMaximized(false);
                }}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                  paneWidth === 'standard' && !isMaximized
                    ? 'bg-white dark:bg-[#1E2427] text-[#2B353A] dark:text-off-white font-semibold shadow-xs'
                    : 'text-[#7A868C] hover:text-[#2B353A] dark:hover:text-off-white'
                }`}
              >
                Standard
              </button>
              <button
                type="button"
                onClick={() => {
                  setPaneWidth('wide');
                  setIsMaximized(false);
                }}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                  paneWidth === 'wide' && !isMaximized
                    ? 'bg-white dark:bg-[#1E2427] text-[#2B353A] dark:text-off-white font-semibold shadow-xs'
                    : 'text-[#7A868C] hover:text-[#2B353A] dark:hover:text-off-white'
                }`}
              >
                Wide
              </button>
              <button
                type="button"
                onClick={() => {
                  setPaneWidth('max');
                  setIsMaximized(false);
                }}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                  paneWidth === 'max' && !isMaximized
                    ? 'bg-white dark:bg-[#1E2427] text-[#2B353A] dark:text-off-white font-semibold shadow-xs'
                    : 'text-[#7A868C] hover:text-[#2B353A] dark:hover:text-off-white'
                }`}
              >
                Max
              </button>
            </div>

            {/* Maximize Toggle Button */}
            <button
              type="button"
              onClick={() => setIsMaximized(!isMaximized)}
              className="p-1.5 rounded-lg hover:bg-stone/10 text-[#5A656B] dark:text-slate-light hover:text-ink cursor-pointer transition-colors"
              title={isMaximized ? 'Restore width' : 'Maximize slide-over'}
            >
              {isMaximized ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>

            {/* Mark Complete CTA Button */}
            <button
              type="button"
              onClick={handleToggleComplete}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-xs font-semibold transition-all cursor-pointer ${
                isMarkedComplete
                  ? 'bg-[#2E6B30] text-white shadow-xs'
                  : 'bg-[#E5F2E5] text-[#2E6B30] border border-[#CDE5CD] hover:bg-[#D7EED7]'
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              <span>{isMarkedComplete ? 'Completed' : 'Mark complete'}</span>
            </button>
          </div>
        </div>

        {/* SCROLLABLE BODY CONTENT */}
        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto p-6 space-y-5 bg-[#FFFFFF] dark:bg-[#1A1F22]">
          {/* 1. TITLE & KAIROS AI PROMPT INPUT CONTAINER */}
          <div className="relative border border-stone/30 dark:border-stone/20 rounded-xl p-3 bg-white dark:bg-[#1E2427] shadow-2xs transition-all focus-within:border-stone/60">
            <textarea
              ref={titleInputRef}
              rows={2}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done? Or describe task for Kairos..."
              className="w-full pr-10 resize-none font-serif text-sm font-semibold text-ink dark:text-off-white placeholder:text-stone/50 bg-transparent outline-none leading-relaxed"
            />

            {/* Kairos green bot button at bottom-right */}
            <button
              type="button"
              onClick={handleKairosEnrich}
              className="absolute bottom-2.5 right-2.5 p-1.5 rounded-lg bg-[#2E7D32] hover:bg-[#256628] text-white shadow-xs transition-transform active:scale-90 cursor-pointer"
              title="Ask Kairos AI to draft objective, criteria & subtasks"
            >
              <Bot className="w-4 h-4" />
            </button>
          </div>

          {/* 2. 4-COLUMN METADATA GRID */}
          <div className="bg-[#FAF9F5] dark:bg-[#202528] p-3.5 rounded-xl border border-stone/20 dark:border-stone/10 grid grid-cols-2 md:grid-cols-4 gap-3">
            {/* Status Field */}
            <div className="relative">
              <span className="block font-mono text-[10px] uppercase font-bold text-ink-4 tracking-wider mb-1">
                STATUS
              </span>
              <button
                type="button"
                onClick={() => {
                  setShowStatusDropdown(!showStatusDropdown);
                  setShowPriorityDropdown(false);
                  setShowAssigneeDropdown(false);
                }}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg border border-stone/20 dark:border-stone/10 bg-white dark:bg-[#181C1E] text-xs font-medium text-ink dark:text-off-white hover:border-stone/40 cursor-pointer"
              >
                <span>{status}</span>
                <ChevronDown className="w-3.5 h-3.5 text-ink-4" />
              </button>

              {showStatusDropdown && (
                <div className="absolute top-full left-0 mt-1 w-full bg-white dark:bg-[#1E2427] border border-stone/20 dark:border-stone/10 rounded-lg shadow-lg py-1 z-30 font-serif text-xs">
                  {['In Review', 'Todo', 'In Progress', 'Done', 'Blocked'].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setStatus(s);
                        setShowStatusDropdown(false);
                        if (s === 'Done') setIsMarkedComplete(true);
                        else setIsMarkedComplete(false);
                      }}
                      className="w-full text-left px-3 py-1.5 hover:bg-stone/10 text-ink dark:text-off-white"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Priority Field */}
            <div className="relative">
              <span className="block font-mono text-[10px] uppercase font-bold text-ink-4 tracking-wider mb-1">
                PRIORITY
              </span>
              <button
                type="button"
                onClick={() => {
                  setShowPriorityDropdown(!showPriorityDropdown);
                  setShowStatusDropdown(false);
                  setShowAssigneeDropdown(false);
                  setShowPortfolioDropdown(false);
                  setShowTagDropdown(false);
                }}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg border border-stone/20 dark:border-stone/10 bg-white dark:bg-[#181C1E] text-xs font-medium text-ink dark:text-off-white hover:border-stone/40 cursor-pointer"
              >
                <div className="flex items-center gap-1.5 truncate">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      priority === 'High'
                        ? 'bg-red-500'
                        : priority === 'Due soon'
                        ? 'bg-orange-500'
                        : priority === 'Low'
                        ? 'bg-blue-500'
                        : 'bg-amber-500'
                    }`}
                  />
                  <span className="truncate">{priority}</span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-ink-4 shrink-0" />
              </button>

              {showPriorityDropdown && (
                <div className="absolute top-full left-0 mt-1 w-full bg-white dark:bg-[#1E2427] border border-stone/20 dark:border-stone/10 rounded-lg shadow-lg py-1 z-30 font-serif text-xs">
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
                        setPriority(p.label);
                        setShowPriorityDropdown(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-stone/10 text-left text-ink dark:text-off-white"
                    >
                      <span className={`w-2 h-2 rounded-full ${p.color}`} />
                      <span>{p.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Assignee Field */}
            <div className="relative">
              <span className="block font-mono text-[10px] uppercase font-bold text-ink-4 tracking-wider mb-1">
                ASSIGNEE
              </span>
              <button
                type="button"
                onClick={() => {
                  setShowAssigneeDropdown(!showAssigneeDropdown);
                  setShowStatusDropdown(false);
                  setShowPriorityDropdown(false);
                  setShowPortfolioDropdown(false);
                  setShowTagDropdown(false);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-stone/20 dark:border-stone/10 bg-white dark:bg-[#181C1E] text-xs font-medium text-ink dark:text-off-white hover:border-stone/40 cursor-pointer"
              >
                <div className="w-5 h-5 rounded-full bg-[#D2C899] text-[#554D20] text-[9.5px] font-mono font-bold flex items-center justify-center shrink-0">
                  {assignee.initials}
                </div>
                <span className="truncate">{assignee.name}</span>
              </button>

              {showAssigneeDropdown && (
                <div className="absolute top-full left-0 mt-1 w-56 bg-white dark:bg-[#1E2427] border border-stone/20 dark:border-stone/10 rounded-lg shadow-lg py-1 z-30 font-serif text-xs max-h-60 overflow-y-auto">
                  {availableTeamMembers.map((a) => (
                    <button
                      key={a.id || a.name}
                      type="button"
                      onClick={() => {
                        setAssignee({ name: a.name, initials: a.initials, id: a.id });
                        setShowAssigneeDropdown(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-stone/10 text-left text-ink dark:text-off-white"
                    >
                      <div className="w-4 h-4 rounded-full bg-stone/20 text-ink-3 text-[9px] font-mono font-bold flex items-center justify-center shrink-0">
                        {a.initials}
                      </div>
                      <div className="flex flex-col truncate">
                        <span className="truncate font-medium">{a.name}</span>
                        {a.role && <span className="text-[10px] text-ink-4 truncate">{a.role}</span>}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Due Date Field */}
            <div>
              <span className="block font-mono text-[10px] uppercase font-bold text-ink-4 tracking-wider mb-1">
                DUE DATE
              </span>
              <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg border border-stone/20 dark:border-stone/10 bg-white dark:bg-[#181C1E] text-xs font-mono text-ink dark:text-off-white">
                <input
                  type="text"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-20 bg-transparent outline-none"
                />
                <Calendar className="w-3.5 h-3.5 text-ink-4 shrink-0" />
              </div>
            </div>
          </div>

          {/* Row 2: Portfolio and Labels Selection */}
          <div className="bg-[#FAF9F5] dark:bg-[#202528] p-3.5 rounded-xl border border-stone/20 dark:border-stone/10 grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {/* Portfolio Field */}
            <div className="relative">
              <span className="block font-mono text-[10px] uppercase font-bold text-ink-4 tracking-wider mb-1">
                PORTFOLIO
              </span>
              <button
                type="button"
                onClick={() => {
                  setShowPortfolioDropdown(!showPortfolioDropdown);
                  setShowTagDropdown(false);
                  setShowStatusDropdown(false);
                  setShowPriorityDropdown(false);
                  setShowAssigneeDropdown(false);
                }}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg border border-stone/20 dark:border-stone/10 bg-white dark:bg-[#181C1E] text-xs font-medium text-ink dark:text-off-white hover:border-stone/40 cursor-pointer"
              >
                <div className="flex items-center gap-2 truncate">
                  <Briefcase className="w-3.5 h-3.5 text-ink-4 shrink-0" />
                  <span className="truncate">{portfolioName}</span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-ink-4 shrink-0" />
              </button>

              {showPortfolioDropdown && (
                <div className="absolute top-full left-0 mt-1 w-full sm:w-80 bg-white dark:bg-[#1E2427] border border-stone/20 dark:border-stone/10 rounded-xl shadow-xl p-2 z-30 font-serif text-xs">
                  <div className="space-y-1 max-h-52 overflow-y-auto">
                    {availablePortfolios.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setPortfolioId(p.id);
                          setPortfolioName(p.name);
                          setShowPortfolioDropdown(false);
                        }}
                        className={`w-full text-left p-2 rounded-lg transition-colors flex flex-col gap-1 cursor-pointer ${
                          portfolioId === p.id
                            ? 'bg-stone/15 dark:bg-white/10 font-bold'
                            : 'hover:bg-stone/10'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-ink dark:text-off-white font-medium">{p.name}</span>
                          <span className="text-[10px] font-mono text-ink-3 dark:text-slate-light font-bold">
                            {p.completionPercentage ?? 0}%
                          </span>
                        </div>
                        <div className="text-[10px] font-mono text-ink-4">
                          {p.initiativesCount ?? 0} initiatives • {p.completionPercentage ?? 0}% completed
                        </div>
                        <div className="w-full h-1 bg-stone/20 dark:bg-stone/10 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#4A5D64] dark:bg-slate-light"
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
                      className="px-2 py-1 rounded-lg bg-[#3E4F55] hover:bg-[#2F3B40] text-white text-[11px] font-mono font-medium disabled:opacity-50 cursor-pointer transition-colors shrink-0"
                    >
                      {isCreatingPortfolio ? '...' : '+ Add'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Labels / Tags Field */}
            <div className="relative">
              <span className="block font-mono text-[10px] uppercase font-bold text-ink-4 tracking-wider mb-1">
                LABELS / TAGS
              </span>
              <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-lg border border-stone/20 dark:border-stone/10 bg-white dark:bg-[#181C1E] min-h-[34px]">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-stone/15 dark:bg-white/10 text-ink dark:text-off-white text-[11px] font-mono"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:text-red-500 cursor-pointer p-0.5"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                ))}

                <button
                  type="button"
                  onClick={() => {
                    setShowTagDropdown(!showTagDropdown);
                    setShowPortfolioDropdown(false);
                  }}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-dashed border-stone/40 hover:border-stone/70 text-ink-4 hover:text-ink dark:hover:text-off-white text-[11px] font-mono cursor-pointer transition-colors"
                >
                  <Tag className="w-3 h-3" />
                  <span>+ Add Tag</span>
                </button>
              </div>

              {showTagDropdown && (
                <div className="absolute top-full left-0 mt-1 w-64 bg-white dark:bg-[#1E2427] border border-stone/20 dark:border-stone/10 rounded-xl shadow-xl p-2 z-30 font-serif text-xs">
                  <span className="block text-[10px] font-mono uppercase text-ink-4 font-bold mb-1.5 px-1">
                    Select or type tag
                  </span>
                  <div className="flex flex-wrap gap-1 max-h-36 overflow-y-auto mb-2">
                    {[
                      'UI/UX',
                      'Preferences',
                      'Notifications',
                      'Policy',
                      'Governance',
                      'Automation',
                      'Frontend',
                      'Audio',
                      'QA',
                      'Authentication',
                      'Design Tokens',
                      'Execution',
                      'Contract',
                      'Evidence',
                      'Onboarding',
                      'Accessibility',
                      'API',
                    ].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleAddTag(opt)}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-mono cursor-pointer transition-colors ${
                          tags.includes(opt)
                            ? 'bg-[#3E4F55] text-white'
                            : 'bg-stone/15 dark:bg-white/10 hover:bg-stone/25 text-ink dark:text-off-white'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-stone/20 dark:border-stone/10 flex items-center gap-1.5">
                    <input
                      type="text"
                      placeholder="Custom tag name..."
                      value={newTagInput}
                      onChange={(e) => setNewTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddTag();
                      }}
                      className="flex-1 bg-stone/10 dark:bg-black/20 rounded-lg px-2.5 py-1 text-xs outline-none text-ink dark:text-off-white placeholder:text-ink-4 font-sans"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddTag()}
                      disabled={!newTagInput.trim()}
                      className="px-2 py-1 rounded-lg bg-[#3E4F55] hover:bg-[#2F3B40] text-white text-[11px] font-mono font-medium disabled:opacity-50 cursor-pointer transition-colors shrink-0"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 3. THREE QUICK ACTION BUTTONS */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={handleAddEvidence}
              className="py-2 px-3 rounded-lg bg-[#EFEFEA] dark:bg-[#252B2E] hover:bg-[#E5E5DE] dark:hover:bg-[#2C3337] text-[#4A555B] dark:text-slate-light font-mono text-xs font-medium border border-stone/15 dark:border-stone/10 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Add evidence</span>
            </button>

            <button
              type="button"
              onClick={handleShareTask}
              className="py-2 px-3 rounded-lg bg-[#EFEFEA] dark:bg-[#252B2E] hover:bg-[#E5E5DE] dark:hover:bg-[#2C3337] text-[#4A555B] dark:text-slate-light font-mono text-xs font-medium border border-stone/15 dark:border-stone/10 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share task</span>
            </button>

            <button
              type="button"
              onClick={handleOpenReview}
              className="py-2 px-3 rounded-lg bg-[#F8F5E4] dark:bg-[#2E2E1F] hover:bg-[#EFE9CE] dark:hover:bg-[#3B3B28] text-[#7A7432] dark:text-[#E2DCBA] font-mono text-xs font-medium border border-[#E2DCBA] dark:border-[#525235] flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open review</span>
            </button>
          </div>

          {/* 4. OBJECTIVE SECTION */}
          <div className="space-y-1.5">
            <span className="block font-mono text-[11px] font-bold uppercase tracking-wider text-ink-4">
              OBJECTIVE
            </span>
            <div className="bg-[#FAF9F5] dark:bg-[#202528] rounded-xl p-3.5 border border-stone/20 dark:border-stone/10">
              <textarea
                rows={2}
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                className="w-full bg-transparent resize-none font-serif text-xs text-ink/90 dark:text-slate-light leading-relaxed outline-none"
              />
            </div>
          </div>

          {/* 5. ACCEPTANCE CRITERIA SECTION */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-4">
                ACCEPTANCE CRITERIA ({criteria.length})
              </span>
              <div className="flex items-center gap-1 font-mono text-[11px] text-[#8A8738] dark:text-[#C5C05E] font-medium">
                <Flame className="w-3 h-3 text-[#8A8738] dark:text-[#C5C05E] fill-[#8A8738] dark:fill-[#C5C05E]" />
                <span>Governed by Kairos</span>
              </div>
            </div>

            <div className="space-y-2">
              {criteria.map((item) => (
                <div
                  key={item.id}
                  className="group bg-[#FAF9F5] dark:bg-[#202528] rounded-xl p-3 border border-stone/20 dark:border-stone/10 flex items-center justify-between gap-3 text-xs font-serif text-ink dark:text-off-white"
                >
                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <span className="w-5 h-5 rounded-full bg-[#E5E2D1] dark:bg-[#353A2C] text-[#747138] dark:text-[#C5C05E] flex items-center justify-center font-mono text-xs font-bold shrink-0">
                      ~
                    </span>
                    <span className="truncate">{item.text}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setCriteria((prev) => prev.filter((c) => c.id !== item.id))}
                    className="opacity-0 group-hover:opacity-100 p-1 text-ink-4 hover:text-red-500 transition-opacity cursor-pointer shrink-0"
                    title="Remove criterion"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}

              {isAddingCriteria ? (
                <div className="flex items-center gap-2 p-2 rounded-xl border border-dashed border-stone/40 bg-[#FAF9F5] dark:bg-[#202528]">
                  <input
                    type="text"
                    value={newCriteriaText}
                    onChange={(e) => setNewCriteriaText(e.target.value)}
                    placeholder="Enter acceptance criterion..."
                    className="flex-1 bg-transparent px-2 py-1 text-xs font-serif outline-none"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddCriteria();
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleAddCriteria}
                    className="px-2.5 py-1 bg-[#54676E] text-white rounded-lg font-mono text-xs font-semibold cursor-pointer"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddingCriteria(false)}
                    className="px-2 py-1 text-ink-4 hover:text-ink text-xs font-mono cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsAddingCriteria(true)}
                  className="font-mono text-[11px] text-[#55646B] dark:text-slate-light hover:text-ink flex items-center gap-1 cursor-pointer pt-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add criterion</span>
                </button>
              )}
            </div>
          </div>

          {/* 6. DEPENDENCIES & BLOCKERS SECTION */}
          <div className="bg-[#FAF9F5] dark:bg-[#202528] rounded-xl p-3.5 border border-stone/20 dark:border-stone/10 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-ink-4" />
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink dark:text-off-white">
                  DEPENDENCIES & BLOCKERS ({predecessors.length})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsAddingPredecessor(true)}
                className="font-mono text-[11px] text-[#55646B] dark:text-slate-light hover:text-ink dark:hover:text-white font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add predecessor</span>
              </button>
            </div>

            <div className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold">
              PREDECESSORS (MUST FINISH BEFORE THIS STARTS)
            </div>

            {predecessors.length === 0 ? (
              <div className="italic font-serif text-xs text-ink-4/80 pt-1">
                No predecessor dependencies. Task can start freely.
              </div>
            ) : (
              <div className="space-y-1.5 pt-1">
                {predecessors.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-[#1E2427] border border-stone/20 dark:border-stone/10 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-ink dark:text-off-white">
                        {p.ticketId}
                      </span>
                      <span className="font-serif text-ink dark:text-off-white">{p.title}</span>
                    </div>
                    <span className="font-mono text-[10px] text-ink-4">{p.status}</span>
                  </div>
                ))}
              </div>
            )}

            {isAddingPredecessor && (
              <div className="flex items-center gap-2 p-2 rounded-xl border border-dashed border-stone/40 bg-white dark:bg-[#1E2427] mt-2">
                <input
                  type="text"
                  value={newPredecessorTitle}
                  onChange={(e) => setNewPredecessorTitle(e.target.value)}
                  placeholder="Predecessor title or ticket ID..."
                  className="flex-1 bg-transparent px-2 py-1 text-xs font-serif outline-none"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddPredecessor();
                  }}
                />
                <button
                  type="button"
                  onClick={handleAddPredecessor}
                  className="px-2.5 py-1 bg-[#54676E] text-white rounded-lg font-mono text-xs font-semibold cursor-pointer"
                >
                  Link
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddingPredecessor(false)}
                  className="px-2 py-1 text-ink-4 hover:text-ink text-xs font-mono cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          {/* 7. EVIDENCE & ARTIFACTS SECTION */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-4">
                EVIDENCE & ARTIFACTS ({artifacts.length})
              </span>
              <button
                type="button"
                onClick={() => setIsLinkingArtifact(true)}
                className="font-mono text-[11px] text-[#55646B] dark:text-slate-light hover:text-ink dark:hover:text-white font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Link another</span>
              </button>
            </div>

            {artifacts.length === 0 ? (
              <div className="italic font-serif text-xs text-ink-4/80">
                No evidence linked yet.
              </div>
            ) : (
              <div className="space-y-1.5">
                {artifacts.map((art) => (
                  <div
                    key={art.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#202528] border border-stone/20 dark:border-stone/10 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <Paperclip className="w-3.5 h-3.5 text-ink-4" />
                      <span className="font-serif font-medium text-ink dark:text-off-white">
                        {art.name}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-ink-4">{art.date}</span>
                  </div>
                ))}
              </div>
            )}

            {isLinkingArtifact && (
              <div className="flex items-center gap-2 p-2 rounded-xl border border-dashed border-stone/40 bg-[#FAF9F5] dark:bg-[#202528]">
                <input
                  type="text"
                  value={newArtifactName}
                  onChange={(e) => setNewArtifactName(e.target.value)}
                  placeholder="Document, Figma link or test run log..."
                  className="flex-1 bg-transparent px-2 py-1 text-xs font-serif outline-none"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleLinkArtifact();
                  }}
                />
                <button
                  type="button"
                  onClick={handleLinkArtifact}
                  className="px-2.5 py-1 bg-[#54676E] text-white rounded-lg font-mono text-xs font-semibold cursor-pointer"
                >
                  Attach
                </button>
                <button
                  type="button"
                  onClick={() => setIsLinkingArtifact(false)}
                  className="px-2 py-1 text-ink-4 hover:text-ink text-xs font-mono cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          {/* 8. AGENT ACTIVITY & CHECKPOINT SECTION */}
          <div className="space-y-2">
            <span className="block font-mono text-[11px] font-bold uppercase tracking-wider text-ink-4">
              AGENT ACTIVITY & CHECKPOINT
            </span>

            {/* Row 1: Kairos QA Evidence Bundle */}
            <div className="bg-[#FAF8ED] dark:bg-[#262B23] rounded-xl p-3.5 border border-[#E9E3C5] dark:border-[#38432F] flex items-start gap-3">
              <div className="w-6 h-6 rounded-lg bg-[#7A752A] text-white flex items-center justify-center shrink-0 mt-0.5">
                <Flame className="w-3.5 h-3.5 fill-white text-white" />
              </div>
              <div className="space-y-0.5">
                <h5 className="font-serif text-xs font-bold text-ink dark:text-off-white">
                  Kairos prepared QA evidence bundle
                </h5>
                <p className="font-mono text-[10.5px] text-ink-4 dark:text-slate-light">
                  All safe internal steps completed · Confidence 86% · Waiting for human sign-off
                </p>
              </div>
            </div>

            {/* Row 2: Human Checkpoint */}
            <div className="bg-[#FAF9F5] dark:bg-[#202528] rounded-xl p-3.5 border border-stone/20 dark:border-stone/10 flex items-start gap-3">
              <ShieldCheck
                className={`w-5 h-5 shrink-0 mt-0.5 ${
                  isCheckpointApproved
                    ? 'text-[#2E7D32]'
                    : 'text-[#54676E] dark:text-slate-light'
                }`}
              />
              <div className="space-y-0.5">
                <h5 className="font-serif text-xs font-bold text-ink dark:text-off-white flex items-center gap-2">
                  <span>Human Checkpoint: {assignee.name} Wilcox</span>
                  {isCheckpointApproved && (
                    <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#E5F2E5] text-[#2E6B30]">
                      Approved
                    </span>
                  )}
                </h5>
                <p className="font-mono text-[10.5px] text-ink-4 dark:text-slate-light">
                  {isCheckpointApproved
                    ? 'Checkpoint approved and signed off. Ready for merge/done.'
                    : 'Final verification required before moving to Done.'}
                </p>
              </div>
            </div>
          </div>

          {/* 9. SUBTASKS SECTION */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-4">
                SUBTASKS ({subtasks.length})
              </span>
              <button
                type="button"
                onClick={() => setIsAddingSubtask(true)}
                className="font-mono text-[11px] text-[#55646B] dark:text-slate-light hover:text-ink dark:hover:text-white font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add subtask</span>
              </button>
            </div>

            <div className="space-y-2">
              {subtasks.map((st) => (
                <div
                  key={st.id}
                  onClick={() => handleToggleSubtask(st.id)}
                  className="flex items-center gap-2.5 cursor-pointer group select-none"
                >
                  <input
                    type="checkbox"
                    checked={st.completed}
                    onChange={() => {}}
                    className="w-4 h-4 rounded border-stone/30 text-[#4A5D64] focus:ring-0 cursor-pointer"
                  />
                  <span
                    className={`font-serif text-xs transition-colors ${
                      st.completed
                        ? 'line-through text-ink-4'
                        : 'text-ink dark:text-off-white group-hover:text-ink-2'
                    }`}
                  >
                    {st.title}
                  </span>
                </div>
              ))}

              {isAddingSubtask && (
                <div className="flex items-center gap-2 p-2 rounded-xl border border-dashed border-stone/40 bg-[#FAF9F5] dark:bg-[#202528]">
                  <input
                    type="text"
                    value={newSubtaskText}
                    onChange={(e) => setNewSubtaskText(e.target.value)}
                    placeholder="Enter subtask name..."
                    className="flex-1 bg-transparent px-2 py-1 text-xs font-serif outline-none"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddSubtask();
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleAddSubtask}
                    className="px-2.5 py-1 bg-[#54676E] text-white rounded-lg font-mono text-xs font-semibold cursor-pointer"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddingSubtask(false)}
                    className="px-2 py-1 text-ink-4 hover:text-ink text-xs font-mono cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 10. ACTIVITY & COMMENTS SECTION */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-ink-4">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>ACTIVITY & COMMENTS</span>
            </div>

            {/* List of comments if any */}
            {comments.length > 0 && (
              <div className="space-y-2 mb-3">
                {comments.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 rounded-xl bg-[#FAF9F5] dark:bg-[#202528] border border-stone/20 dark:border-stone/10 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-[#E5E0C2] text-[#6A662E] text-[9px] font-mono font-bold flex items-center justify-center">
                          {c.authorInitials}
                        </div>
                        <span className="font-serif font-bold text-ink dark:text-off-white">
                          {c.author}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-ink-4">{c.timestamp}</span>
                    </div>
                    <p className="font-serif text-ink-3 dark:text-slate-light pl-7">{c.text}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Comment Input Bar */}
            <form onSubmit={handleAddComment} className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-full bg-[#E5E0C2] text-[#6A662E] text-[10px] font-mono font-bold flex items-center justify-center shrink-0">
                {assignee.initials}
              </div>

              <input
                type="text"
                value={newCommentText}
                onChange={(e) => setNewCommentText(e.target.value)}
                placeholder="Add a comment or decision note..."
                className="flex-1 bg-white dark:bg-[#1E2427] border border-stone/20 dark:border-stone/10 rounded-lg px-3 py-2 text-xs font-serif text-ink dark:text-off-white placeholder:text-stone/60 outline-none focus:border-stone/40"
              />

              <button
                type="submit"
                className="p-2 rounded-lg bg-[#536166] text-white hover:bg-[#435055] transition-colors shrink-0 cursor-pointer shadow-2xs"
                title="Send comment"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>

        {/* 11. FIXED BOTTOM FOOTER BAR */}
        <div className="sticky bottom-0 bg-[#FAF9F5] dark:bg-[#1A1F22] border-t border-stone/20 dark:border-stone/10 px-6 py-3.5 flex items-center justify-between z-10 shrink-0">
          <button
            type="button"
            onClick={handleOpenReview}
            className="px-4 py-2 rounded-lg border border-stone/30 dark:border-stone/20 bg-white dark:bg-[#202528] hover:bg-stone/10 font-mono text-xs font-semibold text-ink dark:text-off-white transition-colors shadow-2xs cursor-pointer"
          >
            Review Evidence
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                handleSaveAll();
                onClose();
              }}
              className="px-4 py-2 font-mono text-xs font-semibold text-ink-4 hover:text-ink dark:hover:text-off-white transition-colors cursor-pointer"
            >
              Close
            </button>

            <button
              type="button"
              onClick={handleApprove}
              className={`px-5 py-2 rounded-lg font-mono text-xs font-semibold shadow-xs transition-colors flex items-center gap-2 cursor-pointer ${
                isCheckpointApproved
                  ? 'bg-[#2E7D32] hover:bg-[#256628] text-white'
                  : 'bg-[#54676E] hover:bg-[#46565C] text-white'
              }`}
            >
              {isCheckpointApproved ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Checkpoint Approved</span>
                </>
              ) : (
                <span>Approve Checkpoint</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
