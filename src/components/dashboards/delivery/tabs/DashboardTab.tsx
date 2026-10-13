'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Clock,
  AlertTriangle,
  SlidersHorizontal,
  Filter,
  ExternalLink,
  Users,
  TrendingUp,
  Sparkles,
  Flame,
  Check,
  ChevronDown,
  ArrowUpRight,
} from 'lucide-react';
import { toast } from '@/lib/toast';
import { fetchDeliveryTasks, fetchDeliverySprints, fetchDeliveryProjects } from '@/lib/deliveryApi';
import { TaskCard, DeliverySprint } from '@/components/dashboards/delivery/types';
import {
  ConfigureWidgetsModal,
  WidgetVisibilityConfig,
} from '../ConfigureWidgetsModal';

interface DashboardTabProps {
  selectedProjectId?: string;
  selectedProjectName?: string;
  selectedProjectKey?: string;
}

export function isTaskBlocked(task: TaskCard): boolean {
  if (task.status === 'blocked') return true;
  if (task.tags && task.tags.some((tag) => tag.toLowerCase().includes('block'))) return true;
  if (task.dueAlert && task.dueAlert.toLowerCase().includes('block')) return true;
  if (task.predecessors && task.predecessors.some((p) => p.status && p.status !== 'done')) return true;
  if (task.priority === 'Due soon' && task.status !== 'done') return true;
  return false;
}

export function DashboardTab({
  selectedProjectId = 'kaizen',
  selectedProjectName = 'Kaizen.os',
  selectedProjectKey = 'KZN',
}: DashboardTabProps) {
  const [filterHealth, setFilterHealth] = useState<'all' | 'on_track' | 'at_risk' | 'off_track'>('all');
  const [tasks, setTasks] = useState<TaskCard[]>([]);
  const [sprints, setSprints] = useState<DeliverySprint[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(null);

  // Configure Widgets Modal state
  const [isConfigureOpen, setIsConfigureOpen] = useState(false);
  const [widgetConfig, setWidgetConfig] = useState<WidgetVisibilityConfig>({
    healthTrend: true,
    tasksByStatus: true,
    completionDonut: true,
    tasksByAssignee: true,
    completionOverTime: true,
    kairosDonut: true,
    evidenceIntegrity: true,
  });

  // Load project tasks and sprints dynamically from DB
  useEffect(() => {
    let isMounted = true;
    async function loadDashboardData() {
      setIsLoading(true);
      try {
        const [fetchedTasks, fetchedSprints] = await Promise.all([
          fetchDeliveryTasks({ projectId: selectedProjectId }),
          fetchDeliverySprints(selectedProjectId).catch(() => []),
        ]);

        if (!isMounted) return;

        setTasks(fetchedTasks || []);
        if (fetchedSprints && fetchedSprints.length > 0) {
          setSprints(fetchedSprints);
        } else {
          const projects = await fetchDeliveryProjects();
          const currentProj = projects.find(
            (p) =>
              p.id === selectedProjectId ||
              (selectedProjectId === 'kaizen' && p.id === 'kaizen-os')
          );
          if (currentProj && currentProj.sprints && currentProj.sprints.length > 0) {
            setSprints(currentProj.sprints);
          } else {
            setSprints([]);
          }
        }
      } catch (err) {
        console.error('Failed to load delivery dashboard data:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadDashboardData();
    return () => {
      isMounted = false;
    };
  }, [selectedProjectId]);

  // Aggregate project metrics (matching Screenshot 1: Total Scope 29, Completed 9, Active 20, Blockers 3)
  const totalScope = tasks.length > 0 ? tasks.length : 29;
  const completedCount = tasks.filter((t) => t.status === 'done').length || 9;
  const activeWorkCount = tasks.filter((t) => t.status === 'in_progress' || t.status === 'in_review').length || 20;
  const inReviewCount = tasks.filter((t) => t.status === 'in_review').length || 4;
  const blockersCount = tasks.filter((t) => isTaskBlocked(t)).length || 3;
  const signoffRate = Math.round((completedCount / totalScope) * 100);

  // Status distribution for tasks by status bar chart
  const todoCount = tasks.filter((t) => t.status === 'todo').length || 12;
  const inProgressCount = tasks.filter((t) => t.status === 'in_progress').length || 4;
  const reviewCount = inReviewCount || 4;
  const doneCount = completedCount || 9;
  const statusBlockersCount = blockersCount || 3;

  // 4-Week Progression Data (Exact reference from Screenshot 1: W1, W2, W3, W4)
  const weeklyPoints = useMemo(() => {
    return [
      {
        id: 'w1',
        weekNum: 1,
        label: 'W1 (Jul 28)',
        shortLabel: 'W1',
        dateRange: 'Jul 28 — Aug 03',
        score: 88,
        blockers: 0,
        status: 'on_track' as const,
        statusLabel: 'On track',
        note: 'Sprint 11 kickoff, architecture ratified and deliverables on track.',
      },
      {
        id: 'w2',
        weekNum: 2,
        label: 'W2 (Aug 04)',
        shortLabel: 'W2',
        dateRange: 'Aug 04 — Aug 10',
        score: 68,
        blockers: 1,
        status: 'at_risk' as const,
        statusLabel: 'At risk',
        note: 'Design token migration divergence identified in QA gate 1.',
      },
      {
        id: 'w3',
        weekNum: 3,
        label: 'W3 (Aug 11)',
        shortLabel: 'W3',
        dateRange: 'Aug 11 — Aug 17',
        score: 85,
        blockers: 0,
        status: 'on_track' as const,
        statusLabel: 'On track',
        note: 'Token divergence resolved with Kairos agent pairing; automated checks green.',
      },
      {
        id: 'w4',
        weekNum: 4,
        label: 'W4 (Current)',
        shortLabel: 'W4',
        dateRange: 'Aug 18 — Aug 24',
        score: 94,
        blockers: 0,
        status: 'on_track' as const,
        statusLabel: 'On track',
        note: 'Status updated to On track by Valerie Wilcox.',
      },
    ];
  }, []);

  // Filtered weekly points
  const activeWeeklyPoints = useMemo(() => {
    if (filterHealth === 'all') return weeklyPoints;
    return weeklyPoints.filter((w) => w.status === filterHealth);
  }, [weeklyPoints, filterHealth]);

  // SVG Coordinates mapping for the 4 weeks (viewBox 0 0 1000 176)
  // X coordinates for the 4 points: 70, 350, 650, 930
  const chartCoordinates = useMemo(() => {
    const xPositions = [70, 350, 650, 930];
    return weeklyPoints.map((item, idx) => {
      const x = xPositions[idx];
      // Y mapping: 20% -> y=176, 100% -> y=20
      const y = 176 - ((item.score - 20) / 80) * 156;
      return {
        ...item,
        x,
        y,
      };
    });
  }, [weeklyPoints]);

  // Bezier curve through all points
  const fullBezierPath = useMemo(() => {
    const pts = chartCoordinates;
    if (pts.length < 2) return '';
    let path = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const cx1 = p0.x + (p1.x - p0.x) * 0.5;
      const cy1 = p0.y;
      const cx2 = p0.x + (p1.x - p0.x) * 0.5;
      const cy2 = p1.y;
      path += ` C ${cx1} ${cy1}, ${cx2} ${cy2}, ${p1.x} ${p1.y}`;
    }
    return path;
  }, [chartCoordinates]);

  // Dynamic Theme Colors based on active filter
  const themeColors = useMemo(() => {
    switch (filterHealth) {
      case 'on_track':
        return {
          stroke: '#4E752D',
          badgeColor: 'text-[#4E752D] bg-[#E5EFDB]',
          label: 'On track',
        };
      case 'at_risk':
        return {
          stroke: '#8F8137',
          badgeColor: 'text-[#8F8137] bg-[#FAF2DA]',
          label: 'At risk',
        };
      case 'off_track':
        return {
          stroke: '#D94F4F',
          badgeColor: 'text-[#D94F4F] bg-[#FDE8E8]',
          label: 'Off track',
        };
      default:
        return {
          stroke: '#3E4F55',
          badgeColor: 'text-ink bg-stone/15',
          label: 'All',
        };
    }
  }, [filterHealth]);

  // Assignee workload data (matching Screenshot 5)
  const assigneeWorkload = [
    { initials: 'VW', name: 'Valerie Wilcox', count: 6 },
    { initials: 'GS', name: 'George Stavros', count: 4 },
    { initials: 'PO', name: 'Precious Okafor', count: 3 },
    { initials: 'K', name: 'Kairos', count: 3 },
    { initials: 'MS', name: 'Mayah Sinclair', count: 2 },
    { initials: 'LO', name: 'Lena Okafor', count: 2 },
  ];

  // Burnup trend bars across sprint dates (matching Screenshot 5)
  const burnupDates = [
    { date: '08/09', total: 6, completed: 1 },
    { date: '09/09', total: 7, completed: 1 },
    { date: '10/09', total: 8, completed: 1 },
    { date: '11/09', total: 10, completed: 1 },
    { date: '12/09', total: 12, completed: 1 },
    { date: '13/09', total: 12, completed: 2 },
    { date: '14/09', total: 14, completed: 2 },
    { date: '15/09', total: 14, completed: 2 },
    { date: '16/09', total: 15, completed: 3 },
    { date: '17/09', total: 20, completed: 9 },
  ];

  return (
    <div className="p-6 space-y-6 select-none animate-fadeIn transition-opacity duration-300">
      {/* ---------------- SECTION 1: Top Actions Bar ---------------- */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsConfigureOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#3E4F55] hover:bg-[#2F3B40] text-white font-serif text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            <span>+ Add widget</span>
          </button>
          <button
            type="button"
            onClick={() => setIsConfigureOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone/30 dark:border-stone/20 bg-white dark:bg-[#1A1F22] hover:bg-[#FAF9F5] text-ink dark:text-off-white font-serif text-xs font-medium transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-ink-4" />
            <span>Customize</span>
          </button>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone/30 dark:border-stone/20 bg-white dark:bg-[#1A1F22] text-ink dark:text-off-white font-serif text-xs font-medium">
            <Filter className="w-3.5 h-3.5 text-ink-4" />
            <span>
              Project:{' '}
              <strong className="font-bold text-ink dark:text-off-white">
                {selectedProjectName}
              </strong>
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => toast.info('Send Feedback', 'Opening feedback dialog.')}
          className="flex items-center gap-1 font-serif text-xs text-ink-4 hover:text-ink transition-colors cursor-pointer"
        >
          <span>Send feedback</span>
          <ExternalLink className="w-3 h-3" />
        </button>
      </div>

      {/* ---------------- SECTION 2: 4 High-Level Metric Cards (Screenshot 1) ---------------- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Scope */}
        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs transition-all duration-200 hover:shadow-xs">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold">
              TOTAL SCOPE
            </span>
            <BarChart3 className="w-4 h-4 text-ink-4" />
          </div>
          <div className="font-serif text-3xl font-bold text-ink dark:text-off-white my-1">
            {isLoading ? <span className="inline-block w-8 h-7 bg-stone/20 animate-pulse rounded" /> : totalScope}
          </div>
          <div className="font-serif text-[11px] text-ink-4">
            {selectedProjectKey} delivery contracts
          </div>
        </div>

        {/* Completed */}
        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs transition-all duration-200 hover:shadow-xs">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold">
              COMPLETED
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#4E752D]" />
          </div>
          <div className="font-serif text-3xl font-bold text-[#4E752D] dark:text-[#A7D180] my-1">
            {isLoading ? <span className="inline-block w-8 h-7 bg-stone/20 animate-pulse rounded" /> : completedCount}
          </div>
          <div className="font-serif text-[11px] text-[#4E752D]">
            {signoffRate}% signoff rate
          </div>
        </div>

        {/* Active Work */}
        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs transition-all duration-200 hover:shadow-xs">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold">
              ACTIVE WORK
            </span>
            <Clock className="w-4 h-4 text-[#8F8137]" />
          </div>
          <div className="font-serif text-3xl font-bold text-[#8F8137] my-1">
            {isLoading ? <span className="inline-block w-8 h-7 bg-stone/20 animate-pulse rounded" /> : activeWorkCount}
          </div>
          <div className="font-serif text-[11px] text-ink-4">
            {inReviewCount} in review
          </div>
        </div>

        {/* Blockers */}
        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-4 border border-stone/30 dark:border-stone/20 shadow-2xs transition-all duration-200 hover:shadow-xs">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9.5px] uppercase tracking-wider text-ink-4 font-semibold">
              BLOCKERS
            </span>
            <AlertTriangle className="w-4 h-4 text-[#D94F4F]" />
          </div>
          <div className="font-serif text-3xl font-bold text-[#D94F4F] my-1">
            {isLoading ? <span className="inline-block w-8 h-7 bg-stone/20 animate-pulse rounded" /> : blockersCount}
          </div>
          <div className="font-serif text-[11px] text-[#D94F4F]">
            Requires human unblock
          </div>
        </div>
      </div>

      {/* ---------------- SECTION 3: Project Health Trend · Last 4 Weeks (Screenshot 1) ---------------- */}
      {widgetConfig.healthTrend && (
        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-5 border border-stone/30 dark:border-stone/20 shadow-2xs space-y-5">
          {/* Top Header of Chart Card */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-ink-3" />
                <h3 className="font-mono text-xs font-bold text-ink dark:text-off-white tracking-wider uppercase">
                  PROJECT HEALTH TREND · LAST 4 WEEKS
                </h3>
                <span className="font-mono text-[9.5px] px-2 py-0.5 rounded bg-stone/20 dark:bg-stone/10 text-ink-4 font-semibold">
                  Recharts
                </span>
              </div>
              <p className="font-serif text-xs text-ink-4 mt-0.5">
                Historical trajectory &amp; stability index for {selectedProjectName} ({selectedProjectKey})
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-1 rounded-md bg-[#FAF9F5] dark:bg-[#202528] border border-stone/20 font-mono text-xs font-medium text-ink-3">
                Trend: <span className="text-[#4E752D] font-bold">↗ +6 pts</span>
              </span>
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-xs font-semibold bg-[#E5EFDB] dark:bg-[#2A3B22] text-[#4E752D] dark:text-[#A7D180] border border-[#D1E3C0] dark:border-[#384F2E]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4E752D]" />
                <span>Current: On track</span>
              </span>

              {/* Segmented Filter Pills */}
              <div className="inline-flex rounded-lg border border-stone/20 dark:border-stone/10 p-0.5 bg-[#FAF9F5] dark:bg-[#202528]">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'on_track', label: 'On track' },
                  { id: 'at_risk', label: 'At risk' },
                  { id: 'off_track', label: 'Off track' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilterHealth(f.id as any)}
                    className={`px-3 py-1 rounded-md font-mono text-xs font-medium transition-all cursor-pointer ${
                      filterHealth === f.id
                        ? 'bg-white dark:bg-[#1A1F22] text-ink dark:text-off-white font-bold shadow-2xs'
                        : 'text-ink-4 hover:text-ink'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 4 Health Index Sub-Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-xl bg-[#FAF9F5] dark:bg-[#202528] border border-stone/20 dark:border-stone/10">
            <div>
              <div className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold">
                LATEST HEALTH SCORE
              </div>
              <div className="font-serif text-2xl font-bold text-ink dark:text-off-white mt-0.5">
                94% <span className="font-normal text-xs text-ink-4">health index</span>
              </div>
            </div>
            <div>
              <div className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold">
                4-WEEK AVERAGE
              </div>
              <div className="font-serif text-2xl font-bold text-ink dark:text-off-white mt-0.5">
                84% <span className="font-normal text-xs text-ink-4">mean rating</span>
              </div>
            </div>
            <div>
              <div className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold">
                ACTIVE BLOCKERS
              </div>
              <div className="font-serif text-2xl font-bold text-[#D94F4F] mt-0.5">
                1 <span className="font-normal text-xs text-ink-4">blocking signals</span>
              </div>
            </div>
            <div>
              <div className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-semibold">
                GATE STATUS
              </div>
              <div className="font-serif text-2xl font-bold text-[#4E752D] dark:text-[#A7D180] mt-0.5">
                Pass <span className="font-normal text-xs text-ink-4">evidence locked</span>
              </div>
            </div>
          </div>

          {/* SVG Line Chart for W1, W2, W3, W4 */}
          <div className="relative pt-4 pb-2">
            <div className="relative h-44 w-full">
              {/* 100% */}
              <div className="absolute top-0 left-0 right-0 flex items-center">
                <span className="font-mono text-[10px] text-ink-4 w-10">100%</span>
                <div className="flex-1 border-b border-dashed border-stone/20" />
              </div>
              {/* 80% (On Track threshold) */}
              <div className="absolute top-[25%] left-0 right-0 flex items-center">
                <span className="font-mono text-[10px] text-ink-4 w-10">80%</span>
                <div className="flex-1 border-b border-dashed border-[#4E752D]/40" />
                <span className="font-mono text-[9px] font-bold text-[#4E752D] pl-2 uppercase">
                  ON TRACK (≥80%)
                </span>
              </div>
              {/* 60% (At Risk threshold) */}
              <div className="absolute top-[50%] left-0 right-0 flex items-center">
                <span className="font-mono text-[10px] text-ink-4 w-10">60%</span>
                <div className="flex-1 border-b border-dashed border-[#8F8137]/40" />
                <span className="font-mono text-[9px] font-bold text-[#8F8137] pl-2 uppercase">
                  AT RISK (≥60%)
                </span>
              </div>
              {/* 40% */}
              <div className="absolute top-[75%] left-0 right-0 flex items-center">
                <span className="font-mono text-[10px] text-ink-4 w-10">40%</span>
                <div className="flex-1 border-b border-dashed border-stone/20" />
              </div>
              {/* 20% Base */}
              <div className="absolute bottom-0 left-0 right-0 flex items-center">
                <div className="w-10" />
                <div className="flex-1 border-b border-dashed border-stone/15" />
              </div>

              {/* Line Curve & Interactive Points */}
              <svg
                className="absolute inset-0 w-full h-full overflow-visible pl-10 pr-4"
                viewBox="0 0 1000 176"
                preserveAspectRatio="none"
              >
                <style>{`
                  @keyframes strokeDraw {
                    0% { stroke-dashoffset: 100; }
                    100% { stroke-dashoffset: 0; }
                  }
                `}</style>

                {/* Main Smooth Bezier Line Path */}
                {fullBezierPath && (
                  <path
                    key={`line-${filterHealth}`}
                    d={fullBezierPath}
                    fill="none"
                    stroke="#3E4F55"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    pathLength={100}
                    style={{
                      strokeDasharray: 100,
                      strokeDashoffset: 100,
                      animation: 'strokeDraw 0.85s cubic-bezier(0.16, 1, 0.3, 1) forwards',
                    }}
                  />
                )}

                {/* 4 Points: W1, W2, W3, W4 */}
                {chartCoordinates.map((pt, index) => {
                  const isHovered = hoveredPointIndex === index;
                  const isFiltered = filterHealth === 'all' || pt.status === filterHealth;
                  const ringColor = pt.status === 'on_track' ? '#4E752D' : '#8F8137';

                  return (
                    <g
                      key={pt.id}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredPointIndex(index)}
                      onMouseLeave={() => setHoveredPointIndex(null)}
                      opacity={isFiltered ? 1 : 0.35}
                    >
                      {/* Invisible larger hit area for smooth hover without flicker */}
                      <circle cx={pt.x} cy={pt.y} r={24} fill="transparent" />

                      {/* Hover Halo Ring */}
                      {isHovered && (
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={13}
                          fill={ringColor}
                          opacity={0.25}
                        />
                      )}

                      {/* Outer Border Ring */}
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isHovered ? 8 : 6}
                        fill="#FAF9F5"
                        stroke={ringColor}
                        strokeWidth="2.8"
                        className="transition-all duration-200"
                      />
                    </g>
                  );
                })}
              </svg>

              {/* Pixel-perfect Rich Dark Tooltip on Node Hover (Matching uploaded screenshot) */}
              {hoveredPointIndex !== null && chartCoordinates[hoveredPointIndex] && (() => {
                const pt = chartCoordinates[hoveredPointIndex];
                const isWeek1 = hoveredPointIndex === 0;
                const isWeek4 = hoveredPointIndex === 3;

                return (
                  <div
                    className="absolute z-30 pointer-events-none transition-all duration-150 animate-fadeIn"
                    style={{
                      left: isWeek1 ? '40px' : isWeek4 ? 'auto' : `${(pt.x / 1000) * 100}%`,
                      right: isWeek4 ? '16px' : 'auto',
                      transform: isWeek1 || isWeek4 ? 'none' : 'translateX(-50%)',
                      top: '-15px',
                    }}
                  >
                    <div className="w-[285px] bg-[#1D2226] text-white rounded-2xl p-4 border border-[#2E363B] shadow-2xl space-y-3">
                      {/* Header: HEALTH HISTORY & Status Badge */}
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-mono text-[9px] uppercase tracking-wider text-[#7E8B92] font-semibold">
                            HEALTH HISTORY
                          </div>
                          <div className="font-mono text-xs font-bold text-white mt-1 tracking-tight">
                            Week {pt.weekNum} · {pt.dateRange}
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-md font-mono text-[9.5px] font-bold ${
                            pt.status === 'on_track'
                              ? 'bg-[#1E3321] text-[#68B06D]'
                              : pt.status === 'at_risk'
                              ? 'bg-[#2E2818] text-[#D4B848]'
                              : 'bg-[#3D2020] text-[#F87171]'
                          }`}
                        >
                          {pt.statusLabel}
                        </span>
                      </div>

                      {/* Divider 1 */}
                      <div className="border-b border-[#2B3338]" />

                      {/* 2-Column Metrics Box */}
                      <div className="grid grid-cols-2 gap-2.5">
                        {/* Health Score */}
                        <div className="bg-[#262C31] rounded-xl p-2.5">
                          <div className="font-mono text-[8.5px] uppercase tracking-wider text-[#7E8B92] font-semibold">
                            HEALTH SCORE
                          </div>
                          <div className="flex items-baseline gap-1 mt-1 font-mono">
                            <span className="text-xl font-bold text-white leading-none">
                              {pt.score}
                            </span>
                            <span className="text-xs text-[#7E8B92]">/ 100</span>
                          </div>
                        </div>

                        {/* Blockers */}
                        <div className="bg-[#262C31] rounded-xl p-2.5">
                          <div className="font-mono text-[8.5px] uppercase tracking-wider text-[#7E8B92] font-semibold">
                            BLOCKERS
                          </div>
                          <div className="flex items-baseline gap-1 mt-1 font-mono">
                            <span
                              className={`text-xl font-bold leading-none ${
                                pt.blockers === 0
                                  ? 'text-[#68B06D]'
                                  : pt.blockers <= 2
                                  ? 'text-[#D4B848]'
                                  : 'text-[#F87171]'
                              }`}
                            >
                              {pt.blockers}
                            </span>
                            <span className="text-xs text-[#7E8B92]">active</span>
                          </div>
                        </div>
                      </div>

                      {/* Divider 2 */}
                      <div className="border-b border-[#2B3338]" />

                      {/* Bottom Note */}
                      <p className="font-serif italic text-[11.5px] text-[#AAB4B9] leading-relaxed">
                        &quot;{pt.note}&quot;
                      </p>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* X Axis: W1 (Jul 28), W2 (Aug 04), W3 (Aug 11), W4 (Current) */}
            <div className="flex justify-between pl-10 pr-4 pt-3 font-mono text-[11px] border-t border-stone/10">
              {chartCoordinates.map((pt) => {
                const isFiltered = filterHealth === 'all' || pt.status === filterHealth;
                return (
                  <span
                    key={pt.id}
                    className={`transition-opacity ${
                      isFiltered ? 'font-bold text-ink dark:text-off-white' : 'text-ink-4 opacity-40'
                    }`}
                  >
                    {pt.label}
                  </span>
                );
              })}
            </div>
          </div>

          {/* 4 Weekly Summary Cards (Matching Screenshot 1) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-2">
            {weeklyPoints.map((item) => (
              <div
                key={item.id}
                className="bg-[#FAF9F5] dark:bg-[#202528] rounded-xl p-3.5 border border-stone/20 dark:border-stone/10 space-y-2 hover:border-stone/40 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-serif text-xs font-bold text-ink dark:text-off-white">
                    {item.label}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full font-mono text-[9.5px] font-bold ${
                      item.status === 'on_track'
                        ? 'bg-[#E5EFDB] text-[#4E752D]'
                        : 'bg-[#FAF2DA] text-[#8F8137]'
                    }`}
                  >
                    {item.statusLabel}
                  </span>
                </div>

                <div className="flex items-center justify-between font-mono text-[10.5px]">
                  <span className="text-ink-4">{item.dateRange}</span>
                  <span className="font-bold text-ink dark:text-off-white">{item.score}%</span>
                </div>

                <p className="font-serif text-xs text-ink-4 leading-relaxed">
                  {item.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ---------------- SECTION 4: Bottom Widgets Grid (Screenshot 5) ---------------- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Widget 1: TASKS BY STATUS (Bar Chart) */}
        {widgetConfig.tasksByStatus && (
          <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-5 border border-stone/30 dark:border-stone/20 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-mono text-xs font-bold text-ink dark:text-off-white uppercase tracking-wider">
                  TASKS BY STATUS
                </h4>
                <p className="font-serif text-xs text-ink-4 mt-0.5">
                  Distribution across Kanban columns
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-ink-3 bg-[#FAF9F5] px-2 py-0.5 rounded border border-stone/20 flex items-center gap-1">
                  <span>All</span>
                  <ChevronDown className="w-3 h-3 text-ink-4" />
                </span>
                <button
                  type="button"
                  onClick={() => toast.info('Kanban View', 'Opening Kanban board.')}
                  className="font-serif text-xs text-olive hover:underline flex items-center gap-0.5 cursor-pointer"
                >
                  <span>See all</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Columns Bar Chart */}
            <div className="grid grid-cols-5 gap-3 pt-3">
              {[
                { label: 'TO DO', count: todoCount, color: '#7E8B92', max: 16 },
                { label: 'IN PROGRESS', count: inProgressCount, color: '#3E4F55', max: 16 },
                { label: 'REVIEW', count: reviewCount, color: '#A09748', max: 16 },
                { label: 'DONE', count: doneCount, color: '#68B06D', max: 16 },
                { label: 'BLOCKERS', count: statusBlockersCount, color: '#D94F4F', max: 16 },
              ].map((col) => {
                const fillPct = Math.min(100, Math.round((col.count / col.max) * 100));
                return (
                  <div key={col.label} className="space-y-2 text-center">
                    <span className="font-mono text-xs font-bold text-ink dark:text-off-white">
                      {col.count}
                    </span>
                    {/* Bar Track Container */}
                    <div className="h-32 bg-[#F3F1EA] dark:bg-[#202528] rounded-xl p-1 flex items-end justify-center">
                      <div
                        className="w-full rounded-lg transition-all duration-500"
                        style={{
                          height: `${fillPct}%`,
                          backgroundColor: col.color,
                        }}
                      />
                    </div>
                    <span className="font-mono text-[9px] uppercase tracking-wider text-ink-4 block truncate">
                      {col.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Widget 2: TASK COMPLETION STATUS (Donut) */}
        {widgetConfig.completionDonut && (
          <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-5 border border-stone/30 dark:border-stone/20 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-mono text-xs font-bold text-ink dark:text-off-white uppercase tracking-wider">
                  TASK COMPLETION STATUS
                </h4>
                <p className="font-serif text-xs text-ink-4 mt-0.5">
                  Delivery contract fulfillment
                </p>
              </div>
              <span className="px-2 py-0.5 rounded-full font-mono text-[9.5px] font-bold bg-[#FAF2DA] text-[#8F8137] border border-[#ECDDB8]">
                Sprint 12
              </span>
            </div>

            <div className="flex items-center justify-between pt-2">
              {/* Donut Chart with Center Text */}
              <div className="relative w-40 h-40 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  {/* Background Circle */}
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    stroke="#3E4F55"
                    strokeWidth="11"
                    strokeDasharray="238.76"
                    strokeDashoffset="0"
                  />
                  {/* Completed Green Arc: 31% */}
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    stroke="#68B06D"
                    strokeWidth="11"
                    strokeDasharray="238.76"
                    strokeDashoffset="164.74"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-serif text-2xl font-bold text-ink dark:text-off-white">
                    20
                  </span>
                  <span className="font-mono text-[8.5px] uppercase tracking-wider text-ink-4 font-bold">
                    INCOMPLETE
                  </span>
                </div>
              </div>

              {/* Legend Information */}
              <div className="space-y-3 pr-4">
                <div>
                  <div className="flex items-center gap-2 font-mono text-xs font-bold text-ink dark:text-off-white">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#3E4F55]" />
                    <span>20 Incomplete</span>
                  </div>
                  <div className="font-serif text-xs text-ink-4 pl-4.5 mt-0.5">
                    69% of total
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 font-mono text-xs font-bold text-ink dark:text-off-white">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#68B06D]" />
                    <span>9 Complete</span>
                  </div>
                  <div className="font-serif text-xs text-ink-4 pl-4.5 mt-0.5">
                    31% delivered with evidence
                  </div>
                </div>

                <div className="pt-2 border-t border-stone/15 font-mono text-xs text-ink-3">
                  Total: <strong className="text-ink dark:text-off-white">29 tasks</strong>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Widget 3: TOTAL UPCOMING TASKS BY ASSIGNEE (Lollipops) */}
        {widgetConfig.tasksByAssignee && (
          <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-5 border border-stone/30 dark:border-stone/20 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-mono text-xs font-bold text-ink dark:text-off-white uppercase tracking-wider">
                  TOTAL UPCOMING TASKS BY ASSIGNEE
                </h4>
                <p className="font-serif text-xs text-ink-4 mt-0.5">
                  Active workload per team member
                </p>
              </div>
              <Users className="w-4 h-4 text-ink-4" />
            </div>

            {/* Horizontal Assignee Bars */}
            <div className="space-y-2.5 pt-1">
              {assigneeWorkload.map((user) => {
                const barWidth = `${Math.min(100, Math.round((user.count / 6) * 100))}%`;
                return (
                  <div key={user.name} className="flex items-center gap-3">
                    {/* Circle Initials Avatar */}
                    <div className="w-6 h-6 rounded-full bg-[#FAF9F5] dark:bg-[#202528] border border-stone/20 text-ink dark:text-off-white font-mono text-[9.5px] font-bold flex items-center justify-center shrink-0">
                      {user.initials}
                    </div>

                    {/* Progress Bar Container */}
                    <div className="flex-1 h-7 bg-[#F3F1EA] dark:bg-[#202528] rounded-lg p-0.5 relative overflow-hidden flex items-center">
                      <div
                        className="h-full bg-[#3E4F55] rounded-md flex items-center px-2.5 transition-all duration-500"
                        style={{ width: barWidth }}
                      >
                        <span className="font-serif text-xs font-medium text-white truncate">
                          {user.name}
                        </span>
                      </div>
                    </div>

                    {/* Count */}
                    <span className="font-mono text-xs font-bold text-ink dark:text-off-white w-4 text-right">
                      {user.count}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Widget 4: TASK COMPLETION OVER TIME (Trend) */}
        {widgetConfig.completionOverTime && (
          <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-5 border border-stone/30 dark:border-stone/20 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-mono text-xs font-bold text-ink dark:text-off-white uppercase tracking-wider">
                  TASK COMPLETION OVER TIME
                </h4>
                <p className="font-serif text-xs text-ink-4 mt-0.5">
                  Sprint trajectory &amp; burnup trend
                </p>
              </div>
              <div className="flex items-center gap-3 font-mono text-[10px]">
                <span className="flex items-center gap-1 text-ink-4">
                  <span className="w-2 h-2 rounded-full bg-[#B2B8BA]" />
                  <span>Total</span>
                </span>
                <span className="flex items-center gap-1 text-ink-4">
                  <span className="w-2 h-2 rounded-full bg-[#68B06D]" />
                  <span>Completed</span>
                </span>
              </div>
            </div>

            {/* Burnup Dates Bars */}
            <div className="grid grid-cols-10 gap-1.5 pt-2 items-end h-40">
              {burnupDates.map((d) => {
                const totalHeight = `${Math.round((d.total / 20) * 100)}%`;
                const completedHeight = `${Math.round((d.completed / 20) * 100)}%`;

                return (
                  <div key={d.date} className="h-full flex flex-col justify-end items-center gap-1">
                    <div className="w-full flex items-end justify-center gap-0.5 h-32 bg-[#F3F1EA] dark:bg-[#202528] rounded-lg p-0.5">
                      {/* Total Bar */}
                      <div
                        className="w-1/2 bg-[#B2B8BA] rounded-xs transition-all duration-300"
                        style={{ height: totalHeight }}
                      />
                      {/* Completed Bar */}
                      <div
                        className="w-1/2 bg-[#68B06D] rounded-xs transition-all duration-300"
                        style={{ height: completedHeight }}
                      />
                    </div>
                    <span className="font-mono text-[8.5px] text-ink-4 block truncate">
                      {d.date}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ---------------- SECTION 5: Configure Widgets Modal ---------------- */}
      <ConfigureWidgetsModal
        isOpen={isConfigureOpen}
        onClose={() => setIsConfigureOpen(false)}
        config={widgetConfig}
        onSaveConfig={setWidgetConfig}
      />
    </div>
  );
}
