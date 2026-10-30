'use client';

import React, { useState, useCallback } from 'react';
import { DeliverySubMenu } from './DeliverySubMenu';
import { DeliveryHeader } from './DeliveryHeader';
import { DeliveryMetricsBar } from './DeliveryMetricsBar';
import { DeliveryBoard } from './DeliveryBoard';
import { DecisionsLiveFeedPane } from './DecisionsLiveFeedPane';
import { KairosActivityLedgerModal } from './KairosActivityLedgerModal';
import { DeliveryActivityTicker } from './DeliveryActivityTicker';
import { SprintLifecycleModal } from './SprintLifecycleModal';
import { DeliveryTab, DeliveryProject } from './types';
import { toast } from '@/lib/toast';

import { useSearchParams, usePathname, useRouter } from 'next/navigation';
import { CreateProjectModal } from './CreateProjectModal';

import {
  OverviewTab,
  ListTab,
  TimelineTab,
  DashboardTab,
  CalendarTab,
  WorkloadTab,
  PortfoliosTab,
  BacklogTab,
  FilesTab,
  ArchiveTab,
  ProjectsTab
} from './tabs';

export function AdminDeliveryDashboard() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const initialViewParam = searchParams?.get('view') as DeliveryTab | null;
  const isProjectsRoute = pathname?.endsWith('/delivery/projects');

  const [isSubMenuCollapsed, setIsSubMenuCollapsed] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  const [isWideBoard, setIsWideBoard] = useState(false);
  const [isSprintModalOpen, setIsSprintModalOpen] = useState(false);
  const [isCreateProjectModalOpen, setIsCreateProjectModalOpen] = useState(false);
  const [isDecisionsPaneOpen, setIsDecisionsPaneOpen] = useState(false);
  const [isLedgerModalOpen, setIsLedgerModalOpen] = useState(false);

  const [workspaceProjects, setWorkspaceProjects] = useState<DeliveryProject[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState('kaizen');
  const [selectedProjectName, setSelectedProjectName] = useState('Kaizen.os');
  const [selectedProjectKey, setSelectedProjectKey] = useState('KZN');
  const [isProjectStarred, setIsProjectStarred] = useState(true);
  const [selectedSprintId, setSelectedSprintId] = useState('sprint-12');
  const [selectedSprintName, setSelectedSprintName] = useState('Sprint 12');
  const [selectedView, setSelectedView] = useState<DeliveryTab>(
    initialViewParam || (isProjectsRoute ? 'projects' : 'board')
  );
  const [isProjectLoading, setIsProjectLoading] = useState(false);
  const [boardMetrics, setBoardMetrics] = useState({
    needsDecision: 3,
    blocked: 2,
    working: 7,
    completed: 6,
  });

  const handleMetricsUpdate = useCallback(
    (newMetrics: { needsDecision: number; blocked: number; working: number; completed: number }) => {
      setBoardMetrics((prev) => {
        if (
          prev.needsDecision === newMetrics.needsDecision &&
          prev.blocked === newMetrics.blocked &&
          prev.working === newMetrics.working &&
          prev.completed === newMetrics.completed
        ) {
          return prev;
        }
        return newMetrics;
      });
    },
    []
  );

  const projectNameMap: Record<string, string> = {
    kaizen: 'Kaizen.os',
    phantom: 'Phantom Studio',
    blessed: 'Blessed Bites',
    pulse: 'Pulse.os',
    nbti: 'NBTI Investor readiness',
    agency: 'Agency Website',
    'admin-hr': 'Admin / HR / Finance',
    'client-delivery': 'Client delivery',
    'doc-mgmt': 'Document Management',
    onboarding: 'Onboarding',
    'people-policy': 'People policy',
    valerie: 'Valerie - Personal',
    gcse: 'GCSE Revision App',
  };

  const projectKeyMap: Record<string, string> = {
    kaizen: 'KZN',
    phantom: 'PHN',
    blessed: 'BB',
    pulse: 'PLS',
    nbti: 'INV',
    agency: 'AGY',
    'admin-hr': 'ADM',
    'client-delivery': 'CDL',
    'doc-mgmt': 'DOC',
    onboarding: 'ONB',
    'people-policy': 'POL',
    valerie: 'VAL',
    gcse: 'GCS',
  };

  const handleSelectProject = useCallback(
    (id: string, project?: DeliveryProject) => {
      setSelectedProjectId(id);
      const name = project?.name || projectNameMap[id] || id;
      setSelectedProjectName(name);
      const key =
        projectKeyMap[id] ||
        (project?.key?.replace(/^PAI-/, '') || id.substring(0, 3)).toUpperCase();
      setSelectedProjectKey(key);
      setIsProjectLoading(true);
      if (project?.isStarred !== undefined) {
        setIsProjectStarred(project.isStarred);
      }
      if (project?.sprints && project.sprints.length > 0) {
        const active = project.sprints.find((s) => s.status === 'active');
        const chosen = active || project.sprints[0];
        setSelectedSprintId(chosen.id);
        setSelectedSprintName(chosen.name);
      }
      // If user was on projects tab, clicking a project restores/switches to board view
      if (selectedView === 'projects') {
        setSelectedView('board');
        if (pathname?.includes('/delivery/projects')) {
          router.push('/dashboard/admin/delivery');
        }
      }
    },
    [projectNameMap, projectKeyMap, selectedView, pathname, router]
  );

  const handleSelectSprint = useCallback(
    (sprintId: string, sprint?: any) => {
      setSelectedSprintId(sprintId);
      if (sprint?.name) {
        setSelectedSprintName(sprint.name);
      } else {
        const num = sprintId.match(/\d+/)?.[0];
        setSelectedSprintName(num ? `Sprint ${num}` : sprintId.replace('-', ' '));
      }
      // If user was on projects tab, clicking a sprint restores/switches to board view
      if (selectedView === 'projects') {
        setSelectedView('board');
        if (pathname?.includes('/delivery/projects')) {
          router.push('/dashboard/admin/delivery');
        }
      }
    },
    [selectedView, pathname, router]
  );

  return (
    <div className="flex h-full w-full overflow-hidden bg-[#F8F7F2] dark:bg-[#15191C]">
      
      {/* 1. Left Secondary Sub-menu (Appears upon clicking Delivery) */}
      <DeliverySubMenu
        isCollapsed={isSubMenuCollapsed}
        onToggleCollapse={() => setIsSubMenuCollapsed(!isSubMenuCollapsed)}
        selectedProjectId={selectedProjectId}
        onSelectProject={handleSelectProject}
        selectedSprintId={selectedSprintId}
        onSelectSprint={handleSelectSprint}
        selectedView={selectedView}
        onSelectView={(view) => {
          setSelectedView(view);
        }}
        onOpenNewProject={() => {
          setIsCreateProjectModalOpen(true);
        }}
        onProjectsChange={(projs) => {
          setWorkspaceProjects(projs);
        }}
      />

      {/* 2. Main Delivery Canvas Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        
        {/* Top Header with Tab Bar - Always visible across all views including projects */}
        <DeliveryHeader
          selectedProjectId={selectedProjectId}
          selectedProjectName={selectedProjectName}
          selectedSprintName={selectedSprintName}
          isStarred={isProjectStarred}
          activeTab={selectedView}
          onSelectTab={(tab) => {
            setSelectedView(tab);
            if (tab !== 'projects' && pathname?.includes('/delivery/projects')) {
              router.push('/dashboard/admin/delivery');
            }
          }}
          onOpenSprintModal={() => setIsSprintModalOpen(true)}
          onOpenKairos={() => {
            toast.info('Kairos Command', 'Kairos delivery insights assistant active.');
          }}
          projects={workspaceProjects}
          onSelectProject={handleSelectProject}
        />

        {/* Dynamic Canvas Area by Tab */}
        <div className={`flex-1 flex flex-col min-h-0 ${selectedView === 'board' ? 'overflow-hidden' : 'overflow-y-auto'}`}>
          {selectedView === 'projects' && (
            <ProjectsTab
              onSelectProject={(projectId, proj) => {
                handleSelectProject(projectId, proj);
              }}
              onNavigateToBoard={() => {
                setSelectedView('board');
                if (pathname?.includes('/delivery/projects')) {
                  router.push('/dashboard/admin/delivery');
                }
              }}
              onNavigateToArchiveVault={() => setSelectedView('archive')}
            />
          )}

          {selectedView === 'board' && (
            <>
              {/* Metrics bar with Compact and Wide Board toggles */}
              <DeliveryMetricsBar
                isCompact={isCompact}
                onToggleCompact={() => setIsCompact(!isCompact)}
                isWideBoard={isWideBoard}
                onToggleWideBoard={() => setIsWideBoard(!isWideBoard)}
                projectKey={selectedProjectKey}
                projectName={selectedProjectName}
                sprintName={selectedSprintName}
                metrics={boardMetrics}
              />

              {/* Core Content Area: Board + Agent Pane */}
              <div className="flex-1 flex min-h-0 overflow-hidden relative">
                {/* Kanban Board */}
                <DeliveryBoard
                  selectedProjectId={selectedProjectId}
                  selectedSprintId={selectedSprintId}
                  selectedProjectName={selectedProjectName}
                  onOpenSprintModal={() => setIsSprintModalOpen(true)}
                  onOpenKairos={() => {
                    toast.info('Kairos Command', 'Kairos delivery insights assistant active.');
                  }}
                  isWideBoard={isWideBoard}
                  onToggleWideBoard={() => setIsWideBoard(!isWideBoard)}
                  onMetricsUpdate={handleMetricsUpdate}
                  isLoading={isProjectLoading}
                  onLoadingChange={setIsProjectLoading}
                />

                {/* Right Decisions & Live Feed Pane (Replaced DeliveryAgentPane per design) */}
                <DecisionsLiveFeedPane
                  isOpen={isDecisionsPaneOpen}
                  onClose={() => setIsDecisionsPaneOpen(false)}
                  onOpenLedger={() => setIsLedgerModalOpen(true)}
                />
              </div>
            </>
          )}

          {selectedView === 'overview' && (
            <OverviewTab
              onNavigateToBoard={() => setSelectedView('board')}
              selectedProjectId={selectedProjectId}
              selectedProjectName={selectedProjectName}
            />
          )}

          {selectedView === 'list' && (
            <ListTab
              selectedProjectId={selectedProjectId}
              selectedProjectName={selectedProjectName}
              selectedProjectKey={selectedProjectKey}
              selectedSprintId={selectedSprintId}
              selectedSprintName={selectedSprintName}
              onOpenSprintModal={() => setIsSprintModalOpen(true)}
            />
          )}

          {selectedView === 'timeline' && (
            <TimelineTab />
          )}

          {selectedView === 'dashboard' && (
            <DashboardTab
              selectedProjectId={selectedProjectId}
              selectedProjectName={selectedProjectName}
            />
          )}

          {selectedView === 'calendar' && (
            <CalendarTab
              selectedProjectId={selectedProjectId}
              selectedProjectName={selectedProjectName}
              selectedProjectKey={selectedProjectKey}
              selectedSprintId={selectedSprintId}
            />
          )}

          {selectedView === 'workload' && (
            <WorkloadTab onOpenSprintModal={() => setIsSprintModalOpen(true)} />
          )}

          {selectedView === 'portfolios' && (
            <PortfoliosTab
              selectedProjectId={selectedProjectId}
              onSelectProject={(projectId) => {
                setSelectedProjectId(projectId);
                if (projectNameMap[projectId]) {
                  setSelectedProjectName(projectNameMap[projectId]);
                }
              }}
              onNavigateToBoard={() => setSelectedView('board')}
            />
          )}

          {selectedView === 'backlog' && (
            <BacklogTab
              selectedProjectId={selectedProjectId}
              selectedProjectName={selectedProjectName}
              selectedProjectKey={selectedProjectKey}
              selectedSprintId={selectedSprintId}
              selectedSprintName={selectedSprintName}
              onNavigateToBoard={() => setSelectedView('board')}
            />
          )}

          {selectedView === 'files' && (
            <FilesTab />
          )}

          {selectedView === 'archive' && (
            <ArchiveTab onNavigateToProjects={() => setSelectedView('projects')} />
          )}
        </div>

        {/* 3. Bottom Activity Ticker */}
        <DeliveryActivityTicker />
      </div>

      {/* Create Project Modal */}
      <CreateProjectModal
        isOpen={isCreateProjectModalOpen}
        onClose={() => setIsCreateProjectModalOpen(false)}
        onProjectCreated={(newProj) => {
          setSelectedProjectId(newProj.id);
          setSelectedProjectName(newProj.name);
          setSelectedView('board');
        }}
      />

      {/* 4. Slide-over drawer when Decisions & Live Feed is open on non-board tabs (e.g. Dashboard view) */}
      {selectedView !== 'board' && isDecisionsPaneOpen && (
        <div className="fixed inset-y-0 right-0 z-50 flex shadow-2xl animate-fadeIn">
          <div
            className="fixed inset-0 bg-black/25 backdrop-blur-2xs transition-opacity"
            onClick={() => setIsDecisionsPaneOpen(false)}
          />
          <div className="relative z-10 flex h-full">
            <DecisionsLiveFeedPane
              isOpen={isDecisionsPaneOpen}
              onClose={() => setIsDecisionsPaneOpen(false)}
              onOpenLedger={() => setIsLedgerModalOpen(true)}
            />
          </div>
        </div>
      )}

      {/* 5. Permanent Right Edge Sticky Button (Visible when Decisions pane is collapsed) */}
      {!isDecisionsPaneOpen && (
        <button
          type="button"
          onClick={() => setIsDecisionsPaneOpen(true)}
          className="fixed right-0 top-1/2 -translate-y-1/2 z-40 bg-[#1A1F22] hover:bg-[#252C30] text-white py-3.5 px-1.5 rounded-l-xl shadow-lg border-l border-y border-stone/30 flex flex-col items-center gap-2 cursor-pointer transition-all hover:pr-2 select-none group"
          title="Open Decisions & Live Feed"
        >
          <span className="w-2 h-2 rounded-full bg-[#4E752D]" />
          <span className="[writing-mode:vertical-rl] rotate-180 font-mono text-[9px] uppercase font-bold tracking-widest text-[#FAF9F5] select-none">
            DECISIONS &amp; LIVE FEED
          </span>
          <span className="w-4 h-4 rounded-full bg-[#D94F4F] text-white font-mono text-[9px] font-bold flex items-center justify-center">
            3
          </span>
        </button>
      )}

      {/* 6. Sprint Lifecycle & Transition Modal (Matching sprint.png) */}
      <SprintLifecycleModal
        isOpen={isSprintModalOpen}
        onClose={() => setIsSprintModalOpen(false)}
        onCompleteSprint={() => {
          setSelectedSprintId('sprint-13');
        }}
      />

      {/* 7. Kairos Activity Ledger & Audit Trail Modal (Matching Screenshot 4) */}
      <KairosActivityLedgerModal
        isOpen={isLedgerModalOpen}
        onClose={() => setIsLedgerModalOpen(false)}
      />
    </div>
  );
}
