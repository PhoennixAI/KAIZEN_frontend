'use client';

import React, { useState } from 'react';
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
  Boxes
} from 'lucide-react';
import { DeliveryProject, DeliveryTab } from './types';

interface DeliverySubMenuProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  selectedProjectId: string;
  onSelectProject: (id: string) => void;
  selectedSprintId: string;
  onSelectSprint: (id: string) => void;
  selectedView: DeliveryTab;
  onSelectView: (view: DeliveryTab) => void;
  onOpenNewProject?: () => void;
}

const PROJECTS_DATA: DeliveryProject[] = [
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
  { id: 'phantom', name: 'Phantom Studio', iconColor: '#7B5EA7', lastActive: '3h ago', isPinned: true, isStarred: true },
  { id: 'blessed', name: 'Blessed Bites', iconColor: '#D97736', lastActive: '17h ago', isPinned: true, isStarred: true },
  { id: 'pulse', name: 'Pulse.os', iconColor: '#85984A', lastActive: '21h ago', isPinned: true, isStarred: true },
  { id: 'nbti', name: 'NBTI Investor rea...', iconColor: '#C84C4C', lastActive: '2d ago', isPinned: true, isStarred: true },
  { id: 'agency', name: 'Agency Website', iconColor: '#3FA870', lastActive: '2d ago', isPinned: true, isStarred: true },
  { id: 'admin-hr', name: 'Admin / HR / Fina...', iconColor: '#3B7BA8', lastActive: '4d ago', isPinned: true, isStarred: true },
  { id: 'doc-mgmt', name: 'Document Manageme...', iconColor: '#2FA3A3', lastActive: '4d ago', isPinned: true, isStarred: true },
  { id: 'valerie', name: 'Valerie - Personal', iconColor: '#3F968A', lastActive: '5d ago', isPinned: true, isStarred: true },
  { id: 'gcse', name: 'GCSE Revision App', iconColor: '#5C7238', lastActive: '1w ago', isPinned: true, isStarred: true },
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
}: DeliverySubMenuProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isProjectsExpanded, setIsProjectsExpanded] = useState(true);
  const [isViewsExpanded, setIsViewsExpanded] = useState(true);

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

  const filteredProjects = PROJECTS_DATA.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
      <div className="flex-1 overflow-y-auto px-2 space-y-4 py-1">
        
        {/* PROJECTS SECTION */}
        <div>
          <div className="flex items-center justify-between px-2 py-1 text-ink-4">
            <button
              type="button"
              onClick={() => setIsProjectsExpanded(!isProjectsExpanded)}
              className="flex items-center gap-1 font-mono text-[10px] uppercase font-semibold tracking-wider hover:text-ink dark:hover:text-off-white transition-colors cursor-pointer"
            >
              <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${isProjectsExpanded ? '' : '-rotate-90'}`} />
              <span>Projects ({PROJECTS_DATA.length})</span>
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                className="flex items-center gap-1 text-[10px] font-mono text-ink-4 hover:text-ink transition-colors cursor-pointer"
                title="Sort by Last Active"
              >
                <ArrowUpDown className="w-2.5 h-2.5" />
                <span>Last Active</span>
              </button>
              <button
                type="button"
                onClick={onOpenNewProject}
                className="p-1 hover:bg-stone/20 rounded text-ink-4 hover:text-ink transition-colors cursor-pointer"
                title="New Project"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>

          {isProjectsExpanded && (
            <div className="space-y-1 mt-1">
              {filteredProjects.map((project) => {
                const isSelected = project.id === selectedProjectId;

                return (
                  <div key={project.id} className="space-y-1">
                    <div
                      onClick={() => onSelectProject(project.id)}
                      className={`group px-2.5 py-2 rounded-xl transition-all cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'bg-[#EAE8E1] dark:bg-[#252B2E] text-ink dark:text-off-white shadow-2xs font-semibold'
                          : 'text-ink-2 dark:text-slate-light hover:bg-stone/15 hover:text-ink dark:hover:text-off-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-xs shrink-0 shadow-2xs"
                          style={{ backgroundColor: project.iconColor }}
                        />
                        <span className="font-serif text-xs truncate">
                          {project.name}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="font-mono text-[9px] text-ink-4">
                          {project.lastActive}
                        </span>
                        <Pin className="w-3 h-3 text-ink-4/60 group-hover:text-ink-4 transition-colors" />
                        <Star className="w-3 h-3 text-ink-4/60 group-hover:text-[#F5B745] transition-colors" />
                      </div>
                    </div>

                    {/* Nested Sprints for Kaizen.os (or selected project) */}
                    {isSelected && project.sprints && (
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
                              onClick={() => onSelectSprint(sprint.id)}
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
                className="w-full flex items-center gap-2 px-2.5 py-2 font-mono text-[11px] text-ink-4 hover:text-ink dark:hover:text-off-white transition-colors cursor-pointer"
              >
                <FolderOpen className="w-3.5 h-3.5 text-olive" />
                <span>View all project records →</span>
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
                { id: 'board' as DeliveryTab, label: 'Board', icon: Kanban },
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
            Kaizen.os
          </span>
        </div>
        <span className="px-2 py-0.5 rounded-full font-mono text-[9.5px] font-bold tracking-wider uppercase bg-[#E5EFDB] dark:bg-[#2A3B22] text-[#4E752D] dark:text-[#A7D180] border border-[#D1E3C0] dark:border-[#384F2E]">
          On Track
        </span>
      </div>
    </aside>
  );
}
