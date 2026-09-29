'use client';

import React, { useState, useEffect } from 'react';
import { useAuthUser } from './useAuthUser';
import { LoadingScreen } from './DashboardShell';
import { Bot, CheckSquare, ScrollText, Sparkles } from 'lucide-react';
import { toast } from '@/lib/toast';
import { 
  FilingAssistedModal, 
  AuditTrailModal, 
  CaptureModal, 
  InboxItemDetailModal 
} from './inbox';

type TabKey = 'triage' | 'priority' | 'decision' | 'placed';

interface InboxItem {
  id: string;
  title: string;
  description: string;
  tags: { label: string; tone?: 'restricted' }[];
  action?: string;
  badge?: { label: string; tone: 'ready' | 'decision' | 'restricted' | 'neutral' };
  meta: string;
  tabs: TabKey[];
}

const INBOX_ITEMS: InboxItem[] = [
  {
    id: 'inv-1',
    title: 'Gate 2 invoice overdue — Meridian Corp',
    description: 'Invoice PAI-INV-0087 is overdue. The pipeline cannot advance until payment clears.',
    tags: [{ label: 'Invoice' }, { label: 'Meridian' }, { label: 'Overdue' }],
    action: 'Place in project',
    badge: { label: 'Recommendation Ready', tone: 'ready' },
    meta: 'Yesterday · Pipeline',
    tabs: ['triage', 'priority'],
  },
  {
    id: 'supabase-research',
    title: 'Research Supabase edge functions for Kaizen OS auth layer',
    description: 'Stand-up capture: evaluate edge functions for token validation, RLS integration, and connection pooling.',
    tags: [{ label: 'Research' }, { label: 'Supabase' }, { label: 'Auth' }],
    action: 'Decide',
    badge: { label: 'Your Decision', tone: 'decision' },
    meta: 'Jul 31 · Capture',
    tabs: ['triage', 'decision'],
  },
  {
    id: 'onboarding-review',
    title: 'Private onboarding support case needs authorised review',
    description: 'Sensitive support context is withheld from this Inbox preview.',
    tags: [{ label: 'Onboarding' }, { label: 'Restricted', tone: 'restricted' }],
    action: 'Route People/HR',
    badge: { label: 'Restricted Review', tone: 'restricted' },
    meta: 'Yesterday · People/HR',
    tabs: ['triage', 'decision'],
  },
  {
    id: 'vendor-questionnaire',
    title: 'Vendor security questionnaire needs human triage',
    description: 'Scout enrichment did not complete. The source request is intact and ready for review.',
    tags: [{ label: 'Vendor' }, { label: 'Security' }],
    action: 'Place in resource',
    badge: { label: 'Recommendation Ready', tone: 'ready' },
    meta: 'Yesterday · Pipeline',
    tabs: ['triage'],
  },
  {
    id: 'policy-signoff',
    title: 'PAI-POL-001 Employee Handbook requires your sign-off',
    description: 'Precious submitted final changes. Three policy sections changed since your last review.',
    tags: [{ label: 'Policy' }, { label: 'Signoff' }, { label: 'People' }],
    badge: { label: 'Project', tone: 'neutral' },
    meta: '08:42 · Delivery',
    tabs: ['placed'],
  },
];

const TABS: { key: TabKey; label: string }[] = [
  { key: 'triage', label: 'Needs triage' },
  { key: 'priority', label: 'Kairos priority' },
  { key: 'decision', label: 'Your decision' },
  { key: 'placed', label: 'Placed' },
];

const BADGE_TONES: Record<string, string> = {
  ready: 'bg-stone/40 dark:bg-stone/15 text-ink-4',
  decision: 'bg-olive/15 text-olive-dark dark:text-olive font-semibold',
  restricted: 'bg-red-500/10 text-red-600 dark:text-red-400',
  neutral: 'bg-stone/40 dark:bg-stone/15 text-ink-4',
};

const AGENT_SIGNALS = [
  {
    id: 'kairos-signal',
    agent: 'KAIROS',
    confidence: 'HIGH CONFIDENCE',
    confidenceDot: 'bg-emerald-500',
    headline: 'Gate 2 invoice overdue, Meridian Corp.',
    note: 'A payment dependency has delayed client progression for three days.',
    primaryAction: 'Review Decision',
    secondaryAction: 'Why this matters',
  },
  {
    id: 'scout-decision',
    agent: 'SCOUT · DECISION NEEDED',
    confidence: 'LOW CONFIDENCE',
    confidenceDot: 'bg-olive',
    headline: 'Research Supabase edge functions for Kaizen OS auth layer',
    note: 'The note contains research intent but no active project, owner, scope, or deadline.',
    primaryAction: 'Open Overview',
  },
];

export function AdminInboxDashboard() {
  const user = useAuthUser('admin', 'view_inbox');
  const [activeTab, setActiveTab] = useState<TabKey>('triage');
  const [activeMode, setActiveMode] = useState<'assisted' | 'audit' | 'capture'>('capture');

  // Popups state
  const [isFilingModalOpen, setIsFilingModalOpen] = useState(false);
  const [isAuditTrailModalOpen, setIsAuditTrailModalOpen] = useState(false);
  const [isCaptureModalOpen, setIsCaptureModalOpen] = useState(false);
  const [selectedItemForDetail, setSelectedItemForDetail] = useState<InboxItem | null>(null);

  // Keyboard shortcut for capture (Ctrl + Space / Meta + Space)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.code === 'Space' || e.key === ' ')) {
        e.preventDefault();
        setIsCaptureModalOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!user) return <LoadingScreen />;

  const displayedItems = INBOX_ITEMS.filter(i => i.tabs.includes(activeTab));

  const getTabCount = (key: TabKey) => INBOX_ITEMS.filter(i => i.tabs.includes(key)).length;

  const handleAction = (item: InboxItem) => {
    setSelectedItemForDetail(item);
  };

  const handleAgentAction = (label: string, headline: string) => {
    const found = INBOX_ITEMS.find(i => headline.toLowerCase().includes(i.tags[0]?.label.toLowerCase()) || headline.includes(i.title.slice(0, 10)));
    if (found) {
      setSelectedItemForDetail(found);
    } else {
      setSelectedItemForDetail(INBOX_ITEMS[0]);
    }
  };

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* LEFT COLUMN — Decision layer */}
        <div className="lg:col-span-8">
          <div className="mb-5">
            <p className="font-mono text-[10px] uppercase tracking-widest text-olive font-semibold mb-1">Your decision layer</p>
            <h1 className="font-display text-3xl sm:text-4xl text-ink dark:text-off-white font-bold">Inbox</h1>
            <p className="font-body italic text-sm text-ink-4 leading-relaxed mt-2 max-w-xl">
              Every item arrives here. Scout indexes and labels; Kairos prioritises.
              You control where consequential work goes.
            </p>
          </div>

          <div className="flex items-center gap-2.5 mb-5">
            <button
              onClick={() => {
                setActiveMode('assisted');
                setIsFilingModalOpen(true);
              }}
              className={`px-4 py-2.5 rounded-lg font-serif text-sm border transition-colors ${activeMode === 'assisted' ? 'bg-slate-dark text-white border-slate-dark' : 'border-stone/60 dark:border-stone/25 text-ink dark:text-off-white hover:bg-fog dark:hover:bg-stone/10'}`}
            >
              Filling Assisted
            </button>
            <button
              onClick={() => {
                setActiveMode('audit');
                setIsAuditTrailModalOpen(true);
              }}
              className={`px-4 py-2.5 rounded-lg font-serif text-sm border transition-colors ${activeMode === 'audit' ? 'bg-slate-dark text-white border-slate-dark' : 'border-stone/60 dark:border-stone/25 text-ink dark:text-off-white hover:bg-fog dark:hover:bg-stone/10'}`}
            >
              Audit trail
            </button>
            <button
              onClick={() => {
                setActiveMode('capture');
                setIsCaptureModalOpen(true);
              }}
              className={`px-4 py-2.5 rounded-lg font-serif text-sm border transition-colors ${activeMode === 'capture' ? 'bg-slate-dark text-white border-slate-dark' : 'border-stone/60 dark:border-stone/25 text-ink dark:text-off-white hover:bg-fog dark:hover:bg-stone/10'}`}
            >
              Capture
            </button>
          </div>

          {/* Assisted filing banner */}
          <div
            className="relative flex flex-col items-start text-left mb-6 box-border"
            style={{
              width: '100%',
              height: '88px',
              borderRadius: '8px',
              background: 'linear-gradient(80.6deg, #556970 47.88%, #aba944)',
              padding: '10px',
              fontSize: '20px',
              color: '#bababa',
            }}
          >
            <h2 className="font-display text-lg tracking-wide text-white uppercase font-bold">Assisted Filing</h2>
            <p className="font-body italic text-sm text-white/80 mt-1">Agents propose P.A.R.A. placement and tags. Your approval routes work.</p>
            <p className="font-body italic text-[11px] text-white/40 mt-1">(Indexed by Scout · tags are searchable)</p>
            <button
              onClick={() => setIsFilingModalOpen(true)}
              className="absolute top-2.5 right-2.5 shrink-0 px-4 py-1.5 rounded-lg border border-white/70 text-white font-serif text-xs hover:bg-white/10 transition-colors"
            >
              Change
            </button>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-1 mb-4 border-b border-stone/30 dark:border-stone/20 pb-0">
            {TABS.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-3 py-2.5 font-serif text-sm border-b-2 transition-colors flex items-center gap-2 ${activeTab === tab.key ? 'border-ink dark:border-off-white text-ink dark:text-off-white font-semibold' : 'border-transparent text-ink-4 hover:text-ink dark:hover:text-off-white'}`}
              >
                {tab.label}
                <span className={`w-5 h-5 flex items-center justify-center rounded-full text-[10px] font-mono ${activeTab === tab.key ? 'bg-ink text-off-white dark:bg-off-white dark:text-ink' : 'bg-stone/40 dark:bg-stone/15 text-ink-4'}`}>
                  {getTabCount(tab.key)}
                </span>
              </button>
            ))}
          </div>

          {/* List */}
          <div className="space-y-3">
            {displayedItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-ink-4 space-y-3">
                <ScrollText className="w-8 h-8 opacity-20" />
                <p className="font-mono text-xs uppercase tracking-widest">No items found</p>
              </div>
            ) : (
              displayedItems.map(item => (
                <div
                  key={item.id}
                  onClick={() => setSelectedItemForDetail(item)}
                  className="flex items-start gap-0 rounded-xl border border-stone/40 dark:border-stone/15 bg-white dark:bg-[#1A1F22] overflow-hidden shadow-xs hover:border-stone/80 dark:hover:border-stone/40 hover:shadow-md cursor-pointer transition-all group"
                >
                  <div className="w-1 self-stretch bg-olive-dark shrink-0 group-hover:bg-[#ABA944] transition-colors" />
                  <div className="flex items-start gap-4 p-4 flex-1 min-w-0">
                    <div className="mt-0.5 w-8 h-8 rounded-md bg-olive/10 border border-olive/30 flex items-center justify-center shrink-0">
                      <CheckSquare className="w-4 h-4 text-olive-dark dark:text-olive" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="font-serif font-semibold text-base text-ink dark:text-off-white group-hover:text-olive-dark dark:group-hover:text-olive transition-colors">{item.title}</h3>
                      <p className="font-serif text-sm text-ink-4 mt-0.5 line-clamp-2">{item.description}</p>
                      <div className="flex items-center gap-1.5 mt-2.5 flex-wrap">
                        {item.tags.map(tag => (
                          <span
                            key={tag.label}
                            className={`font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded border ${tag.tone === 'restricted' ? 'bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400' : 'bg-olive/10 border-olive/20 text-ink-4'}`}
                          >
                            {tag.label}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0 ml-2">
                      {item.action && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAction(item);
                          }}
                          className="px-3 py-1.5 rounded-md border border-stone/50 dark:border-stone/25 text-ink dark:text-off-white font-serif text-xs whitespace-nowrap hover:bg-fog dark:hover:bg-stone/10 transition-colors"
                        >
                          {item.action}
                        </button>
                      )}
                      {item.badge && (
                        <span className={`font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded ${BADGE_TONES[item.badge.tone]}`}>
                          {item.badge.label}
                        </span>
                      )}
                      <span className="font-mono text-[10px] text-ink-4 whitespace-nowrap">{item.meta}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* RIGHT COLUMN — Agent signal */}
        <div className="lg:col-span-4 lg:sticky lg:top-6">
          <div className="flex items-start justify-between mb-5">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-olive font-semibold mb-1">Decision assistance</p>
              <h2 className="font-serif text-2xl text-ink dark:text-off-white">Agent signal</h2>
            </div>
            <button
              onClick={() => setIsAuditTrailModalOpen(true)}
              className="px-4 py-2 rounded-lg border border-stone/60 dark:border-stone/25 text-ink dark:text-off-white font-serif text-sm hover:bg-fog dark:hover:bg-stone/10 transition-colors shrink-0"
            >
              Audit trail
            </button>
          </div>

          <div className="space-y-4">
            {AGENT_SIGNALS.map(signal => (
              <div key={signal.id} className="rounded-xl border border-stone/40 dark:border-stone/15 bg-white dark:bg-[#1A1F22] p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-olive/10 border border-olive/30 flex items-center justify-center">
                      <Bot className="w-3.5 h-3.5 text-olive-dark dark:text-olive" />
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-ink-4">{signal.agent}</span>
                  </div>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-ink-4 flex items-center gap-1">
                    <span className={`w-1.5 h-1.5 rounded-full ${signal.confidenceDot}`} />
                    {signal.confidence}
                  </span>
                </div>
                <p className="font-serif italic text-base text-ink dark:text-off-white mb-3">{signal.headline}</p>
                <div className="rounded-lg p-3 mb-4" style={{ backgroundColor: 'rgba(171, 169, 68, 0.3)' }}>
                  <p className="font-serif italic text-sm text-ink-4 leading-relaxed">{signal.note}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleAgentAction(signal.primaryAction, signal.headline)}
                    className="px-3 py-2 rounded-lg bg-slate-dark text-white font-serif text-xs hover:bg-olive-dark transition-colors"
                  >
                    {signal.primaryAction}
                  </button>
                  {signal.secondaryAction && (
                    <button
                      onClick={() => handleAgentAction(signal.secondaryAction!, signal.headline)}
                      className="px-3 py-2 rounded-lg border border-stone/50 dark:border-stone/25 text-ink dark:text-off-white font-serif text-xs hover:bg-fog dark:hover:bg-stone/10 transition-colors"
                    >
                      {signal.secondaryAction}
                    </button>
                  )}
                </div>
              </div>
            ))}

            <div className="rounded-xl border border-stone/40 dark:border-stone/15 bg-white dark:bg-[#1A1F22] p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-olive/10 border border-olive/30 flex items-center justify-center">
                    <Sparkles className="w-3.5 h-3.5 text-olive-dark dark:text-olive" />
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-ink-4">SCOUT</span>
                </div>
                <span className="font-mono text-[9px] uppercase tracking-wider text-ink-4 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  INDEXING ACTIVE
                </span>
              </div>
              <p className="font-serif italic text-base text-ink dark:text-off-white">
                Labels are indexed for retrieval. Consequential work is never moved without human approval.
              </p>
            </div>
          </div>

          <p className="font-serif text-sm text-ink-2 dark:text-off-white/80 leading-relaxed mt-5">
            <span className="font-bold text-ink dark:text-off-white">Human approval is required</span> before movement, delegation, external sending, access changes, or any other consequential action. Scout may auto-index and add labels only within the configured scope.
          </p>
        </div>
      </div>

      {/* Popups */}
      <FilingAssistedModal
        isOpen={isFilingModalOpen}
        onClose={() => setIsFilingModalOpen(false)}
        onSave={(pref) => {
          toast.success('Filing preferences updated', `Mode set to ${pref.mode}.`);
        }}
      />

      <AuditTrailModal
        isOpen={isAuditTrailModalOpen}
        onClose={() => setIsAuditTrailModalOpen(false)}
      />

      <CaptureModal
        isOpen={isCaptureModalOpen}
        onClose={() => setIsCaptureModalOpen(false)}
      />

      <InboxItemDetailModal
        isOpen={Boolean(selectedItemForDetail)}
        onClose={() => setSelectedItemForDetail(null)}
        item={selectedItemForDetail}
        onAcceptPlacement={(itemId, dest) => {
          toast.success('Placement accepted', `Item routed to ${dest}.`);
        }}
      />
    </div>
  );
}
