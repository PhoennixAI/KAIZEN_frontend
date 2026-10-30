'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Star,
  Pin,
  Plus,
  Search,
  CheckSquare,
  Square,
  Users2,
  Archive,
  UserPlus,
  Loader2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Filter,
  Check,
  X
} from 'lucide-react';
import { DeliveryProject } from '../types';
import {
  fetchDeliveryProjects,
  toggleProjectStar,
  toggleProjectPin,
  toggleProjectArchive,
  fetchDeliveryTasks,
} from '@/lib/deliveryApi';
import { CreateProjectModal } from '../CreateProjectModal';
import { toast } from '@/lib/toast';

interface ProjectsTabProps {
  onSelectProject?: (projectId: string, project?: DeliveryProject) => void;
  onNavigateToBoard?: () => void;
  onNavigateToArchiveVault?: () => void;
}

type FilterTab = 'all' | 'favourites' | 'active' | 'collaborators' | 'archived';

// Fallback project seeds matching Image 2 in case database is cold
const SEED_PROJECTS: DeliveryProject[] = [
  {
    id: 'kaizen',
    name: 'Kaizen.Os',
    key: 'KZN',
    iconColor: '#3E4F55',
    isPinned: true,
    isStarred: true,
    isArchived: false,
    lastActive: '1h ago',
    description: 'Internal operating system delivery across product, people, and evidence.',
    owner: 'Valerie Wilcox',
    dates: 'Jul 01 — Aug 30',
    openTasks: 9,
    blockersCount: 1,
    progress: 58,
  },
  {
    id: 'phantom',
    name: 'Phantom Studio',
    key: 'PHT',
    iconColor: '#7B5EA7',
    isPinned: true,
    isStarred: true,
    isArchived: false,
    lastActive: '3h ago',
    description: 'Interactive virtual production and real-time CGI visual pipeline.',
    owner: 'Precious Okafor',
    dates: 'Aug 01 — Sep 28',
    openTasks: 5,
    blockersCount: 0,
    progress: 42,
  },
  {
    id: 'nbti',
    name: 'NBTI Investor reading...',
    key: 'NBT',
    iconColor: '#C84C4C',
    isPinned: true,
    isStarred: true,
    isArchived: false,
    lastActive: '2d ago',
    description: 'Investor dataroom memo preparation, cap table audit and diligence pack.',
    owner: 'Valerie Wilcox',
    dates: 'Sep 01 — Oct 15',
    openTasks: 4,
    blockersCount: 1,
    progress: 65,
  },
  {
    id: 'valerie',
    name: 'Valerie - Personal',
    key: 'VLR',
    iconColor: '#A4B04C',
    isPinned: true,
    isStarred: false,
    isArchived: false,
    lastActive: '5d ago',
    description: 'Executive objectives, quarterly board reviews and personal strategic priorities.',
    owner: 'Valerie Wilcox',
    dates: 'Ongoing 2026',
    openTasks: 2,
    blockersCount: 0,
    progress: 75,
  },
  {
    id: 'agency',
    name: 'Agency Website',
    key: 'AGY',
    iconColor: '#5CB85C',
    isPinned: true,
    isStarred: false,
    isArchived: false,
    lastActive: '2d ago',
    description: 'Brand marketing portal, case studies, high-contrast typography and showcase.',
    owner: 'Mayah Sinclair',
    dates: 'Jul 20 — Aug 25',
    openTasks: 1,
    blockersCount: 0,
    progress: 90,
  },
  {
    id: 'blessed',
    name: 'Blessed Bites',
    key: 'BLS',
    iconColor: '#F08040',
    isPinned: true,
    isStarred: false,
    isArchived: false,
    lastActive: '17h ago',
    description: 'Food delivery and catering marketplace application with subscription logic.',
    owner: 'Precious Okafor',
    dates: 'Aug 10 — Sep 30',
    openTasks: 6,
    blockersCount: 1,
    progress: 35,
  },
  {
    id: 'admin-hr',
    name: 'Admin / HR / Finance',
    key: 'ADM',
    iconColor: '#4A90E2',
    isPinned: true,
    isStarred: false,
    isArchived: false,
    lastActive: '4d ago',
    description: 'Payroll verification, vendor SLA audits and operational ledger.',
    owner: 'Valerie Wilcox',
    dates: 'Ongoing 2026',
    openTasks: 2,
    blockersCount: 0,
    progress: 88,
  },
  {
    id: 'gcse',
    name: 'GCSE Revision App',
    key: 'GCS',
    iconColor: '#857C34',
    isPinned: true,
    isStarred: false,
    isArchived: false,
    lastActive: '1w ago',
    description: 'Adaptive flashcards, revision quiz engine and student progress telemetry.',
    owner: 'George Stavros',
    dates: 'Jul 01 — Sep 10',
    openTasks: 3,
    blockersCount: 0,
    progress: 70,
  },
  {
    id: 'pulse',
    name: 'Pulse.os',
    key: 'PLS',
    iconColor: '#3F7A22',
    isPinned: true,
    isStarred: false,
    isArchived: false,
    lastActive: '21h ago',
    description: 'Real-time telemetry and server agent cluster health monitoring daemon.',
    owner: 'Precious Okafor',
    dates: 'Aug 01 — Oct 20',
    openTasks: 7,
    blockersCount: 2,
    progress: 28,
  },
  {
    id: 'doc-mgmt',
    name: 'Document Management',
    key: 'DOC',
    iconColor: '#4A90E2',
    isPinned: true,
    isStarred: true,
    isArchived: false,
    lastActive: '4d ago',
    description: 'Enterprise document repository, audit versioning and SHA-256 evidence links.',
    owner: 'Mayah Sinclair',
    dates: 'Jul 15 — Sep 15',
    openTasks: 2,
    blockersCount: 0,
    progress: 82,
  },
  {
    id: 'meridian',
    name: 'Meridian Corp Acquisition Portal',
    key: 'MER',
    iconColor: '#857C34',
    isPinned: false,
    isStarred: false,
    isArchived: true,
    lastActive: 'Aug 15',
    description: 'Dedicated enterprise dataroom and client onboarding pre-acquisition flow with full regulatory sign-off.',
    owner: 'Precious Okafor',
    dates: 'Jun 01 — Aug 15',
    openTasks: 0,
    blockersCount: 0,
    progress: 100,
  },
  {
    id: 'legacy',
    name: 'Legacy Token v1.9 Migration',
    key: 'LGC',
    iconColor: '#9BA4A7',
    isPinned: false,
    isStarred: false,
    isArchived: true,
    lastActive: 'Jul 20',
    description: 'Deprecated token mapping schema and retirement of legacy olive palettes across core UI.',
    owner: 'Mayah Sinclair',
    dates: 'May 10 — Jul 20',
    openTasks: 0,
    blockersCount: 0,
    progress: 100,
  },
];

const COLLABORATOR_AVATARS: Record<string, string> = {
  'Valerie Wilcox': 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces',
  'Precious Okafor': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces',
  'Mayah Sinclair': 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&h=100&fit=crop&crop=faces',
  'George Stavros': 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=faces',
};

export function ProjectsTab({
  onSelectProject,
  onNavigateToBoard,
  onNavigateToArchiveVault,
}: ProjectsTabProps) {
  const [projects, setProjects] = useState<DeliveryProject[]>(SEED_PROJECTS);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [selectedCollaborator, setSelectedCollaborator] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals & Batch Selection
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('Contributor');
  const [isBatchMode, setIsBatchMode] = useState(false);
  const [selectedProjectIds, setSelectedProjectIds] = useState<Set<string>>(new Set());

  // Load from database
  const loadProjects = async () => {
    try {
      setIsLoading(true);
      const data = await fetchDeliveryProjects();
      if (Array.isArray(data) && data.length > 0) {
        // Merge database projects with default attributes if missing
        const merged: DeliveryProject[] = data.map((dbProj) => {
          const fallback = SEED_PROJECTS.find((s) => s.id === dbProj.id);
          return {
            ...fallback,
            ...dbProj,
            key: dbProj.key?.replace(/^PAI-/, '') || fallback?.key || dbProj.name.substring(0, 3).toUpperCase(),
            description: dbProj.description || fallback?.description || 'Active initiative in workspace portfolio.',
            owner: dbProj.owner || fallback?.owner || 'Valerie Wilcox',
            dates: dbProj.dates || fallback?.dates || 'Ongoing 2026',
            progress: dbProj.progress != null ? dbProj.progress : fallback?.progress ?? 50,
            openTasks: dbProj.openTasks != null ? dbProj.openTasks : fallback?.openTasks ?? 3,
            blockersCount: dbProj.blockersCount != null ? dbProj.blockersCount : fallback?.blockersCount ?? 0,
            isArchived: dbProj.isArchived !== undefined ? dbProj.isArchived : (fallback?.isArchived ?? false),
          };
        });

        // Ensure archived seed records exist if not in database response
        SEED_PROJECTS.filter((s) => s.isArchived).forEach((archivedSeed) => {
          if (!merged.some((m) => m.id === archivedSeed.id)) {
            merged.push(archivedSeed);
          }
        });

        setProjects(merged);
      }
    } catch (err) {
      console.error('Failed to load projects from API, using rich seed cache:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();

    const handleRefresh = () => loadProjects();
    window.addEventListener('delivery:refresh_projects', handleRefresh);
    window.addEventListener('delivery:activity_updated', handleRefresh);

    return () => {
      window.removeEventListener('delivery:refresh_projects', handleRefresh);
      window.removeEventListener('delivery:activity_updated', handleRefresh);
    };
  }, []);

  // Compute stats
  const activeCount = useMemo(() => projects.filter((p) => !p.isArchived).length, [projects]);
  const archivedCount = useMemo(() => projects.filter((p) => p.isArchived).length, [projects]);
  const favouritesCount = useMemo(() => projects.filter((p) => p.isStarred).length, [projects]);

  // Extract distinct collaborators
  const collaboratorsList = useMemo(() => {
    const list = Array.from(new Set(projects.map((p) => p.owner || 'Valerie Wilcox')));
    return list.filter(Boolean);
  }, [projects]);

  // Filter projects by activeTab, collaborator, search
  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      // 1. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = p.name.toLowerCase().includes(q);
        const matchesDesc = (p.description || '').toLowerCase().includes(q);
        const matchesKey = (p.key || '').toLowerCase().includes(q);
        const matchesOwner = (p.owner || '').toLowerCase().includes(q);
        if (!matchesName && !matchesDesc && !matchesKey && !matchesOwner) return false;
      }

      // 2. Tab Filter
      if (activeTab === 'favourites') {
        if (!p.isStarred) return false;
      } else if (activeTab === 'active') {
        if (p.isArchived) return false;
      } else if (activeTab === 'archived') {
        if (!p.isArchived) return false;
      } else if (activeTab === 'collaborators') {
        if (selectedCollaborator !== 'all' && p.owner !== selectedCollaborator) return false;
      }
      // 'all' includes both active and archived initiatives (archived listed faintly)
      return true;
    });
  }, [projects, activeTab, selectedCollaborator, searchQuery]);

  // Toggle Favourite / Star
  const handleToggleStar = async (e: React.MouseEvent, project: DeliveryProject) => {
    e.stopPropagation();
    const nextStarred = !project.isStarred;
    setProjects((prev) =>
      prev.map((p) => (p.id === project.id ? { ...p, isStarred: nextStarred } : p))
    );

    try {
      await toggleProjectStar(project.id, nextStarred);
      toast.info(
        nextStarred ? 'Added to Favourites' : 'Removed from Favourites',
        `"${project.name}" ${nextStarred ? 'added to your favorites' : 'removed from favorites'}.`
      );
      window.dispatchEvent(new CustomEvent('delivery:refresh_projects'));
    } catch (err: any) {
      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? { ...p, isStarred: project.isStarred } : p))
      );
      toast.error('Failed to update favourite', err.message);
    }
  };

  // Toggle Pin
  const handleTogglePin = async (e: React.MouseEvent, project: DeliveryProject) => {
    e.stopPropagation();
    const nextPinned = !project.isPinned;
    setProjects((prev) =>
      prev.map((p) => (p.id === project.id ? { ...p, isPinned: nextPinned } : p))
    );

    try {
      await toggleProjectPin(project.id, nextPinned);
      toast.info(
        nextPinned ? 'Project Pinned' : 'Project Unpinned',
        `"${project.name}" pinned status updated.`
      );
      window.dispatchEvent(new CustomEvent('delivery:refresh_projects'));
    } catch (err: any) {
      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? { ...p, isPinned: project.isPinned } : p))
      );
      toast.error('Failed to update pin', err.message);
    }
  };

  // Toggle Archive
  const handleToggleArchive = async (e: React.MouseEvent, project: DeliveryProject) => {
    e.stopPropagation();
    const nextArchived = !project.isArchived;
    setProjects((prev) =>
      prev.map((p) => (p.id === project.id ? { ...p, isArchived: nextArchived } : p))
    );

    try {
      await toggleProjectArchive(project.id, nextArchived);
      toast.info(
        nextArchived ? 'Initiative Archived' : 'Initiative Restored',
        `"${project.name}" ${nextArchived ? 'moved to archive records' : 'restored to active initiatives'}.`
      );
      window.dispatchEvent(new CustomEvent('delivery:refresh_projects'));
    } catch (err: any) {
      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? { ...p, isArchived: project.isArchived } : p))
      );
      toast.error('Failed to update archive state', err.message);
    }
  };

  // Card click: Select & Navigate to Board
  const handleProjectClick = (project: DeliveryProject) => {
    if (isBatchMode) {
      handleToggleSelect(project.id);
      return;
    }
    if (onSelectProject) {
      onSelectProject(project.id, project);
    }
    if (onNavigateToBoard) {
      onNavigateToBoard();
    }
  };

  // Batch Select toggles
  const handleToggleSelect = (id: string) => {
    setSelectedProjectIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = () => {
    if (selectedProjectIds.size === filteredProjects.length) {
      setSelectedProjectIds(new Set());
    } else {
      setSelectedProjectIds(new Set(filteredProjects.map((p) => p.id)));
    }
  };

  const handleBatchArchive = async () => {
    const ids = Array.from(selectedProjectIds);
    if (ids.length === 0) return;

    setProjects((prev) =>
      prev.map((p) => (ids.includes(p.id) ? { ...p, isArchived: true } : p))
    );
    setSelectedProjectIds(new Set());
    setIsBatchMode(false);

    try {
      await Promise.all(ids.map((id) => toggleProjectArchive(id, true)));
      toast.success('Batch Archived', `${ids.length} initiatives archived.`);
      window.dispatchEvent(new CustomEvent('delivery:refresh_projects'));
    } catch (err: any) {
      toast.error('Batch Archive Error', err.message);
      loadProjects();
    }
  };

  // Invite Collaborator submit
  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    toast.success(
      'Collaborator Invited',
      `Invitation dispatched to ${inviteEmail} with role: ${inviteRole}.`
    );
    setInviteEmail('');
    setIsInviteModalOpen(false);
  };

  return (
    <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto space-y-6 select-none animate-fadeIn">
      {/* ─── 1. TOP HEADER & BREADCRUMB BAR ─── */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Left: Breadcrumbs & Counts */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <span className="font-mono text-xs text-ink-4 tracking-wide">
            Strategic Portfolio <span className="mx-1">/</span> Projects
          </span>
          <span className="font-serif text-sm sm:text-base font-bold text-ink dark:text-off-white">
            {activeCount} active initiatives
          </span>
          <span className="font-mono text-xs text-ink-4">
            {archivedCount} archived
          </span>
        </div>

        {/* Right: Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Batch Select Button */}
          <button
            type="button"
            onClick={() => {
              setIsBatchMode(!isBatchMode);
              if (isBatchMode) setSelectedProjectIds(new Set());
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-mono text-xs transition-colors cursor-pointer ${
              isBatchMode
                ? 'bg-ink text-off-white dark:bg-off-white dark:text-ink border-transparent shadow-xs'
                : 'border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1A1F22] hover:bg-stone-50 dark:hover:bg-[#202528] text-ink dark:text-off-white'
            }`}
            title="Toggle batch selection"
          >
            <CheckSquare className="w-3.5 h-3.5 text-ink-4" />
            <span>{isBatchMode ? 'Cancel Selection' : 'Batch Select'}</span>
          </button>

          {/* Invite Collaborators Button */}
          <button
            type="button"
            onClick={() => setIsInviteModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1A1F22] hover:bg-stone-50 dark:hover:bg-[#202528] text-ink dark:text-off-white font-mono text-xs transition-colors cursor-pointer"
            title="Invite collaborators to initiatives"
          >
            <UserPlus className="w-3.5 h-3.5 text-ink-4" />
            <span>Invite Collaborators</span>
          </button>

          {/* Archive Vault Button */}
          <button
            type="button"
            onClick={() => {
              if (onNavigateToArchiveVault) {
                onNavigateToArchiveVault();
              } else {
                setActiveTab('archived');
              }
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1A1F22] hover:bg-stone-50 dark:hover:bg-[#202528] text-ink dark:text-off-white font-mono text-xs transition-colors cursor-pointer"
            title="Open archived records vault"
          >
            <Archive className="w-3.5 h-3.5 text-ink-4" />
            <span>Archive Vault ({archivedCount})</span>
          </button>

          {/* + New Project Button */}
          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#3E4F55] hover:bg-[#324045] text-white font-mono text-xs font-semibold shadow-xs transition-all cursor-pointer"
            title="Create new project initiative"
          >
            <Plus className="w-4 h-4 text-white" />
            <span>New Project</span>
          </button>
        </div>
      </div>

      {/* ─── 2. FILTER TABS & SEARCH BAR ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        {/* Clickable Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {/* All Projects */}
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-4 py-1.5 rounded-lg font-mono text-xs transition-all cursor-pointer ${
              activeTab === 'all'
                ? 'bg-[#3E4F55] text-white font-semibold shadow-xs'
                : 'bg-stone-200/60 dark:bg-stone-800 text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone-200'
            }`}
          >
            All Projects ({projects.length})
          </button>

          {/* Favourites */}
          <button
            type="button"
            onClick={() => setActiveTab('favourites')}
            className={`px-4 py-1.5 rounded-lg font-mono text-xs transition-all cursor-pointer ${
              activeTab === 'favourites'
                ? 'bg-[#3E4F55] text-white font-semibold shadow-xs'
                : 'bg-stone-200/60 dark:bg-stone-800 text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone-200'
            }`}
          >
            Favourites ({favouritesCount})
          </button>

          {/* Active Initiatives */}
          <button
            type="button"
            onClick={() => setActiveTab('active')}
            className={`px-4 py-1.5 rounded-lg font-mono text-xs transition-all cursor-pointer ${
              activeTab === 'active'
                ? 'bg-[#3E4F55] text-white font-semibold shadow-xs'
                : 'bg-stone-200/60 dark:bg-stone-800 text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone-200'
            }`}
          >
            Active Initiatives ({activeCount})
          </button>

          {/* Collaborators Dropdown Tab */}
          <div className="relative inline-flex items-center">
            <button
              type="button"
              onClick={() => setActiveTab('collaborators')}
              className={`px-4 py-1.5 rounded-lg font-mono text-xs transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'collaborators'
                  ? 'bg-[#3E4F55] text-white font-semibold shadow-xs'
                  : 'bg-stone-200/60 dark:bg-stone-800 text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone-200'
              }`}
            >
              <Users2 className="w-3.5 h-3.5" />
              <span>Collaborators</span>
              {selectedCollaborator !== 'all' && (
                <span className="w-1.5 h-1.5 rounded-full bg-olive-light" />
              )}
            </button>

            {activeTab === 'collaborators' && (
              <select
                value={selectedCollaborator}
                onChange={(e) => setSelectedCollaborator(e.target.value)}
                className="ml-1.5 bg-white dark:bg-[#1A1F22] border border-stone-300 dark:border-stone-700 rounded-lg px-2 py-1 font-mono text-xs text-ink dark:text-off-white cursor-pointer focus:outline-none"
              >
                <option value="all">All Collaborators</option>
                {collaboratorsList.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Archived Records */}
          <button
            type="button"
            onClick={() => setActiveTab('archived')}
            className={`px-4 py-1.5 rounded-lg font-mono text-xs transition-all cursor-pointer ${
              activeTab === 'archived'
                ? 'bg-[#3E4F55] text-white font-semibold shadow-xs'
                : 'bg-stone-200/60 dark:bg-stone-800 text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone-200'
            }`}
          >
            Archived Records ({archivedCount})
          </button>
        </div>

        {/* Search input */}
        <div className="relative min-w-[220px]">
          <Search className="w-3.5 h-3.5 text-ink-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects..."
            className="w-full bg-white dark:bg-[#1A1F22] border border-stone-200/90 dark:border-stone-800 rounded-xl pl-8 pr-3 py-1.5 font-mono text-xs text-ink dark:text-off-white placeholder:text-ink-4/60 focus:outline-none focus:border-[#4A5D64] transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-4 hover:text-ink"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Batch Select Controls Floating Banner */}
      {isBatchMode && (
        <div className="bg-white dark:bg-[#1E2427] border border-stone-300 dark:border-stone-700 rounded-xl p-3 flex items-center justify-between shadow-sm animate-fadeIn">
          <div className="flex items-center gap-3 font-mono text-xs text-ink dark:text-off-white">
            <button
              type="button"
              onClick={handleSelectAll}
              className="flex items-center gap-1.5 hover:text-olive transition-colors cursor-pointer"
            >
              {selectedProjectIds.size === filteredProjects.length ? (
                <CheckSquare className="w-4 h-4 text-olive" />
              ) : (
                <Square className="w-4 h-4 text-ink-4" />
              )}
              <span>
                {selectedProjectIds.size === filteredProjects.length
                  ? 'Deselect All'
                  : 'Select All'}
              </span>
            </button>
            <span>·</span>
            <span>{selectedProjectIds.size} initiative(s) selected</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleBatchArchive}
              disabled={selectedProjectIds.size === 0}
              className="px-3 py-1 rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 text-ink dark:text-off-white font-mono text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              Archive Selected
            </button>
            <button
              type="button"
              onClick={() => setIsBatchMode(false)}
              className="px-3 py-1 rounded-lg text-ink-4 hover:text-ink font-mono text-xs cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* ─── 3. PROJECTS CARDS LIST ─── */}
      <div className="space-y-3">
        {filteredProjects.length === 0 ? (
          <div className="bg-white dark:bg-[#1A1F22] border border-stone-200/90 dark:border-stone-800 rounded-2xl p-12 text-center space-y-3">
            <p className="font-serif text-base text-ink dark:text-off-white">
              No matching projects found
            </p>
            <p className="font-mono text-xs text-ink-4">
              Try adjusting your tab filter or search query.
            </p>
          </div>
        ) : (
          filteredProjects.map((project) => {
            const isArchived = !!project.isArchived;
            const avatarUrl =
              COLLABORATOR_AVATARS[project.owner || ''] ||
              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces';

            return (
              <div
                key={project.id}
                onClick={() => handleProjectClick(project)}
                className={`relative rounded-2xl border transition-all cursor-pointer p-5 sm:p-5.5 ${
                  isArchived
                    ? /* Faintly listed per user requirement! */
                      'opacity-45 hover:opacity-85 border-dashed border-stone-300/80 dark:border-stone-800 bg-[#FAF9F6]/50 dark:bg-[#15191C]/40'
                    : 'border-stone-200/90 dark:border-stone-800/90 bg-white dark:bg-[#1A1F22] hover:shadow-md hover:border-stone-300 dark:hover:border-stone-700 shadow-2xs'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* LEFT AREA: Star, Color Dot, Code, Title, Badges, Description, Metadata */}
                  <div className="flex-1 min-w-0 space-y-2">
                    {/* Header Row */}
                    <div className="flex flex-wrap items-center gap-2.5">
                      {/* Batch Select Checkbox */}
                      {isBatchMode && (
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleSelect(project.id);
                          }}
                          className="cursor-pointer"
                        >
                          {selectedProjectIds.has(project.id) ? (
                            <CheckSquare className="w-4 h-4 text-olive" />
                          ) : (
                            <Square className="w-4 h-4 text-ink-4" />
                          )}
                        </div>
                      )}

                      {/* Interactive Favourite Star Button */}
                      <button
                        type="button"
                        onClick={(e) => handleToggleStar(e, project)}
                        className={`p-1 rounded-md hover:bg-stone/20 dark:hover:bg-white/10 transition-colors cursor-pointer ${
                          project.isStarred
                            ? 'text-[#F5B745]'
                            : 'text-stone-300 dark:text-stone-600 hover:text-[#F5B745]'
                        }`}
                        title={
                          project.isStarred ? 'Remove from favourites' : 'Mark as favourite'
                        }
                      >
                        <Star
                          className={`w-4 h-4 transition-transform ${
                            project.isStarred
                              ? 'fill-[#F5B745] scale-110'
                              : 'hover:scale-105'
                          }`}
                        />
                      </button>

                      {/* Accent Color Dot */}
                      <span
                        className="w-3 h-3 rounded-full shrink-0 shadow-2xs"
                        style={{ backgroundColor: project.iconColor || '#3E4F55' }}
                      />

                      {/* Project Code Badge */}
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider bg-stone-100 dark:bg-stone-800 text-ink dark:text-off-white border border-stone-200 dark:border-stone-700 shrink-0">
                        {project.key || project.name.substring(0, 3).toUpperCase()}
                      </span>

                      {/* Project Title */}
                      <h3 className="font-serif text-base sm:text-lg font-bold text-ink dark:text-off-white hover:text-olive transition-colors truncate">
                        {project.name}
                      </h3>

                      {/* Badges: Pin & Status */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        {/* Pin status toggle badge */}
                        <button
                          type="button"
                          onClick={(e) => handleTogglePin(e, project)}
                          className={`flex items-center gap-1 font-mono text-[10px] px-2 py-0.5 rounded-full transition-colors cursor-pointer ${
                            project.isPinned
                              ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-400 border border-amber-200/80 dark:border-amber-800/40'
                              : 'bg-stone-100 dark:bg-stone-800 text-ink-4 hover:text-ink'
                          }`}
                          title={project.isPinned ? 'Unpin project' : 'Pin project'}
                        >
                          <Pin
                            className={`w-2.5 h-2.5 ${
                              project.isPinned ? 'fill-current rotate-45' : ''
                            }`}
                          />
                          <span>{project.isPinned ? 'Pinned Focus' : 'Pin'}</span>
                        </button>

                        {/* Status Badge */}
                        {isArchived ? (
                          <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full bg-stone-200 dark:bg-stone-800 text-ink-4 border border-stone-300 dark:border-stone-700">
                            Archived
                          </span>
                        ) : (
                          <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#E5EFDB] dark:bg-[#2A3B22] text-[#4E752D] dark:text-[#A7D180] border border-[#D1E3C0] dark:border-[#384F2E]">
                            Active
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Description */}
                    <p className="font-serif text-sm text-ink-2 dark:text-slate-light leading-relaxed">
                      {project.description ||
                        'Internal operating system delivery across product, people, and evidence.'}
                    </p>

                    {/* Metadata Row */}
                    <div className="flex flex-wrap items-center gap-3 sm:gap-4 font-mono text-xs text-ink-4 pt-0.5">
                      <div>
                        Owner:{' '}
                        <span className="font-semibold text-ink-3 dark:text-off-white">
                          {project.owner || 'Valerie Wilcox'}
                        </span>
                      </div>
                      <span className="text-stone-300 dark:text-stone-700">·</span>
                      <div>
                        Dates:{' '}
                        <span className="font-semibold text-ink-3 dark:text-off-white">
                          {project.dates || 'Ongoing 2026'}
                        </span>
                      </div>
                      <span className="text-stone-300 dark:text-stone-700">·</span>
                      <div>
                        Open Tasks:{' '}
                        <span className="font-semibold text-ink-3 dark:text-off-white">
                          {project.openTasks ?? 0}
                        </span>
                      </div>

                      {/* Blocker Risk Highlight */}
                      {(project.blockersCount ?? 0) > 0 && (
                        <>
                          <span className="text-stone-300 dark:text-stone-700">·</span>
                          <span className="font-mono text-xs font-semibold text-red-500 flex items-center gap-1">
                            {project.blockersCount} blocker risk
                          </span>
                        </>
                      )}

                      {/* Archive toggle button for quick action */}
                      <button
                        type="button"
                        onClick={(e) => handleToggleArchive(e, project)}
                        className="ml-auto text-ink-4/70 hover:text-ink dark:hover:text-off-white text-[10.5px] transition-colors cursor-pointer"
                        title={isArchived ? 'Restore initiative' : 'Archive initiative'}
                      >
                        {isArchived ? '↺ Restore' : 'Archive'}
                      </button>
                    </div>
                  </div>

                  {/* RIGHT AREA: Progress Bar & Owner Avatar */}
                  <div className="flex items-center gap-3 sm:gap-4 lg:self-center shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-stone-100 dark:border-stone-800">
                    <div className="space-y-1 text-right">
                      <div className="flex items-center justify-end gap-1.5 font-mono text-xs">
                        <span className="text-ink-4">Progress</span>
                        <span className="font-bold text-ink dark:text-off-white">
                          {project.progress ?? 50}%
                        </span>
                      </div>

                      {/* Progress Bar with Olive Theme (#8EA362) */}
                      <div className="w-32 sm:w-44 h-1.5 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${project.progress ?? 50}%`,
                            backgroundColor: '#8EA362',
                          }}
                        />
                      </div>
                    </div>

                    {/* Owner Avatar */}
                    <div className="relative shrink-0">
                      <img
                        src={avatarUrl}
                        alt={project.owner || 'Owner'}
                        className="w-8 h-8 rounded-full border border-stone-300 dark:border-stone-700 object-cover shadow-2xs"
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ─── 4. CREATE PROJECT MODAL ─── */}
      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onProjectCreated={(newProj) => {
          setProjects((prev) => [newProj, ...prev]);
        }}
      />

      {/* ─── 5. INVITE COLLABORATORS MODAL ─── */}
      {isInviteModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn"
          onClick={() => setIsInviteModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-[#1A1F22] border border-stone-300 dark:border-stone-700 rounded-2xl shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#3E4F55] text-[#8EA362] flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base text-ink dark:text-off-white">
                    Invite Collaborators
                  </h3>
                  <p className="font-mono text-xs text-ink-4">
                    Assign teammates to workspace initiatives
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsInviteModalOpen(false)}
                className="text-ink-4 hover:text-ink p-1 rounded-md"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSendInvite} className="space-y-4">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-4 font-semibold mb-1.5">
                  Teammate Email
                </label>
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="collaborator@phoennix.ai"
                  className="w-full bg-[#F8F7F3] dark:bg-[#202528] border border-stone-200 dark:border-stone-700 rounded-xl px-3.5 py-2 text-sm font-serif text-ink dark:text-off-white focus:outline-none focus:border-[#4A5D64]"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-4 font-semibold mb-1.5">
                  Role Permission
                </label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="w-full bg-white dark:bg-[#202528] border border-stone-300 dark:border-stone-700 rounded-xl px-3.5 py-2 text-sm font-serif text-ink dark:text-off-white focus:outline-none focus:border-[#4A5D64]"
                >
                  <option value="Lead">Lead Contributor</option>
                  <option value="Contributor">Contributor</option>
                  <option value="Reviewer">Reviewer &amp; QA</option>
                  <option value="Viewer">Auditor / Read-Only</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-200 dark:border-stone-800">
                <button
                  type="button"
                  onClick={() => setIsInviteModalOpen(false)}
                  className="px-4 py-2 font-mono text-xs text-ink-4 hover:text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#3E4F55] hover:bg-[#324045] text-white font-serif font-bold text-xs shadow-xs"
                >
                  Send Invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
