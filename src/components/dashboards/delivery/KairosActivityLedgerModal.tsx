'use client';

import React, { useState } from 'react';
import {
  X,
  RotateCw,
  Download,
  Flame,
  Search,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  ShieldAlert,
} from 'lucide-react';
import { toast } from '@/lib/toast';

interface KairosActivityLedgerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApproveCheckpoint?: (id: string) => void;
}

export function KairosActivityLedgerModal({
  isOpen,
  onClose,
  onApproveCheckpoint,
}: KairosActivityLedgerModalProps) {
  const [selectedTab, setSelectedTab] = useState<'all' | 'signoff' | 'completed' | 'blocked'>('all');
  const [selectedActivityId, setSelectedActivityId] = useState('act-1');
  const [searchQuery, setSearchQuery] = useState('');
  const [approvedIds, setApprovedIds] = useState<Set<string>>(new Set());

  if (!isOpen) return null;

  const activities = [
    {
      id: 'act-1',
      subsystem: 'KAIROS QA SENTINEL V4.2',
      time: '12m ago',
      timestamp: 'Sep 27, 2026 · 11:46 AM',
      title: 'Prepared ONB-002 QA Bundle & Triple-Tab Verifications',
      description:
        'Automated 14 unit boundary assertions, WCAG 2.1 AA keyboard navigation tests, and responsive layout audits for the onboarding stepper. Awaiting 20% human executive sign-off for staff-tab edge case.',
      confidence: '94%',
      requiresDecision: true,
      category: 'signoff',
      ticket: 'PAI-DEL-006',
      ticketTitle: 'ONB-002 stepper component — final implementation QA',
      checkpointText: 'Review staff-tab role switch edge case and approve task progression to Done.',
      logs: [
        { name: 'DOM Tree & Accessibility Walkthrough', duration: '1.2s', detail: 'Passed 48/48 automated accessibility tags with zero contrast violations.' },
        { name: 'Integration Boundary Test Suite', duration: '3.4s', detail: 'Simulated 100 concurrent multi-step progressions with mock API latency.' },
        { name: 'Evidence Lock & SHA-256 Digest Generation', duration: '0.8s', detail: 'Cryptographic hash generated and linked to audit ledger.' },
      ],
    },
    {
      id: 'act-2',
      subsystem: 'KAIROS GOVERNANCE DAEMON',
      time: '28m ago',
      timestamp: 'Sep 27, 2026 · 11:30 AM',
      title: 'Linked Employee Handbook Compliance Evidence & Scanned Signatures',
      description:
        'Parsed legal counsel redlines on clause 4.2 (Remote Equipment Policy). Cross-referenced two internal comments and pre-assembled final acknowledgement PDF packet.',
      confidence: '91%',
      requiresDecision: true,
      category: 'signoff',
      ticket: 'PAI-DEL-007',
      ticketTitle: 'Employee handbook policy draft v2.3 (PAI-POL-001)',
      checkpointText: 'Confirm clause 4.2 amendment resolution and release signature package.',
      logs: [
        { name: 'Redline Clause Diff Extraction', duration: '0.9s', detail: 'Identified 2 delta clauses against standard ISO compliance profile.' },
        { name: 'Legal Audit Signature Trail Hash', duration: '1.1s', detail: 'Linked scanned signatory hashes to policy register.' },
      ],
    },
    {
      id: 'act-3',
      subsystem: 'STRATEGIC FORECASTING ENGINE',
      time: '45m ago',
      timestamp: 'Sep 27, 2026 · 11:13 AM',
      title: 'Forecasted Sprint 13 Capacity & Trade-Off Recommendation',
      description:
        'Analyzed velocity across 6 engineers against active client milestones. Recommended prioritizing Client Portal over secondary breakpoint polish to de-risk Q4 renewal.',
      confidence: '88%',
      requiresDecision: true,
      category: 'signoff',
      ticket: 'PAI-DEL-013',
      ticketTitle: 'Sprint 13 Capacity & Client Portal Prioritization',
      checkpointText: 'Adopt Kairos capacity forecast and reorder Sprint 13 backlog.',
      logs: [
        { name: 'Monte Carlo Velocity Simulation', duration: '2.5s', detail: 'Simulated 10,000 sprint iterations across current backlog contracts.' },
        { name: 'Trade-off Frontier Formulation', duration: '1.4s', detail: 'Determined 94.2% on-time milestone delivery probability.' },
      ],
    },
    {
      id: 'act-4',
      subsystem: 'KAIROS AMBIENT GMAIL DAEMON',
      time: '1h ago',
      timestamp: 'Sep 27, 2026 · 10:58 AM',
      title: 'Isolated API Gateway Latency Spike for Crestline Global ($180k ARR)',
      description:
        'Ingested Marcus Vance renewal risk email, diagnosed AWS eu-west-1 cross-AZ routing queue timeout, provisioned dedicated throughput, and drafted executive SLA memo.',
      confidence: '96%',
      requiresDecision: false,
      category: 'completed',
      ticket: 'PAI-DEL-010',
      ticketTitle: 'API Gateway latency anomaly remediation',
      checkpointText: 'Auto-resolved: Throughput provisioned; customer memo delivered to draft.',
      logs: [
        { name: 'Email Intent & Urgency Extraction', duration: '0.4s', detail: 'Sentiment flagged: High Priority Client Escalation.' },
        { name: 'Cross-AZ Route Diagnostic', duration: '1.8s', detail: 'Rerouted socket pools away from degraded AZ node.' },
      ],
    },
    {
      id: 'act-5',
      subsystem: 'KAIROS CODEBASE SENTINEL',
      time: '2h ago',
      timestamp: 'Sep 27, 2026 · 09:46 AM',
      title: 'Design token migration divergence identified in QA gate 1',
      description:
        'Audited 42 component files during build. Detected 3 olive color tokens missing hex definitions. Automated fallback definitions and staged patch.',
      confidence: '93%',
      requiresDecision: false,
      category: 'completed',
      ticket: 'PAI-DEL-009',
      ticketTitle: 'Design system token migration',
      checkpointText: 'Resolved by automated pull request #142.',
      logs: [
        { name: 'Token AST Scan', duration: '1.1s', detail: 'Scanned 14,200 lines of CSS and styled tokens.' },
      ],
    },
    {
      id: 'act-6',
      subsystem: 'KAIROS SECURITY MONITOR',
      time: '3h ago',
      timestamp: 'Sep 27, 2026 · 08:30 AM',
      title: 'GCP IAM service account permission block for NVIDIA NIM API',
      description:
        'George Stavros blocked awaiting GCP IAM secret manager grant. Auto-escalated to Valerie Wilcox with justification brief.',
      confidence: '82%',
      requiresDecision: true,
      category: 'blocked',
      ticket: 'PAI-DEL-010',
      ticketTitle: 'NVIDIA NIM scaffold server permission',
      checkpointText: 'Executive grant required for GCP IAM service key.',
      logs: [
        { name: 'Permission Audit & Gap Analysis', duration: '0.6s', detail: 'Identified missing roles/secretmanager.secretAccessor role.' },
      ],
    },
  ];

  const filteredActivities = activities.filter((act) => {
    if (selectedTab === 'signoff' && !act.requiresDecision) return false;
    if (selectedTab === 'completed' && act.category !== 'completed') return false;
    if (selectedTab === 'blocked' && act.category !== 'blocked') return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        act.title.toLowerCase().includes(q) ||
        act.description.toLowerCase().includes(q) ||
        act.subsystem.toLowerCase().includes(q) ||
        act.ticket.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const activeActivity =
    activities.find((a) => a.id === selectedActivityId) || activities[0];

  const handleApprove = (actId: string) => {
    setApprovedIds((prev) => new Set(prev).add(actId));
    onApproveCheckpoint?.(actId);
    toast.success('Checkpoint Approved', 'Task progression approved and moved to Done.');
  };

  const handleExport = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(activities, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `kairos-audit-ledger-${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    toast.success('Audit Exported', 'Kairos audit trail exported as JSON ledger.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white dark:bg-[#1A1F22] rounded-3xl w-full max-w-5xl h-[88vh] border border-stone/30 dark:border-stone/20 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-stone/20 dark:border-stone/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#F4F1E8] dark:bg-[#2A271D] text-[#8F8137] border border-[#E5DECA] dark:border-[#3D3728] flex items-center justify-center">
              <Flame className="w-5 h-5 fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[9px] uppercase tracking-wider text-ink-4 font-bold">
                  AUTONOMOUS AGENT PARTNER
                </span>
                <span className="px-2 py-0.5 rounded-full font-mono text-[9px] font-bold bg-[#E5EFDB] dark:bg-[#2A3B22] text-[#4E752D] dark:text-[#A7D180]">
                  System Active v4.2
                </span>
              </div>
              <h2 className="font-serif text-lg font-bold text-ink dark:text-off-white">
                Kairos Activity Ledger &amp; Audit Trail
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toast.info('Refreshed', 'Synced live audit ledger with cluster state.')}
              className="p-2 rounded-xl border border-stone/30 dark:border-stone/20 hover:bg-stone/10 text-ink-3 transition-colors cursor-pointer"
              title="Refresh Ledger"
            >
              <RotateCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone/30 dark:border-stone/20 hover:bg-stone/10 font-mono text-xs text-ink dark:text-off-white font-medium transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Audit</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl border border-stone/30 dark:border-stone/20 hover:bg-stone/10 text-ink-4 hover:text-ink transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 4 Metric Cards */}
        <div className="p-5 grid grid-cols-2 md:grid-cols-4 gap-3 bg-[#FAF9F5] dark:bg-[#202528] border-b border-stone/20 dark:border-stone/10">
          <div className="bg-white dark:bg-[#1A1F22] p-3 rounded-2xl border border-stone/20">
            <div className="font-mono text-[9px] uppercase text-ink-4 font-bold">ACTIVE JOBS</div>
            <div className="font-serif text-xl font-bold text-ink dark:text-off-white mt-0.5">3 Running</div>
            <div className="font-mono text-[10px] text-ink-4 mt-0.5">QA bundle · redlines · sync</div>
          </div>
          <div className="bg-white dark:bg-[#1A1F22] p-3 rounded-2xl border border-stone/20">
            <div className="font-mono text-[9px] uppercase text-ink-4 font-bold">80/20 LEVERAGE RATIO</div>
            <div className="font-serif text-xl font-bold text-[#8F8137] mt-0.5">94.2% Confidence</div>
            <div className="font-mono text-[10px] text-ink-4 mt-0.5">Zero unauthorized commits</div>
          </div>
          <div className="bg-white dark:bg-[#1A1F22] p-3 rounded-2xl border border-stone/20">
            <div className="font-mono text-[9px] uppercase text-ink-4 font-bold">NEEDS 20% SIGN-OFF</div>
            <div className="font-serif text-xl font-bold text-[#D94F4F] mt-0.5">3 Checkpoints</div>
            <div className="font-mono text-[10px] text-ink-4 mt-0.5">Founder decisions waiting</div>
          </div>
          <div className="bg-white dark:bg-[#1A1F22] p-3 rounded-2xl border border-stone/20">
            <div className="font-mono text-[9px] uppercase text-ink-4 font-bold">IMMUTABLE EVIDENCE</div>
            <div className="font-serif text-xl font-bold text-[#4E752D] dark:text-[#A7D180] mt-0.5">14 Certified</div>
            <div className="font-mono text-[10px] text-ink-4 mt-0.5">Cryptographically preserved</div>
          </div>
        </div>

        {/* Tab & Search Bar */}
        <div className="px-5 py-3 border-b border-stone/20 dark:border-stone/10 flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#1A1F22]">
          <div className="inline-flex rounded-xl p-1 bg-[#FAF9F5] dark:bg-[#202528] border border-stone/20">
            {[
              { id: 'all', label: 'All Activities (6)' },
              { id: 'signoff', label: 'Needs Sign-off (3)' },
              { id: 'completed', label: 'Completed Runs' },
              { id: 'blocked', label: 'Blocked / Risks' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedTab(tab.id as any)}
                className={`px-3 py-1 rounded-lg font-mono text-xs font-semibold cursor-pointer transition-all ${
                  selectedTab === tab.id
                    ? 'bg-[#3E4F55] text-white shadow-2xs'
                    : 'text-ink-4 hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-ink-4" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search actions, subsystem"
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-stone/20 bg-[#FAF9F5] dark:bg-[#202528] font-mono text-xs text-ink dark:text-off-white outline-hidden focus:border-[#3E4F55]"
            />
          </div>
        </div>

        {/* 2-Column Ledger Body */}
        <div className="flex-1 flex min-h-0 overflow-hidden divide-x divide-stone/20 dark:divide-stone/10">
          {/* Left Column: Activity List */}
          <div className="w-1/2 overflow-y-auto p-4 space-y-2.5">
            {filteredActivities.map((act) => {
              const isSelected = act.id === selectedActivityId;
              const isApproved = approvedIds.has(act.id);

              return (
                <div
                  key={act.id}
                  onClick={() => setSelectedActivityId(act.id)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#3E4F55] bg-[#FAF9F5] dark:bg-[#202528] shadow-xs'
                      : 'border-stone/20 hover:border-stone/40 bg-white dark:bg-[#1A1F22]'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[9.5px] text-ink-4 font-semibold">
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#8F8137]" />
                      <span>{act.subsystem}</span>
                    </span>
                    <span>{act.time}</span>
                  </div>

                  <h4 className="font-serif text-xs font-bold text-ink dark:text-off-white mt-1">
                    {act.title}
                  </h4>
                  <p className="font-serif text-xs text-ink-4 line-clamp-2 mt-1 leading-relaxed">
                    {act.description}
                  </p>

                  <div className="mt-2.5 flex items-center justify-between">
                    {act.requiresDecision && !isApproved ? (
                      <span className="px-2 py-0.5 rounded-full font-mono text-[9px] font-bold bg-[#FAF2DA] text-[#8F8137] border border-[#ECDDB8]">
                        20% Decision Required
                      </span>
                    ) : isApproved ? (
                      <span className="px-2 py-0.5 rounded-full font-mono text-[9px] font-bold bg-[#E5EFDB] text-[#4E752D]">
                        ✓ Approved
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full font-mono text-[9px] font-bold bg-stone/10 text-ink-4">
                        Automated Run
                      </span>
                    )}

                    <span className="font-mono text-[10px] text-ink-4 font-semibold">
                      Confidence {act.confidence}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Detail View */}
          <div className="w-1/2 overflow-y-auto p-5 space-y-4 bg-white dark:bg-[#1A1F22]">
            <div>
              <div className="flex items-center justify-between font-mono text-xs text-ink-4">
                <span className="px-2 py-0.5 rounded-md bg-stone/15 font-semibold text-ink dark:text-off-white">
                  {activeActivity.subsystem}
                </span>
                <span>{activeActivity.timestamp}</span>
              </div>

              <h3 className="font-serif text-base font-bold text-ink dark:text-off-white mt-2">
                {activeActivity.title}
              </h3>
              <p className="font-serif text-xs text-ink-4 leading-relaxed mt-1.5">
                {activeActivity.description}
              </p>
            </div>

            {/* Ticket Link */}
            <div className="p-3 rounded-xl border border-stone/20 bg-[#FAF9F5] dark:bg-[#202528] flex items-center justify-between">
              <div className="font-mono text-xs font-semibold text-ink dark:text-off-white flex items-center gap-1.5 truncate">
                <strong className="text-[#3E4F55] dark:text-[#A7D180]">{activeActivity.ticket}</strong>
                <span className="truncate">{activeActivity.ticketTitle}</span>
              </div>
              <button
                type="button"
                onClick={() => toast.info('Task Drawer', `Opening ${activeActivity.ticket}`)}
                className="font-serif text-xs text-olive hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <span>Open Task Drawer</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            </div>

            {/* Checkpoint Action Box */}
            {activeActivity.requiresDecision && (
              <div className="p-4 rounded-2xl border border-[#ECDDB8] bg-[#FBF8EF] dark:bg-[#2B271A] space-y-3">
                <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#8F8137]">
                  <ShieldAlert className="w-4 h-4" />
                  <span>20% EXECUTIVE CHECKPOINT REQUIRED</span>
                </div>
                <p className="font-serif text-xs text-ink-3 dark:text-off-white leading-relaxed">
                  {activeActivity.checkpointText}
                </p>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={approvedIds.has(activeActivity.id)}
                    onClick={() => handleApprove(activeActivity.id)}
                    className={`px-3.5 py-1.5 rounded-xl font-serif text-xs font-semibold cursor-pointer shadow-xs transition-all ${
                      approvedIds.has(activeActivity.id)
                        ? 'bg-[#4E752D] text-white'
                        : 'bg-[#3E4F55] hover:bg-[#2F3B40] text-white'
                    }`}
                  >
                    {approvedIds.has(activeActivity.id) ? '✓ Approved & Moved to Done' : '✓ Approve & Move to Done'}
                  </button>
                  <button
                    type="button"
                    onClick={() => toast.info('Evidence Bundle', 'Opening QA verification evidence.')}
                    className="px-3.5 py-1.5 rounded-xl border border-stone/30 bg-white dark:bg-[#1A1F22] font-serif text-xs font-medium text-ink dark:text-off-white hover:bg-stone/10 transition-colors cursor-pointer"
                  >
                    Inspect QA Evidence
                  </button>
                </div>
              </div>
            )}

            {/* Step execution logs */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-ink-4 font-bold">
                <span>AUTONOMOUS STEP EXECUTION LOG</span>
                <span>{activeActivity.logs.length} steps recorded</span>
              </div>

              <div className="space-y-2">
                {activeActivity.logs.map((log, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-stone/20 bg-[#FAF9F5] dark:bg-[#202528] space-y-1"
                  >
                    <div className="flex items-center justify-between font-serif text-xs font-bold text-ink dark:text-off-white">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#4E752D]" />
                        <span>{log.name}</span>
                      </span>
                      <span className="font-mono text-[10px] text-ink-4 font-normal">{log.duration}</span>
                    </div>
                    <p className="font-serif text-xs text-ink-4 pl-5">{log.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-stone/20 dark:border-stone/10 flex items-center justify-between bg-[#FAF9F5] dark:bg-[#202528]">
          <div className="flex items-center gap-2 font-mono text-[11px] text-ink-4">
            <Sparkles className="w-3.5 h-3.5 text-[#8F8137]" />
            <span>Kaizen OS Autonomous Protocol v4.2 · All actions cryptographically logged.</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-[#3E4F55] hover:bg-[#2F3B40] text-white font-serif text-xs font-semibold transition-colors cursor-pointer"
          >
            Close Ledger
          </button>
        </div>
      </div>
    </div>
  );
}
