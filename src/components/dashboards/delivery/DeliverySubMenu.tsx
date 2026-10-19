'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  PanelLeftClose,
  PanelLeft,
  ChevronDown,
  ArrowUpDown,
  Plus,
  Pin,
  Star,
  CheckCircle2,
  PlayCircle,
  Circle,
  FolderOpen,
  Kanban,
  ListTodo,
  LayoutDashboard,
  GitCommitHorizontal,
  Calendar,
  Users2,
  Briefcase,
  Layers,
  FileText,
  Boxes,
  X,
  Loader2,
  FolderPlus
} from 'lucide-react';
import { DeliveryProject, DeliveryTab, DeliverySprint } from './types';
import {
  fetchDeliveryProjects,
  toggleProjectPin,
  toggleProjectStar,
  createDeliveryProject
} from '@/lib/deliveryApi';
import { toast } from '@/lib/toast';

interface DeliverySubMenuProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  selectedProjectId: string;
  onSelectProject: (id: string, project?: DeliveryProject) => void;
  selectedSprintId: string;
  onSelectSprint: (id: string, sprint?: DeliverySprint) => void;
  selectedView: DeliveryTab;
  onSelectView: (view: DeliveryTab) => void;
  onOpenNewProject?: () => void;
  projects?: DeliveryProject[];
  onProjectsChange?: (projects: DeliveryProject[]) => void;
}

const DEFAULT_SPRINTS_FACTORY = (projId: string): DeliverySprint[] => [
  { id: `sprint-11-${projId}`, name: 'Sprint 11', date: '2026-08-20', status: 'completed' },
  { id: `sprint-12-${projId}`, name: 'Sprint 12', date: '2026-09-03', status: 'active' },
  { id: `sprint-13-${projId}`, name: 'Sprint 13', date: '2026-09-18', status: 'upcoming' },
];

const FALLBACK_PROJECTS: DeliveryProject[] = [
  {
    id: 'kaizen',
    name: 'Kaizen.os',
    iconColor: '#3E4F55',
    lastActive: '1h ago',
    isPinned: true,
    isStarred: true,
    sprints: [
      { id: 'sprint-11', name: 'Sprint 11', date: '2026-08-20', status: 'completed' },
      { id: 'sprint-12', name: 'Sprint 12', date: '2026-09-03', status: 'active' },
      { id: 'sprint-13', name: 'Sprint 13', date: '2026-09-18', status: 'upcoming' },
    ],
  },
  { id: 'phantom', name: 'Phantom Studio', iconColor: '#7B5EA7', lastActive: '3h ago', isPinned: true, isStarred: true, sprints: DEFAULT_SPRINTS_FACTORY('phantom') },
  { id: 'blessed', name: 'Blessed Bites', iconColor: '#D97736', lastActive: '17h ago', isPinned: true, isStarred: true, sprints: DEFAULT_SPRINTS_FACTORY('blessed') },
  { id: 'pulse', name: 'Pulse.os', iconColor: '#85984A', lastActive: '21h ago', isPinned: true, isStarred: true, sprints: DEFAULT_SPRINTS_FACTORY('pulse') },
  { id: 'nbti', name: 'NBTI Investor readiness', iconColor: '#C84C4C', lastActive: '2d ago', isPinned: true, isStarred: true, sprints: DEFAULT_SPRINTS_FACTORY('nbti') },
  { id: 'agency', name: 'Agency Website', iconColor: '#3FA870', lastActive: '2d ago', isPinned: true, isStarred: true, sprints: DEFAULT_SPRINTS_FACTORY('agency') },
  { id: 'admin-hr', name: 'Admin / HR / Finance', iconColor: '#3B7BA8', lastActive: '4d ago', isPinned: false, isStarred: false, sprints: DEFAULT_SPRINTS_FACTORY('admin-hr') },
  { id: 'client-delivery', name: 'Client delivery', iconColor: '#4E752D', lastActive: '5d ago', isPinned: false, isStarred: false, sprints: DEFAULT_SPRINTS_FACTORY('client-delivery') },
  { id: 'doc-mgmt', name: 'Document Management', iconColor: '#2FA3A3', lastActive: '4d ago', isPinned: false, isStarred: false, sprints: DEFAULT_SPRINTS_FACTORY('doc-mgmt') },
  { id: 'onboarding', name: 'Onboarding', iconColor: '#D97736', lastActive: '2d ago', isPinned: false, isStarred: false, sprints: DEFAULT_SPRINTS_FACTORY('onboarding') },
  { id: 'people-policy', name: 'People policy', iconColor: '#C84C4C', lastActive: '4d ago', isPinned: false, isStarred: false, sprints: DEFAULT_SPRINTS_FACTORY('people-policy') },
  { id: 'valerie', name: 'Valerie - Personal', iconColor: '#3F968A', lastActive: '5d ago', isPinned: false, isStarred: false, sprints: DEFAULT_SPRINTS_FACTORY('valerie') },
  { id: 'gcse', name: 'GCSE Revision App', iconColor: '#5C7238', lastActive: '1w ago', isPinned: false, isStarred: false, sprints: DEFAULT_SPRINTS_FACTORY('gcse') },
];

export function DeliverySubMenu({
  isCollapsed,
  onToggleCollapse,
  selectedProjectId,
  onSelectProject,
  selectedSprintId,
  onSelectSprint,
  selectedView,
  onSelectView,
  onOpenNewProject,
  projects: propProjects,
  onProjectsChange,
}: DeliverySubMenuProps) {
  const [projects, setProjects] = useState<DeliveryProject[]>(propProjects || FALLBACK_PROJECTS);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isProjectsExpanded, setIsProjectsExpanded] = useState(true);
  const [isViewsExpanded, setIsViewsExpanded] = useState(true);
  const [sortMode, setSortMode] = useState<'default' | 'last_active' | 'name'>('default');

  // Quick project creation modal state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectPortfolio, setNewProjectPortfolio] = useState('enterprise-os');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync propProjects if controlled
  useEffect(() => {
    if (propProjects && propProjects.length > 0) {
      setProjects(propProjects);
    }
  }, [propProjects]);

  // Load projects from database
  const loadProjects = async () => {
    try {
      setIsLoading(true);
      const data = await fetchDeliveryProjects();
      if (Array.isArray(data) && data.length > 0) {
        setProjects(data);
        if (onProjectsChange) onProjectsChange(data);
      }
    } catch (err) {
      console.error('Failed to load delivery projects from database:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();

    const handleRefresh = () => {
      loadProjects();
    };

    window.addEventListener('delivery:refresh_projects', handleRefresh);
    window.addEventListener('delivery:project_starred', handleRefresh);
    window.addEventListener('delivery:project_pinned', handleRefresh);

    return () => {
      window.removeEventListener('delivery:refresh_projects', handleRefresh);
      window.removeEventListener('delivery:project_starred', handleRefresh);
      window.removeEventListener('delivery:project_pinned', handleRefresh);
    };
  }, []);

  // Handle Pin Toggle
  const handleTogglePin = async (e: React.MouseEvent, project: DeliveryProject) => {
    e.stopPropagation();
    const nextPinned = !project.isPinned;

    // Optimistic UI update
    const updated = projects.map((p) =>
      p.id === project.id ? { ...p, isPinned: nextPinned } : p
    );
    setProjects(updated);
    if (onProjectsChange) onProjectsChange(updated);

    try {
      await toggleProjectPin(project.id, nextPinned);
      toast.info(
        nextPinned ? 'Project Pinned' : 'Project Unpinned',
        `"${project.name}" ${nextPinned ? 'pinned to top' : 'unpinned'}.`
      );
      window.dispatchEvent(new CustomEvent('delivery:activity_updated'));
    } catch (err: any) {
      // Revert on error
      setProjects(projects);
      if (onProjectsChange) onProjectsChange(projects);
      toast.error('Pin Failed', err.message || 'Could not update pin state');
    }
  };

  // Handle Star / Favourite Toggle
  const handleToggleStar = async (e: React.MouseEvent, project: DeliveryProject) => {
    e.stopPropagation();
    const nextStarred = !project.isStarred;

    // Optimistic UI update
    const updated = projects.map((p) =>
      p.id === project.id ? { ...p, isStarred: nextStarred } : p
    );
    setProjects(updated);
    if (onProjectsChange) onProjectsChange(updated);

    try {
      await toggleProjectStar(project.id, nextStarred);
      toast.info(
        nextStarred ? 'Added to Favourites' : 'Removed from Favourites',
        `"${project.name}" ${nextStarred ? 'marked as favourite' : 'removed from favourites'}.`
      );
      window.dispatchEvent(new CustomEvent('delivery:activity_updated'));
      window.dispatchEvent(new CustomEvent('delivery:project_starred', { detail: { id: project.id, isStarred: nextStarred } }));
    } catch (err: any) {
      // Revert on error
      setProjects(projects);
      if (onProjectsChange) onProjectsChange(projects);
      toast.error('Favourite Failed', err.message || 'Could not update favourite state');
    }
  };

  // Cycle sort modes: default (Pin & Star first) -> last_active -> name
  const cycleSortMode = () => {
    if (sortMode === 'default') {
      setSortMode('last_active');
      toast.info('Sorting Changed', 'Sorted by Last Active');
    } else if (sortMode === 'last_active') {
      setSortMode('name');
      toast.info('Sorting Changed', 'Sorted Alphabetically (A-Z)');
    } else {
      setSortMode('default');
      toast.info('Sorting Changed', 'Sorted by Pinned & Favourites first');
    }
  };

  // Handle Quick Project Creation
  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;

    try {
      setIsSubmitting(true);
      const created = await createDeliveryProject({
        name: newProjectName.trim(),
        portfolioId: newProjectPortfolio,
      });

      toast.success('Project Created', `"${created.name}" created successfully in DB.`);
      setIsCreateModalOpen(false);
      setNewProjectName('');

      // Refresh DB list and select newly created project
      await loadProjects();
      onSelectProject(created.id, created);
      window.dispatchEvent(new CustomEvent('delivery:activity_updated'));
    } catch (err: any) {
      toast.error('Create Project Failed', err.message || 'Failed to create project');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter and Sort projects
  const displayProjects = useMemo(() => {
    let list = projects.filter((p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (sortMode === 'last_active') {
      return [...list].sort((a, b) => (a.lastActive || '').localeCompare(b.lastActive || ''));
    }

    if (sortMode === 'name') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }

    // Default: pinned first, then starred, then alphabetical
    return [...list].sort((a, b) => {
      if (a.isPinned !== b.isPinned) {
        return a.isPinned ? -1 : 1;
      }
      if (a.isStarred !== b.isStarred) {
        return a.isStarred ? -1 : 1;
      }
      return a.name.localeCompare(b.name);
    });
  }, [projects, searchQuery, sortMode]);

  const selectedProject = projects.find((p) => p.id === selectedProjectId);

  if (isCollapsed) {
    return (
      <div className="w-12 bg-[#FCFBFA] dark:bg-[#181C1E] border-r border-stone/30 dark:border-stone/15 flex flex-col items-center py-4 shrink-0 select-none">
        <button
          type="button"
          onClick={onToggleCollapse}
          className="p-2 rounded-xl text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone/15 transition-colors cursor-pointer"
          title="Expand Delivery menu"
        >
          <PanelLeft className="w-4 h-4" />
        </button>
        <div className="mt-4 [writing-mode:vertical-lr] font-mono text-xs uppercase tracking-widest text-ink-4 font-semibold rotate-180">
          Spaces &amp; Views
        </div>
      </div>
    );
  }

  return (
    <aside className="w-68 bg-[#FCFBFA] dark:bg-[#181C1E] border-r border-stone/30 dark:border-stone/15 flex flex-col h-full shrink-0 select-none overflow-hidden transition-all duration-300">
      
      {/* 1. Header */}
      <div className="p-4 pb-3 border-b border-stone/20 dark:border-stone/10 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg border border-stone/30 dark:border-stone/20 bg-white dark:bg-[#202528] flex items-center justify-center text-[#4A5D64] shadow-2xs">
            <Boxes className="w-4 h-4" />
          </div>
          <div>
            <div className="font-serif font-bold text-sm text-ink dark:text-off-white leading-tight">
              Delivery
            </div>
            <div className="font-mono text-[10px] text-ink-4 uppercase tracking-wider">
              Spaces &amp; Views
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleCollapse}
          className="p-1.5 rounded-lg border border-stone/30 dark:border-stone/20 text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone/15 transition-colors cursor-pointer"
          title="Collapse Sub-menu"
        >
          <PanelLeftClose className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 2. Search */}
      <div className="px-3 pt-3 pb-2 shrink-0">
        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 text-ink-4 absolute left-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Search projects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white dark:bg-[#202528] border border-stone/30 dark:border-stone/20 rounded-xl pl-8 pr-3 py-1.5 font-mono text-xs text-ink dark:text-off-white placeholder:text-ink-4/70 outline-none focus:border-[#4A5D64] transition-colors"
          />
        </div>
      </div>

      {/* 3. Scrollable List */}
      <div className="flex-1 overflow-y-auto px-2 space-y-4 py-1 no-scrollbar [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        
        {/* PROJECTS SECTION */}
        <div>
          <div className="flex items-center justify-between px-2 py-1 text-ink-4">
            <button
              type="button"
              onClick={() => setIsProjectsExpanded(!isProjectsExpanded)}
              className="flex items-center gap-1 font-mono text-[10px] uppercase font-semibold tracking-wider hover:text-ink dark:hover:text-off-white transition-colors cursor-pointer"
            >
              <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${isProjectsExpanded ? '' : '-rotate-90'}`} />
              <span>Projects ({projects.length})</span>
            </button>

            <div className="flex items-center gap-1">
              {/* Sort Mode Cycle Button */}
              <button
                type="button"
                onClick={cycleSortMode}
                className="flex items-center gap-1 px-1.5 py-0.5 rounded-md hover:bg-stone/20 text-[9.5px] font-mono text-ink-4 hover:text-ink transition-colors cursor-pointer"
                title={`Sort: ${sortMode === 'default' ? 'Pinned & Starred First' : sortMode === 'last_active' ? 'Last Active' : 'Alphabetical (A-Z)'}`}
              >
                <ArrowUpDown className="w-2.5 h-2.5" />
                <span className="truncate max-w-[65px]">
                  {sortMode === 'default' ? 'Pins' : sortMode === 'last_active' ? 'Active' : 'A-Z'}
                </span>
              </button>

              {/* Add Project Button */}
              <button
                type="button"
                onClick={() => {
                  if (onOpenNewProject) {
                    onOpenNewProject();
                  } else {
                    setIsCreateModalOpen(true);
                  }
                }}
                className="p-1 hover:bg-stone/20 rounded text-ink-4 hover:text-ink transition-colors cursor-pointer"
                title="New Project"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>

          {isProjectsExpanded && (
            <div className="space-y-1 mt-1">
              {displayProjects.map((project) => {
                const isSelected = project.id === selectedProjectId;

                return (
                  <div key={project.id} className="space-y-1">
                    <div
                      onClick={() => onSelectProject(project.id, project)}
                      className={`group px-2.5 py-2 rounded-xl transition-all cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'bg-[#EAE8E1] dark:bg-[#252B2E] text-ink dark:text-off-white shadow-2xs font-semibold'
                          : 'text-ink-2 dark:text-slate-light hover:bg-stone/15 hover:text-ink dark:hover:text-off-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-xs shrink-0 shadow-2xs"
                          style={{ backgroundColor: project.iconColor || '#3E4F55' }}
                        />
                        <span className="font-serif text-xs truncate">
                          {project.name}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {project.lastActive && (
                          <span className="font-mono text-[9px] text-ink-4 mr-0.5">
                            {project.lastActive}
                          </span>
                        )}

                        {/* Interactive Pin Toggle Button */}
                        <button
                          type="button"
                          onClick={(e) => handleTogglePin(e, project)}
                          className={`p-1 rounded hover:bg-stone/25 dark:hover:bg-white/10 transition-all cursor-pointer ${
                            project.isPinned
                              ? 'text-[#3E4F55] dark:text-[#A7D180]'
                              : 'text-ink-4/40 hover:text-ink-3'
                          }`}
                          title={project.isPinned ? 'Unpin project' : 'Pin project to top'}
                        >
                          <Pin
                            className={`w-3 h-3 transition-transform ${
                              project.isPinned
                                ? 'fill-current rotate-45 scale-110'
                                : 'group-hover:text-ink-4'
                            }`}
                          />
                        </button>

                        {/* Interactive Star / Favourite Toggle Button */}
                        <button
                          type="button"
                          onClick={(e) => handleToggleStar(e, project)}
                          className={`p-1 rounded hover:bg-stone/25 dark:hover:bg-white/10 transition-all cursor-pointer ${
                            project.isStarred
                              ? 'text-[#F5B745]'
                              : 'text-ink-4/40 hover:text-[#F5B745]'
                          }`}
                          title={project.isStarred ? 'Remove from favourites' : 'Mark as favourite'}
                        >
                          <Star
                            className={`w-3 h-3 transition-transform ${
                              project.isStarred
                                ? 'fill-[#F5B745] scale-110'
                                : 'group-hover:text-[#F5B745]'
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Nested Sprints for selected project */}
                    {isSelected && project.sprints && project.sprints.length > 0 && (
                      <div className="ml-5 pl-2 border-l border-stone/30 dark:border-stone/20 space-y-1 py-1">
                        <div className="font-mono text-[8.5px] uppercase tracking-widest text-ink-4 font-bold px-1.5 py-0.5">
                          SPRINTS
                        </div>
                        {project.sprints.map((sprint) => {
                          const isSprintActive = sprint.id === selectedSprintId;

                          return (
                            <button
                              key={sprint.id}
                              type="button"
                              onClick={() => onSelectSprint(sprint.id, sprint)}
                              className={`w-full text-left px-2 py-1.5 rounded-lg font-mono text-[11px] transition-all flex items-center justify-between cursor-pointer ${
                                isSprintActive
                                  ? 'bg-white dark:bg-[#1E2427] text-ink dark:text-off-white font-bold shadow-2xs'
                                  : 'text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-white/50 dark:hover:bg-white/5'
                              }`}
                            >
                              <div className="flex items-center gap-2 truncate">
                                {sprint.status === 'completed' && (
                                  <CheckCircle2 className="w-3 h-3 text-[#4F732C] shrink-0" />
                                )}
                                {sprint.status === 'active' && (
                                  <PlayCircle className="w-3 h-3 text-[#4A5D64] shrink-0 fill-[#4A5D64]/20" />
                                )}
                                {sprint.status === 'upcoming' && (
                                  <Circle className="w-3 h-3 text-stone shrink-0" />
                                )}
                                <span className="truncate">{sprint.name}</span>
                              </div>
                              <span className="text-[9px] text-ink-4 shrink-0">
                                {sprint.date}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* View all records */}
              <button
                type="button"
                onClick={() => onSelectView('portfolios')}
                className="w-full flex items-center gap-2 px-2.5 py-2 font-mono text-[11px] text-ink-4 hover:text-ink dark:hover:text-off-white transition-colors cursor-pointer"
              >
                <FolderOpen className="w-3.5 h-3.5 text-olive" />
                <span>View all project portfolios →</span>
              </button>
            </div>
          )}
        </div>

        {/* VIEWS SECTION */}
        <div className="pt-2 border-t border-stone/20 dark:border-stone/10">
          <button
            type="button"
            onClick={() => setIsViewsExpanded(!isViewsExpanded)}
            className="w-full flex items-center justify-between px-2 py-1 text-ink-4 font-mono text-[10px] uppercase font-semibold tracking-wider hover:text-ink transition-colors cursor-pointer"
          >
            <span>Views</span>
            <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${isViewsExpanded ? '' : '-rotate-90'}`} />
          </button>

          {isViewsExpanded && (
            <div className="space-y-0.5 mt-1">
              {[
                { id: 'board' as DeliveryTab, label: 'Kaban', icon: Kanban },
                { id: 'list' as DeliveryTab, label: 'List', icon: ListTodo },
                { id: 'dashboard' as DeliveryTab, label: 'Dashboard', icon: LayoutDashboard },
                { id: 'timeline' as DeliveryTab, label: 'Timeline', icon: GitCommitHorizontal },
                { id: 'calendar' as DeliveryTab, label: 'Calendar', icon: Calendar },
                { id: 'workload' as DeliveryTab, label: 'Workload', icon: Users2, badge: '113%' },
                { id: 'portfolios' as DeliveryTab, label: 'Portfolios', icon: Briefcase },
                { id: 'backlog' as DeliveryTab, label: 'Backlog', icon: Layers },
                { id: 'files' as DeliveryTab, label: 'Files & Evidence', icon: FileText },
              ].map((view) => {
                const isViewSelected = selectedView === view.id;
                const Icon = view.icon;

                return (
                  <button
                    key={view.id}
                    type="button"
                    onClick={() => onSelectView(view.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl font-mono text-xs transition-all cursor-pointer ${
                      isViewSelected
                        ? 'bg-[#37454A] text-white shadow-xs font-semibold'
                        : 'text-ink-2 dark:text-slate-light hover:text-ink dark:hover:text-off-white hover:bg-stone/15'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className={`w-3.5 h-3.5 ${isViewSelected ? 'text-white' : 'text-ink-4'}`} />
                      <span className="truncate">{view.label}</span>
                    </div>

                    {view.badge && (
                      <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold font-mono bg-red-500/15 text-red-600 dark:text-red-400">
                        {view.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 4. Sub-Menu Footer */}
      <div className="p-3 border-t border-stone/20 dark:border-stone/10 flex items-center justify-between bg-[#F8F7F2] dark:bg-[#15191B] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-[#47B881] shrink-0" />
          <span className="font-serif text-xs font-semibold text-ink dark:text-off-white truncate">
            {selectedProject?.name || 'Kaizen.os'}
          </span>
        </div>
        <span className="px-2 py-0.5 rounded-full font-mono text-[9.5px] font-bold tracking-wider uppercase bg-[#E5EFDB] dark:bg-[#2A3B22] text-[#4E752D] dark:text-[#A7D180] border border-[#D1E3C0] dark:border-[#384F2E]">
          On Track
        </span>
      </div>

      {/* Quick Add Project Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FAF9F5] dark:bg-[#1A1F22] border border-stone/30 dark:border-stone/20 rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-stone/20 dark:border-stone/10 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#3E4F55] text-white flex items-center justify-center">
                  <FolderPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base text-ink dark:text-off-white">
                    Initialize New Project
                  </h3>
                  <p className="font-mono text-xs text-ink-4">
                    Creates project space &amp; sprint backlog in database
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 rounded-lg text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone/20 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="block font-mono text-xs font-semibold text-ink-2 dark:text-slate-light mb-1.5">
                  Project Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Apex Mobile Client"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  className="w-full bg-white dark:bg-[#22272A] border border-stone/30 dark:border-stone/20 rounded-xl px-3.5 py-2 text-sm text-ink dark:text-off-white focus:outline-none focus:border-[#4A5D64]"
                />
              </div>

              <div>
                <label className="block font-mono text-xs font-semibold text-ink-2 dark:text-slate-light mb-1.5">
                  Target Portfolio
                </label>
                <select
                  value={newProjectPortfolio}
                  onChange={(e) => setNewProjectPortfolio(e.target.value)}
                  className="w-full bg-white dark:bg-[#22272A] border border-stone/30 dark:border-stone/20 rounded-xl px-3.5 py-2 text-sm text-ink dark:text-off-white focus:outline-none focus:border-[#4A5D64]"
                >
                  <option value="enterprise-os">Enterprise OS &amp; Internal Systems</option>
                  <option value="client-ecosystems">Client Ecosystems &amp; Products</option>
                  <option value="investor-governance">Investor &amp; Leadership Governance</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone/20 dark:border-stone/10">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone/30 dark:border-stone/20 text-xs font-mono text-ink-3 dark:text-slate-light hover:bg-stone/10 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !newProjectName.trim()}
                  className="px-4 py-2 rounded-xl bg-[#37454A] hover:bg-[#2D393E] text-white text-xs font-mono font-bold flex items-center gap-1.5 transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Creating...</span>
                    </>
                  ) : (
                    <span>Create Project</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </aside>
  );
}
