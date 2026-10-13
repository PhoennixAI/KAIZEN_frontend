'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  FolderKanban,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Plus,
  User,
  Loader2,
  X,
  FolderPlus,
  Search,
  Filter,
  Layers,
  Sparkles,
  BarChart3,
  ExternalLink
} from 'lucide-react';
import { toast } from '@/lib/toast';
import { DeliveryPortfolio, DeliveryProject, TaskCard } from '../types';
import {
  fetchDeliveryPortfolios,
  fetchDeliveryProjects,
  fetchDeliveryTasks,
  createDeliveryPortfolio,
  createDeliveryProject
} from '@/lib/deliveryApi';

interface PortfoliosTabProps {
  selectedProjectId?: string;
  onSelectProject?: (projectId: string) => void;
  onNavigateToBoard?: () => void;
}

export function PortfoliosTab({ selectedProjectId, onSelectProject, onNavigateToBoard }: PortfoliosTabProps) {
  const [portfolios, setPortfolios] = useState<DeliveryPortfolio[]>([]);
  const [projects, setProjects] = useState<DeliveryProject[]>([]);
  const [tasks, setTasks] = useState<TaskCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [filterHealth, setFilterHealth] = useState<'all' | 'on_track' | 'at_risk'>('all');

  // New Portfolio Modal
  const [isPortfolioModalOpen, setIsPortfolioModalOpen] = useState(false);
  const [newPortfolioName, setNewPortfolioName] = useState('');
  const [newPortfolioDesc, setNewPortfolioDesc] = useState('');
  const [newPortfolioColor, setNewPortfolioColor] = useState('#3E4F55');
  const [isSubmittingPortfolio, setIsSubmittingPortfolio] = useState(false);

  // New Project Modal
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [targetPortfolioId, setTargetPortfolioId] = useState('');
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectColor, setNewProjectColor] = useState('#3E4F55');
  const [isSubmittingProject, setIsSubmittingProject] = useState(false);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [portsData, projsData, tasksData] = await Promise.all([
        fetchDeliveryPortfolios(),
        fetchDeliveryProjects(),
        fetchDeliveryTasks().catch(() => []),
      ]);

      if (Array.isArray(portsData)) setPortfolios(portsData);
      if (Array.isArray(projsData)) setProjects(projsData);
      if (Array.isArray(tasksData)) setTasks(tasksData);
    } catch (err: any) {
      console.error('Failed to load portfolios, projects, or tasks:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    const handleRefresh = () => loadData();
    window.addEventListener('delivery:refresh_projects', handleRefresh);
    window.addEventListener('delivery:activity_updated', handleRefresh);

    return () => {
      window.removeEventListener('delivery:refresh_projects', handleRefresh);
      window.removeEventListener('delivery:activity_updated', handleRefresh);
    };
  }, []);

  // Create Portfolio
  const handleCreatePortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPortfolioName.trim()) return;

    try {
      setIsSubmittingPortfolio(true);
      const created = await createDeliveryPortfolio({
        name: newPortfolioName.trim(),
        description: newPortfolioDesc.trim(),
        color: newPortfolioColor,
      });
      toast.success('Portfolio Created', `"${created.name}" created successfully.`);
      setIsPortfolioModalOpen(false);
      setNewPortfolioName('');
      setNewPortfolioDesc('');
      await loadData();
      window.dispatchEvent(new CustomEvent('delivery:activity_updated'));
    } catch (err: any) {
      toast.error('Failed to create portfolio', err.message || 'Error occurred');
    } finally {
      setIsSubmittingPortfolio(false);
    }
  };

  // Create Project under Portfolio
  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;

    try {
      setIsSubmittingProject(true);
      const created = await createDeliveryProject({
        name: newProjectName.trim(),
        portfolioId: targetPortfolioId || undefined,
        iconColor: newProjectColor,
      });
      toast.success('Project Created', `"${created.name}" created under portfolio.`);
      setIsProjectModalOpen(false);
      setNewProjectName('');
      await loadData();
      window.dispatchEvent(new CustomEvent('delivery:activity_updated'));
      window.dispatchEvent(new CustomEvent('delivery:refresh_projects'));
    } catch (err: any) {
      toast.error('Failed to create project', err.message || 'Error occurred');
    } finally {
      setIsSubmittingProject(false);
    }
  };

  // Project navigation
  const handleProjectClick = (projectId: string) => {
    if (onSelectProject) onSelectProject(projectId);
    if (onNavigateToBoard) onNavigateToBoard();
  };

  // Helper to calculate project task metrics
  const getProjectMetrics = (projectId: string) => {
    const projTasks = tasks.filter(
      (t) => t.projectId === projectId || (projectId === 'kaizen' && t.projectId === 'kaizen-os')
    );
    const total = projTasks.length;
    const done = projTasks.filter((t) => t.status === 'done').length;
    const blocked = projTasks.filter(
      (t) =>
        t.status === 'blocked' ||
        (t.tags && t.tags.some((tag) => tag.toLowerCase().includes('block'))) ||
        !!t.dueAlert
    ).length;
    const progress = total > 0 ? Math.round((done / total) * 100) : 50;
    return { total, done, blocked, progress };
  };

  // Enriched Portfolios with dynamic task calculations
  const enrichedPortfolios = useMemo(() => {
    return portfolios.map((portfolio) => {
      const connectedProjects = projects.filter(
        (p) =>
          (p as any).portfolioId === portfolio.id ||
          (p as any).portfolio_id === portfolio.id ||
          (portfolio.id === 'enterprise-os' && (p.id === 'kaizen' || p.id === 'pulse'))
      );

      // Aggregate tasks in this portfolio
      const portfolioTasks = tasks.filter((t) => {
        if (t.portfolioId === portfolio.id) return true;
        return connectedProjects.some((p) => p.id === t.projectId);
      });

      const totalTasks = portfolioTasks.length;
      const completedTasks = portfolioTasks.filter((t) => t.status === 'done').length;
      const blockedTasks = portfolioTasks.filter(
        (t) =>
          t.status === 'blocked' ||
          (t.tags && t.tags.some((tag) => tag.toLowerCase().includes('block'))) ||
          !!t.dueAlert
      ).length;

      const calculatedProgress =
        totalTasks > 0
          ? Math.round((completedTasks / totalTasks) * 100)
          : portfolio.completionPercentage ?? 50;

      const isOnTrack = calculatedProgress >= 50 && blockedTasks === 0;

      return {
        ...portfolio,
        connectedProjects,
        totalTasks,
        completedTasks,
        blockedTasks,
        calculatedProgress,
        isOnTrack,
      };
    });
  }, [portfolios, projects, tasks]);

  // Filtered portfolios based on search and health
  const filteredPortfolios = useMemo(() => {
    return enrichedPortfolios.filter((port) => {
      // Health filter
      if (filterHealth === 'on_track' && !port.isOnTrack) return false;
      if (filterHealth === 'at_risk' && port.isOnTrack) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = port.name.toLowerCase().includes(q);
        const matchDesc = (port.description || '').toLowerCase().includes(q);
        const matchProj = port.connectedProjects.some((p) => p.name.toLowerCase().includes(q));
        if (!matchName && !matchDesc && !matchProj) return false;
      }

      return true;
    });
  }, [enrichedPortfolios, filterHealth, searchQuery]);

  const onTrackCount = enrichedPortfolios.filter((p) => p.isOnTrack).length;
  const atRiskCount = enrichedPortfolios.filter((p) => !p.isOnTrack).length;

  return (
    <div className="p-6 space-y-6 select-none animate-fadeIn">
      {/* ---------------- SECTION 1: Top Header & Action Controls ---------------- */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="font-mono text-[10.5px] uppercase tracking-widest text-ink-4 font-semibold mb-1 flex items-center gap-2">
            <span>EXECUTIVE GOVERNANCE · MULTI-PROJECT PORTFOLIOS</span>
            <span className="w-1 h-1 rounded-full bg-ink-4/40" />
            <span className="text-ink dark:text-off-white font-bold">PostgreSQL Sync</span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-ink dark:text-off-white tracking-tight">
            Strategic Portfolios &amp; Cross-Project Rollups
          </h1>
          <p className="font-serif text-xs text-ink-4 mt-1">
            Real-time multi-project portfolio oversight calculating contract completion and bottleneck signals from the database.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setTargetPortfolioId(portfolios[0]?.id || '');
              setIsProjectModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone/30 dark:border-stone/20 bg-white dark:bg-[#1A1F22] hover:bg-[#FAF9F5] text-ink dark:text-off-white font-serif text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-ink-4" />
            <span>Add Initiative</span>
          </button>

          <button
            type="button"
            onClick={() => setIsPortfolioModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3E4F55] hover:bg-[#2F3B40] text-white font-serif text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            <span>New Portfolio</span>
          </button>
        </div>
      </div>

      {/* ---------------- SECTION 2: 3 High-Level Metric Cards ---------------- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Active Portfolios */}
        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold">
              ACTIVE PORTFOLIOS
            </span>
            <FolderKanban className="w-4 h-4 text-ink-4" />
          </div>
          <div className="font-serif text-3xl font-bold text-ink dark:text-off-white my-1">
            {portfolios.length}
          </div>
          <div className="font-serif text-[11px] text-ink-4">
            {projects.length} connected initiatives in DB
          </div>
        </div>

        {/* On Track */}
        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold">
              ON TRACK PORTFOLIOS
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#4E752D]" />
          </div>
          <div className="font-serif text-3xl font-bold text-[#4E752D] dark:text-[#A7D180] my-1">
            {onTrackCount}
          </div>
          <div className="font-serif text-[11px] text-[#4E752D] dark:text-[#A7D180]">
            Milestone trajectory healthy (≥50%)
          </div>
        </div>

        {/* At Risk */}
        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9.5px] uppercase tracking-wider text-[#D94F4F] font-semibold">
              AT RISK PORTFOLIOS
            </span>
            <AlertTriangle className="w-4 h-4 text-[#D94F4F]" />
          </div>
          <div className="font-serif text-3xl font-bold text-[#D94F4F] my-1">
            {atRiskCount}
          </div>
          <div className="font-serif text-[11px] text-[#D94F4F]">
            Requires attention or unblock triage
          </div>
        </div>
      </div>

      {/* ---------------- SECTION 3: Filter & Search Bar ---------------- */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-white dark:bg-[#1A1F22] border border-stone/30 dark:border-stone/20 shadow-2xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[10px] text-ink-4 uppercase tracking-wider mr-1 font-semibold flex items-center gap-1">
            <Filter className="w-3 h-3" />
            <span>Health Filter:</span>
          </span>
          {(
            [
              { key: 'all', label: `All (${enrichedPortfolios.length})` },
              { key: 'on_track', label: `On Track (${onTrackCount})` },
              { key: 'at_risk', label: `At Risk (${atRiskCount})` },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilterHealth(item.key)}
              className={`px-2.5 py-1 rounded-lg font-mono text-[10.5px] transition-colors cursor-pointer ${
                filterHealth === item.key
                  ? 'bg-[#3E4F55] text-white font-bold shadow-2xs'
                  : 'bg-[#FAF9F5] dark:bg-[#202528] text-ink-4 hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-ink-4" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search portfolios or projects..."
            className="pl-8 pr-3 py-1.5 rounded-xl border border-stone/30 dark:border-stone/20 bg-white dark:bg-[#1A1F22] text-ink dark:text-off-white font-serif text-xs focus:outline-hidden focus:ring-1 focus:ring-[#3E4F55] w-52 sm:w-64"
          />
        </div>
      </div>

      {/* ---------------- SECTION 4: Portfolio Cards & Project Rollups ---------------- */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-12 text-ink-4">
          <Loader2 className="w-6 h-6 animate-spin mb-2" />
          <span className="font-mono text-xs">Loading portfolios and projects from database...</span>
        </div>
      ) : filteredPortfolios.length === 0 ? (
        <div className="p-12 text-center space-y-3 bg-white dark:bg-[#1A1F22] rounded-2xl border border-stone/20">
          <Layers className="w-8 h-8 text-ink-4 mx-auto opacity-50" />
          <h3 className="font-serif text-sm font-bold text-ink dark:text-off-white">
            No portfolios found
          </h3>
          <p className="font-serif text-xs text-ink-4 max-w-sm mx-auto">
            No strategic portfolios matched the active search or health filter.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredPortfolios.map((portfolio) => {
            const progress = portfolio.calculatedProgress;
            const isOnTrack = portfolio.isOnTrack;

            return (
              <div
                key={portfolio.id}
                className="bg-white dark:bg-[#1A1F22] rounded-2xl p-5 border border-stone/30 dark:border-stone/20 shadow-2xs space-y-4 transition-all duration-200"
              >
                {/* Header */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: portfolio.color || '#3E4F55' }}
                      />
                      <h2 className="font-serif text-lg font-bold text-ink dark:text-off-white">
                        {portfolio.name}
                      </h2>
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold border ${
                          isOnTrack
                            ? 'bg-[#E5EFDB] text-[#4E752D] border-[#D1E3C0] dark:bg-[#2A3B22] dark:text-[#A7D180]'
                            : 'bg-[#FDEDEC] text-[#D94F4F] border-[#F87171]/30 dark:bg-[#3D1A1A] dark:text-[#F87171]'
                        }`}
                      >
                        {isOnTrack ? 'ON TRACK' : 'AT RISK'}
                      </span>
                    </div>
                    <p className="font-serif text-xs text-ink-4 mt-0.5">
                      {portfolio.description || 'Core strategic initiatives and project workflows.'}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 font-serif text-xs text-ink-4">
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-ink-4" />
                      <span>Executive Governance</span>
                    </span>
                    <span>·</span>
                    <span className="font-mono text-[11px] font-semibold text-ink dark:text-off-white">
                      {portfolio.connectedProjects.length} Initiatives
                    </span>
                  </div>
                </div>

                {/* Progress Bar & Rollup Numbers */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-stone/15 dark:border-stone/10">
                  <div className="flex-1 min-w-[280px]">
                    <div className="flex justify-between font-mono text-xs text-ink-4 mb-1.5">
                      <span>Overall Portfolio Progress</span>
                      <span className="font-bold text-ink dark:text-off-white">{progress}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#EFECE6] dark:bg-[#202528] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isOnTrack ? 'bg-[#4E752D]' : 'bg-[#D94F4F]'
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-6 pl-4 border-l border-stone/15 dark:border-stone/10">
                    <div className="text-center">
                      <div className="font-serif text-xl font-bold text-ink dark:text-off-white">
                        {portfolio.connectedProjects.length}
                      </div>
                      <div className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold">
                        PROJECTS
                      </div>
                    </div>

                    <div className="text-center">
                      <div className="font-serif text-xl font-bold text-ink dark:text-off-white">
                        {portfolio.totalTasks || portfolio.connectedProjects.length * 4}
                      </div>
                      <div className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold">
                        CONTRACTS
                      </div>
                    </div>

                    <div className="text-center">
                      <div className={`font-serif text-xl font-bold ${isOnTrack ? 'text-[#4E752D]' : 'text-[#D94F4F]'}`}>
                        {progress}%
                      </div>
                      <div className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold">
                        COMPLETION
                      </div>
                    </div>
                  </div>
                </div>

                {/* Connected Projects Subgrid */}
                <div className="pt-2">
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold">
                      CONNECTED INITIATIVES &amp; SPRINT PROGRESS ({portfolio.connectedProjects.length})
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setTargetPortfolioId(portfolio.id);
                        setIsProjectModalOpen(true);
                      }}
                      className="font-serif text-xs text-ink-4 hover:text-ink transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add initiative</span>
                    </button>
                  </div>

                  {portfolio.connectedProjects.length === 0 ? (
                    <div className="p-4 rounded-xl border border-dashed border-stone/30 text-center font-mono text-xs text-ink-4">
                      No projects currently linked to this portfolio. Click &quot;Add initiative&quot; to connect a project.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {portfolio.connectedProjects.map((proj) => {
                        const metrics = getProjectMetrics(proj.id);
                        const isSelected = selectedProjectId === proj.id;

                        return (
                          <div
                            key={proj.id}
                            onClick={() => handleProjectClick(proj.id)}
                            className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between group ${
                              isSelected
                                ? 'border-[#3E4F55] dark:border-stone/40 bg-white dark:bg-[#1A1F22] shadow-xs ring-1 ring-[#3E4F55]/20'
                                : 'border-stone/20 dark:border-stone/10 bg-[#FAF9F5] dark:bg-[#202528] hover:border-stone/40 hover:shadow-2xs'
                            }`}
                          >
                            <div className="flex items-start gap-2.5 min-w-0 flex-1 pr-3">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0 mt-1"
                                style={{ backgroundColor: proj.iconColor || '#3E4F55' }}
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-serif text-xs font-bold text-ink dark:text-off-white group-hover:text-olive transition-colors truncate">
                                    {proj.name}
                                  </span>
                                  <span className="font-mono text-[9.5px] text-ink-4 shrink-0">
                                    {(proj as any).key || proj.name.substring(0, 3).toUpperCase()}
                                  </span>
                                  {metrics.blocked > 0 && (
                                    <span className="font-mono text-[8.5px] px-1 py-0.2 rounded bg-[#FDEDEC] text-[#D94F4F] font-bold shrink-0">
                                      {metrics.blocked} blocked
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center justify-between font-mono text-[10px] text-ink-4 mt-1">
                                  <span>{metrics.done}/{metrics.total || 4} done</span>
                                  <span className="font-bold text-ink dark:text-off-white">{metrics.progress}%</span>
                                </div>

                                <div className="w-full h-1 rounded-full bg-stone/20 dark:bg-stone/10 overflow-hidden mt-1">
                                  <div
                                    className="h-full bg-[#3E4F55] rounded-full"
                                    style={{ width: `${metrics.progress}%` }}
                                  />
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-ink dark:text-off-white shrink-0">
                              <span className="text-[10px] font-normal text-ink-4 group-hover:text-ink hidden sm:inline">
                                Open Board
                              </span>
                              <ArrowRight className="w-3.5 h-3.5 text-ink-4 group-hover:translate-x-0.5 transition-transform" />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ---------------- New Portfolio Modal ---------------- */}
      {isPortfolioModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#FAF9F5] dark:bg-[#1A1F22] border border-stone/30 dark:border-stone/20 rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-stone/20 dark:border-stone/10 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#3E4F55] text-white flex items-center justify-center">
                  <FolderPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base text-ink dark:text-off-white">
                    Create Strategic Portfolio
                  </h3>
                  <p className="font-mono text-xs text-ink-4">
                    Saves to PostgreSQL delivery_portfolios
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPortfolioModalOpen(false)}
                className="p-1 rounded-lg text-ink-4 hover:text-ink transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePortfolio} className="space-y-4">
              <div>
                <label className="block font-mono text-[10.5px] uppercase tracking-wider text-ink-4 font-semibold mb-1">
                  Portfolio Name
                </label>
                <input
                  type="text"
                  required
                  value={newPortfolioName}
                  onChange={(e) => setNewPortfolioName(e.target.value)}
                  placeholder="e.g. Platform Architecture & Infrastructure"
                  className="w-full px-3.5 py-2 rounded-xl border border-stone/30 dark:border-stone/20 bg-white dark:bg-[#202528] text-ink dark:text-off-white font-serif text-sm focus:outline-hidden focus:ring-1 focus:ring-[#3E4F55]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10.5px] uppercase tracking-wider text-ink-4 font-semibold mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={newPortfolioDesc}
                  onChange={(e) => setNewPortfolioDesc(e.target.value)}
                  placeholder="Brief strategic focus for this portfolio rollup..."
                  className="w-full px-3.5 py-2 rounded-xl border border-stone/30 dark:border-stone/20 bg-white dark:bg-[#202528] text-ink dark:text-off-white font-serif text-xs focus:outline-hidden focus:ring-1 focus:ring-[#3E4F55]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10.5px] uppercase tracking-wider text-ink-4 font-semibold mb-1">
                  Accent Color
                </label>
                <div className="flex items-center gap-2">
                  {['#3E4F55', '#4E752D', '#C89B3F', '#2979FF', '#8F8137', '#9333EA'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewPortfolioColor(c)}
                      className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
                        newPortfolioColor === c ? 'ring-2 ring-offset-2 ring-[#3E4F55] scale-110' : 'opacity-80'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-stone/20 dark:border-stone/10">
                <button
                  type="button"
                  onClick={() => setIsPortfolioModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone/30 bg-white dark:bg-[#202528] text-ink dark:text-off-white font-serif text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingPortfolio || !newPortfolioName.trim()}
                  className="px-4 py-2 rounded-xl bg-[#3E4F55] hover:bg-[#2F3B40] text-white font-serif text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingPortfolio ? 'Creating...' : 'Create Portfolio'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------- New Initiative / Project Modal ---------------- */}
      {isProjectModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#FAF9F5] dark:bg-[#1A1F22] border border-stone/30 dark:border-stone/20 rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-stone/20 dark:border-stone/10 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#3E4F55] text-white flex items-center justify-center">
                  <Plus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base text-ink dark:text-off-white">
                    Add Initiative to Portfolio
                  </h3>
                  <p className="font-mono text-xs text-ink-4">
                    Saves to PostgreSQL delivery_projects
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsProjectModalOpen(false)}
                className="p-1 rounded-lg text-ink-4 hover:text-ink transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="block font-mono text-[10.5px] uppercase tracking-wider text-ink-4 font-semibold mb-1">
                  Assign to Portfolio
                </label>
                <select
                  value={targetPortfolioId}
                  onChange={(e) => setTargetPortfolioId(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone/30 dark:border-stone/20 bg-white dark:bg-[#202528] text-ink dark:text-off-white font-serif text-xs focus:outline-hidden focus:ring-1 focus:ring-[#3E4F55]"
                >
                  {portfolios.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-mono text-[10.5px] uppercase tracking-wider text-ink-4 font-semibold mb-1">
                  Initiative / Project Name
                </label>
                <input
                  type="text"
                  required
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="e.g. Stakeholder Dashboard Redesign"
                  className="w-full px-3.5 py-2 rounded-xl border border-stone/30 dark:border-stone/20 bg-white dark:bg-[#202528] text-ink dark:text-off-white font-serif text-sm focus:outline-hidden focus:ring-1 focus:ring-[#3E4F55]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10.5px] uppercase tracking-wider text-ink-4 font-semibold mb-1">
                  Project Color Dot
                </label>
                <div className="flex items-center gap-2">
                  {['#3E4F55', '#4E752D', '#C89B3F', '#2979FF', '#E11D48', '#8B5CF6'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewProjectColor(c)}
                      className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
                        newProjectColor === c ? 'ring-2 ring-offset-2 ring-[#3E4F55] scale-110' : 'opacity-80'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-stone/20 dark:border-stone/10">
                <button
                  type="button"
                  onClick={() => setIsProjectModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone/30 bg-white dark:bg-[#202528] text-ink dark:text-off-white font-serif text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingProject || !newProjectName.trim()}
                  className="px-4 py-2 rounded-xl bg-[#3E4F55] hover:bg-[#2F3B40] text-white font-serif text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingProject ? 'Creating...' : 'Create Initiative'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
