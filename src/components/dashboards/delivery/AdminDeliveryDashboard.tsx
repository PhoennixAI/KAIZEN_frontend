'use client';

import React, { useState } from 'react';
import { DeliverySubMenu } from './DeliverySubMenu';
import { DeliveryHeader } from './DeliveryHeader';
import { DeliveryMetricsBar } from './DeliveryMetricsBar';
import { DeliveryBoard } from './DeliveryBoard';
import { DeliveryAgentPane } from './DeliveryAgentPane';
import { DeliveryActivityTicker } from './DeliveryActivityTicker';
import { SprintLifecycleModal } from './SprintLifecycleModal';
import { DeliveryTab } from './types';
import { toast } from '@/lib/toast';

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
  ArchiveTab
} from './tabs';

export function AdminDeliveryDashboard() {
  const [isSubMenuCollapsed, setIsSubMenuCollapsed] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  const [isWideBoard, setIsWideBoard] = useState(false);
  const [isSprintModalOpen, setIsSprintModalOpen] = useState(false);

  const [selectedProjectId, setSelectedProjectId] = useState('kaizen');
  const [selectedSprintId, setSelectedSprintId] = useState('sprint-12');
  const [selectedView, setSelectedView] = useState<DeliveryTab>('board');

  const projectNameMap: Record<string, string> = {
    kaizen: 'Kaizen.os',
    phantom: 'Phantom Studio',
    blessed: 'Blessed Bites',
    pulse: 'Pulse.os',
    nbti: 'NBTI Investor readiness',
    agency: 'Agency Website',
    'admin-hr': 'Admin / HR / Finance',
    'doc-mgmt': 'Document Management',
    valerie: 'Valerie - Personal',
    gcse: 'GCSE Revision App',
  };

  const currentProjectName = projectNameMap[selectedProjectId] || 'Kaizen.os';

  return (
    <div className="flex h-full w-full overflow-hidden bg-[#F8F7F2] dark:bg-[#15191C]">
      
      {/* 1. Left Secondary Sub-menu (Appears upon clicking Delivery) */}
      <DeliverySubMenu
        isCollapsed={isSubMenuCollapsed}
        onToggleCollapse={() => setIsSubMenuCollapsed(!isSubMenuCollapsed)}
        selectedProjectId={selectedProjectId}
        onSelectProject={(id) => {
          setSelectedProjectId(id);
          toast.info('Project Selected', `Switched to ${projectNameMap[id] || id}`);
        }}
        selectedSprintId={selectedSprintId}
        onSelectSprint={(sprintId) => {
          setSelectedSprintId(sprintId);
          toast.info('Sprint Selected', `Viewing ${sprintId.replace('-', ' ')}`);
        }}
        selectedView={selectedView}
        onSelectView={(view) => {
          setSelectedView(view);
        }}
        onOpenNewProject={() => {
          toast.info('New Project', 'Project initialization drawer.');
        }}
      />

      {/* 2. Main Delivery Canvas Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        
        {/* Top Header with Tab Bar (Excludes Projects as requested) */}
        <DeliveryHeader
          selectedProjectName={currentProjectName}
          activeTab={selectedView}
          onSelectTab={(tab) => setSelectedView(tab)}
          onOpenSprintModal={() => setIsSprintModalOpen(true)}
          onOpenKairos={() => {
            toast.info('Kairos Command', 'Kairos delivery insights assistant active.');
          }}
        />

        {/* Dynamic Canvas Area by Tab */}
        <div className={`flex-1 flex flex-col min-h-0 ${selectedView === 'board' ? 'overflow-hidden' : 'overflow-y-auto'}`}>
          {selectedView === 'board' && (
            <>
              {/* Metrics bar with Compact and Wide Board toggles */}
              <DeliveryMetricsBar
                isCompact={isCompact}
                onToggleCompact={() => setIsCompact(!isCompact)}
                isWideBoard={isWideBoard}
                onToggleWideBoard={() => setIsWideBoard(!isWideBoard)}
              />

              {/* Core Content Area: Board + Agent Pane */}
              <div className="flex-1 flex min-h-0 overflow-hidden relative">
                {/* Kanban Board */}
                <DeliveryBoard
                  onOpenSprintModal={() => setIsSprintModalOpen(true)}
                  onOpenKairos={() => {
                    toast.info('Kairos Command', 'Kairos delivery insights assistant active.');
                  }}
                  isWideBoard={isWideBoard}
                  onToggleWideBoard={() => setIsWideBoard(!isWideBoard)}
                />

                {/* Right Agent Pane (Collapsible via Wide Board button) */}
                <DeliveryAgentPane
                  isOpen={!isWideBoard}
                  onOpenKairos={() => {
                    toast.info('Kairos Command', 'Kairos delivery insights assistant active.');
                  }}
                  onClose={() => setIsWideBoard(true)}
                />
              </div>
            </>
          )}

          {selectedView === 'overview' && (
            <OverviewTab onNavigateToBoard={() => setSelectedView('board')} />
          )}

          {selectedView === 'list' && (
            <ListTab onOpenSprintModal={() => setIsSprintModalOpen(true)} />
          )}

          {selectedView === 'timeline' && (
            <TimelineTab />
          )}

          {selectedView === 'dashboard' && (
            <DashboardTab />
          )}

          {selectedView === 'calendar' && (
            <CalendarTab />
          )}

          {selectedView === 'workload' && (
            <WorkloadTab onOpenSprintModal={() => setIsSprintModalOpen(true)} />
          )}

          {selectedView === 'portfolios' && (
            <PortfoliosTab />
          )}

          {selectedView === 'backlog' && (
            <BacklogTab />
          )}

          {selectedView === 'files' && (
            <FilesTab />
          )}

          {selectedView === 'archive' && (
            <ArchiveTab onNavigateToProjects={() => setSelectedView('portfolios')} />
          )}
        </div>

        {/* 3. Bottom Activity Ticker */}
        <DeliveryActivityTicker />
      </div>

      {/* 4. Sprint Lifecycle & Transition Modal (Matching sprint.png) */}
      <SprintLifecycleModal
        isOpen={isSprintModalOpen}
        onClose={() => setIsSprintModalOpen(false)}
        onCompleteSprint={() => {
          setSelectedSprintId('sprint-13');
        }}
      />
    </div>
  );
}
