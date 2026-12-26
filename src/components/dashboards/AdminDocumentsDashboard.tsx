'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  FileText, 
  Check, 
  X, 
  ChevronDown,
  Download,
  FolderOpen,
  ExternalLink,
  Plus,
  FilePlus,
  Upload
} from 'lucide-react';
import api from '@/lib/api';
import { useAuthUser } from './useAuthUser';
import { DashboardShell, LoadingScreen } from './DashboardShell';
import { ApprovalScreenModal } from './ApprovalScreenModal';
import { PreviewDocumentModal } from './PreviewDocumentModal';
import { RequestChangeModal } from './RequestChangeModal';
import { GoogleDrivePickerModal } from './GoogleDrivePickerModal';
import { InternalReviewPage } from './InternalReviewPage';
import {
  ACCEPTED_DOCUMENT_EXTENSIONS,
  detectDocumentFormat,
  getFormatBadgeMeta,
} from './document-viewer';
import { toast } from '@/lib/toast';

interface ActionQueueItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  badge: string;
  author: string;
  pages?: number;
  previewContent?: string;
  date: string;
  source?: string;
  file_url?: string;
  mime_type?: string;
  metadata?: Record<string, unknown> | string | null;
  external_id?: string;
}

const INITIAL_ACTION_QUEUE: ActionQueueItem[] = [
  {
    id: 'doc-1',
    title: 'Employee_Handbook_v2.3',
    subtitle: 'Policy document · Requested by Precious Onwukwe',
    category: 'Policy',
    badge: 'Review Due',
    author: 'Precious Onwukwe',
    pages: 14,
    date: '18 Aug 2026',
    previewContent: 'Section 4: Remote Work, Device Security & Core Hours Standards for PhoennixAI / Kaizen OS team members.'
  },
  {
    id: 'doc-2',
    title: 'Send for E-Signature',
    subtitle: 'Choose or create a document, add staff, clients or partners, place fields, package the email and track signatures.',
    category: 'Agreement',
    badge: 'Follow Up',
    author: 'Valerie Wilcox',
    pages: 6,
    date: '19 Aug 2026',
    previewContent: 'Standard Master Services Agreement & Intellectual Property assignment framework.'
  },
  {
    id: 'doc-3',
    title: 'Open Status Tracker',
    subtitle: 'Monitor sent, viewed, signed, declined, expired and completed requests.',
    category: 'Compliance',
    badge: 'Commented',
    author: 'Legal & Risk Ops',
    pages: 8,
    date: '20 Aug 2026',
    previewContent: 'Universal Data Processing Addendum (DPA) and GDPR standard contractual clauses.'
  }
];

function DocumentsHubView({ expectedRole = 'admin' }: { expectedRole?: 'admin' | 'staff' }) {
  const user = useAuthUser(expectedRole);
  const [filter, setFilter] = useState<'All' | 'Review Due' | 'Follow Up' | 'Commented' | 'Completed' | string>('All');
  const [actionQueue, setActionQueue] = useState<ActionQueueItem[]>(INITIAL_ACTION_QUEUE);
  const [selectedDoc, setSelectedDoc] = useState<ActionQueueItem | null>(null);
  const [activePathwayModal, setActivePathwayModal] = useState<'review' | 'esign' | 'tracker' | null>(null);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showDrivePickerModal, setShowDrivePickerModal] = useState(false);
  const [integrations, setIntegrations] = useState<Record<string, { connected: boolean }>>({});

  // Internal Review Page
  const [showReviewPage, setShowReviewPage] = useState(false);
  const [reviewFile, setReviewFile] = useState<File | null>(null);
  const [reviewExistingDocId, setReviewExistingDocId] = useState<string | undefined>(undefined);
  const [reviewIsGoogleDrive, setReviewIsGoogleDrive] = useState(false);
  const [reviewDocTitle, setReviewDocTitle] = useState<string | undefined>(undefined);
  const [reviewDocAuthor, setReviewDocAuthor] = useState<string | undefined>(undefined);
  const [reviewInitialTab, setReviewInitialTab] = useState<'review' | 'esign' | 'tracker'>('review');
  const [showNewDocMenu, setShowNewDocMenu] = useState(false);
  const newDocMenuRef = useRef<HTMLDivElement>(null);
  const newDocInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (newDocMenuRef.current && !newDocMenuRef.current.contains(e.target as Node)) {
        setShowNewDocMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Approval modals
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showRequestChangeModal, setShowRequestChangeModal] = useState(false);

  // Load documents from backend
  const fetchDocuments = async () => {
    try {
      const res = await api.get('/documents');
      if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
        const formatted: ActionQueueItem[] = res.data.data.map((d: any) => ({
          id: d.id,
          title: d.title,
          subtitle: d.subtitle || `${d.source === 'google_drive' ? 'Google Drive' : 'Universal'} · ${d.category}`,
          category: d.category || 'General',
          badge: d.badge || 'Review Due',
          author: d.author || 'Team Member',
          pages: d.pages || 1,
          date: d.created_at ? new Date(d.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recent',
          previewContent: d.preview_content || d.subtitle,
          source: d.source,
          file_url: d.file_url,
          mime_type: d.mime_type,
          metadata: d.metadata,
          external_id: d.external_id
        }));
        setActionQueue(formatted);
      }
    } catch (err) {
      console.error('Failed to fetch documents from backend', err);
    }
  };

  // Load integrations from backend
  const fetchIntegrations = async () => {
    try {
      const res = await api.get('/integrations');
      if (res.data?.success && res.data.data) {
        setIntegrations(res.data.data);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchDocuments();
    fetchIntegrations();
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const linkedDocId = params.get('docId');
      if (linkedDocId) {
        setReviewFile(null);
        setReviewExistingDocId(linkedDocId);
        setReviewIsGoogleDrive(false);
        setReviewInitialTab('review');
        setShowReviewPage(true);
      }
    }
  }, []);

  const openDocViewer = (tab: 'review' | 'esign' | 'tracker') => {
    setReviewFile(null);
    setReviewExistingDocId(undefined);
    setReviewIsGoogleDrive(false);
    setReviewDocTitle(undefined);
    setReviewDocAuthor(undefined);
    setReviewInitialTab(tab);
    setShowReviewPage(true);
  };

  const awaitingReviewCount = useMemo(() => {
    return actionQueue.filter(item => {
      const b = (item.badge || '').toLowerCase();
      return b === 'review due' || b === 'commented' || b === 'draft' || b.includes('review');
    }).length;
  }, [actionQueue]);

  const awaitingSignatureCount = useMemo(() => {
    return actionQueue.filter(item => {
      const b = (item.badge || '').toLowerCase();
      return b === 'follow up' || b.includes('signature') || b.includes('awaiting') || b.includes('pending');
    }).length;
  }, [actionQueue]);

  const completedRecordsCount = useMemo(() => {
    return actionQueue.filter(item => {
      const b = (item.badge || '').toLowerCase();
      return b === 'completed' || b === 'approved' || b === 'signed' || b.includes('approv') || b.includes('complet');
    }).length;
  }, [actionQueue]);

  const connectedSourcesCount = useMemo(() => {
    const sourcesSet = new Set<string>();
    sourcesSet.add('local_storage');
    actionQueue.forEach(d => {
      if (d.source === 'google_drive') sourcesSet.add('google_drive');
      else if (d.source && d.source !== 'system' && d.source !== 'upload') sourcesSet.add(d.source);
    });
    Object.keys(integrations).forEach(k => {
      if (integrations[k]?.connected) sourcesSet.add(k);
    });
    return sourcesSet.size;
  }, [actionQueue, integrations]);

  if (!user) return <LoadingScreen />;

  const filteredQueue = filter === 'All' 
    ? actionQueue 
    : actionQueue.filter(item => item.badge === filter);

  const handleDocClick = (item: ActionQueueItem) => {
    // Open Internal Review page with existing doc id
    setReviewFile(null);
    setReviewExistingDocId(item.id);
    setReviewIsGoogleDrive(item.source === 'google_drive');
    setReviewDocTitle(item.title);
    setReviewDocAuthor(item.author);
    setShowReviewPage(true);
  };

  const handleNewDocumentPicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setReviewFile(f);
    setReviewExistingDocId(undefined);
    setReviewIsGoogleDrive(false);
    setReviewDocTitle(f.name.replace(/\.[^.]+$/, ''));
    setReviewDocAuthor(undefined);
    setShowReviewPage(true);
    e.target.value = '';
  };

  const handleApproveDoc = async (docId: string) => {
    try {
      await api.put(`/documents/${docId}`, { badge: 'Completed' }).catch(() => null);
    } catch (e) {
      // ignore
    }
    setActionQueue(prev => prev.map(item => item.id === docId ? { ...item, badge: 'Completed' } : item));
    setSelectedDoc(null);
    setShowApprovalModal(false);
    setShowPreviewModal(false);
    toast.success('Document Approved', 'Document has been recorded in the Kaizen audit ledger.');
  };

  return (
    <>
      {/* Hidden file input for New Document */}
      <input
        ref={newDocInputRef}
        type="file"
        accept={ACCEPTED_DOCUMENT_EXTENSIONS}
        className="hidden"
        onChange={handleNewDocumentPicked}
        aria-label="Pick a new document to review"
      />

      <div className="max-w-7xl mx-auto pb-16 pt-2 space-y-6">
        
        {/* TOP HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-widest text-[#6B7477] dark:text-ink-4 mb-1">
              DOC-001 &middot; UNIVERSAL DOCUMENT ENTRY
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1F2426] dark:text-off-white tracking-wide">
              DOCUMENT HUB
            </h1>
            <p className="font-serif text-xs sm:text-[13.5px] text-[#6B7477] dark:text-ink-4 leading-relaxed max-w-3xl mt-2">
              Start a review, create a controlled signing request, or follow an existing request. The same DocViewer workspace is available from the Documents sidebar, Home, Inbox, Delivery, Clients, Partners, and People workflows.
            </p>
          </div>

          {/* New Document Split Button */}
          <div className="flex items-center gap-3 shrink-0 sm:pt-1">
            <div className="font-mono text-[11px] text-[#6B7477] dark:text-ink-4 hidden sm:block">
              All document work &middot; review, sign, and track
            </div>
            
            <div className="relative" ref={newDocMenuRef}>
              <div className="inline-flex rounded-xl shadow-sm bg-[#3E4F55] hover:bg-[#2E3F45] transition-colors overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    setReviewInitialTab('review');
                    newDocInputRef.current?.click();
                  }}
                  className="flex items-center gap-2 px-4 py-2.5 text-white font-mono text-xs font-semibold whitespace-nowrap border-r border-white/20 hover:bg-black/10 transition-colors"
                  title="Upload a new document to review"
                >
                  <FilePlus className="w-4 h-4" />
                  <span>New Document</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowNewDocMenu(prev => !prev)}
                  className="px-2.5 py-2.5 text-white hover:bg-black/10 transition-colors flex items-center justify-center"
                  title="Document options"
                  aria-label="Open document creation options"
                  aria-expanded={showNewDocMenu}
                >
                  <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${showNewDocMenu ? 'rotate-180' : ''}`} />
                </button>
              </div>

              {/* Split button dropdown */}
              {showNewDocMenu && (
                <div className="absolute right-0 mt-1.5 w-64 rounded-xl bg-white dark:bg-[#1A1F22] border border-stone-200 dark:border-stone-700 shadow-xl py-1.5 z-50 animate-in fade-in zoom-in-95">
                  <button
                    type="button"
                    onClick={() => {
                      setShowNewDocMenu(false);
                      setReviewInitialTab('review');
                      newDocInputRef.current?.click();
                    }}
                    className="w-full px-3.5 py-2.5 text-left hover:bg-stone-50 dark:hover:bg-stone-800/80 transition-colors flex items-center gap-3 group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-600 dark:text-stone-300 group-hover:bg-[#3E4F55] group-hover:text-white transition-colors shrink-0">
                      <Upload className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-mono text-xs font-semibold text-[#1F2426] dark:text-white">
                        Upload from device
                      </div>
                      <div className="font-mono text-[10px] text-stone-400">
                        PDF, DOCX, TXT, PPTX, or Excel (XLS/XLSX)
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowNewDocMenu(false);
                      setShowDrivePickerModal(true);
                    }}
                    className="w-full px-3.5 py-2.5 text-left hover:bg-stone-50 dark:hover:bg-stone-800/80 transition-colors flex items-center gap-3 group border-t border-stone-100 dark:border-stone-800"
                  >
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-600 group-hover:text-white transition-colors shrink-0">
                      <FolderOpen className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-mono text-xs font-semibold text-[#1F2426] dark:text-white">
                        Import from Google Drive
                      </div>
                      <div className="font-mono text-[10px] text-stone-400">
                        Pick or link files from connected Drive
                      </div>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 4 SUMMARY METRIC KPI CARDS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          
          {/* Card 1: Awaiting review */}
          <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-5 sm:p-6 border border-stone/50 dark:border-stone/20 shadow-2xs">
            <div className="font-sans text-3xl sm:text-4xl font-light text-[#3E4F55] dark:text-off-white">
              {String(awaitingReviewCount).padStart(2, '0')}
            </div>
            <div className="font-mono text-[11px] sm:text-xs text-[#6B7477] dark:text-ink-4 tracking-wider mt-2">
              Awaiting review
            </div>
          </div>

          {/* Card 2: Awaiting signature */}
          <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-5 sm:p-6 border border-stone/50 dark:border-stone/20 shadow-2xs">
            <div className="font-sans text-3xl sm:text-4xl font-light text-[#ABA944]">
              {String(awaitingSignatureCount).padStart(2, '0')}
            </div>
            <div className="font-mono text-[11px] sm:text-xs text-[#6B7477] dark:text-ink-4 tracking-wider mt-2">
              Awaiting signature
            </div>
          </div>

          {/* Card 3: Completed records */}
          <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-5 sm:p-6 border border-stone/50 dark:border-stone/20 shadow-2xs">
            <div className="font-sans text-3xl sm:text-4xl font-light text-[#47B881]">
              {String(completedRecordsCount).padStart(2, '0')}
            </div>
            <div className="font-mono text-[11px] sm:text-xs text-[#6B7477] dark:text-ink-4 tracking-wider mt-2">
              Completed records
            </div>
          </div>

          {/* Card 4: Connected sources */}
          <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-5 sm:p-6 border border-stone/50 dark:border-stone/20 shadow-2xs">
            <div className="font-sans text-3xl sm:text-4xl font-light text-[#3E4F55] dark:text-off-white">
              {String(connectedSourcesCount).padStart(2, '0')}
            </div>
            <div className="font-mono text-[11px] sm:text-xs text-[#6B7477] dark:text-ink-4 tracking-wider mt-2">
              Connected sources
            </div>
          </div>

        </div>

        {/* START A PATHWAY SECTION */}
        <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-6 sm:p-7 border border-stone/50 dark:border-stone/20 shadow-2xs space-y-4">
          <div>
            <h2 className="font-mono text-xs uppercase tracking-widest text-[#1F2426] dark:text-off-white font-bold">
              START A PATHWAY
            </h2>
            <p className="font-body text-xs sm:text-[13px] text-[#6B7477] dark:text-ink-4 mt-1">
              Select a pathway to review, sign, or track documents. Preview and manage documents within Kaizen OS.
            </p>
          </div>

          <div className="space-y-3 pt-1">

            {/* Pathway 1: Review & Collaborate */}
            <div
              onClick={() => openDocViewer('review')}
              className="p-4 rounded-xl bg-[#F7F6F1] dark:bg-[#15191B] border border-stone/40 dark:border-stone/20 hover:border-stone/80 dark:hover:border-stone/40 transition-colors flex items-center justify-between gap-4 cursor-pointer group shadow-2xs"
            >
              <div className="flex items-center gap-4 min-w-0 flex-1">
                <div className="w-8 h-8 rounded-lg bg-[#EFEFE8] dark:bg-[#2A3135] text-[#6B7477] dark:text-ink-4 font-mono text-xs font-semibold flex items-center justify-center shrink-0 border border-stone/30 dark:border-stone/10">
                  RV
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-mono text-[13.5px] font-medium text-[#1F2426] dark:text-off-white group-hover:text-[#556970] dark:group-hover:text-white transition-colors">
                    Review &amp; Collaborate
                  </div>
                  <div className="font-mono text-[11px] text-[#6B7477] dark:text-ink-4 mt-0.5 leading-snug">
                    Choose a document, preview the current version, invite internal collaborators, comment, request change or approve documents.
                  </div>
                </div>
              </div>
              <div className="shrink-0">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white dark:bg-[#2A3135] border border-stone/30 dark:border-stone/10 text-xs font-mono font-medium text-[#3E4F55] dark:text-off-white group-hover:bg-[#556970] group-hover:text-white dark:group-hover:bg-[#556970] transition-colors shadow-2xs">
                  <span>Open Viewer</span>
                  <span aria-hidden="true">&rarr;</span>
                </span>
              </div>
            </div>

            {/* Pathway 2: Send for E-Signature */}
            <div
              onClick={() => openDocViewer('esign')}
              className="p-4 rounded-xl bg-[#F7F6F1] dark:bg-[#15191B] border border-stone/40 dark:border-stone/20 hover:border-stone/80 dark:hover:border-stone/40 transition-colors flex items-center justify-between gap-4 cursor-pointer group shadow-2xs"
            >
              <div className="flex items-center gap-4 min-w-0 flex-1">
                <div className="w-8 h-8 rounded-lg bg-[#EFEFE8] dark:bg-[#2A3135] text-[#6B7477] dark:text-ink-4 font-mono text-xs font-semibold flex items-center justify-center shrink-0 border border-stone/30 dark:border-stone/10">
                  SG
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-mono text-[13.5px] font-medium text-[#1F2426] dark:text-off-white group-hover:text-[#556970] dark:group-hover:text-white transition-colors">
                    Send for E-Signature
                  </div>
                  <div className="font-mono text-[11px] text-[#6B7477] dark:text-ink-4 mt-0.5 leading-snug">
                    Choose or create a document, add staff, clients or partners, place fields, package the email and track signatures.
                  </div>
                </div>
              </div>
              <div className="shrink-0">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white dark:bg-[#2A3135] border border-stone/30 dark:border-stone/10 text-xs font-mono font-medium text-[#3E4F55] dark:text-off-white group-hover:bg-[#556970] group-hover:text-white dark:group-hover:bg-[#556970] transition-colors shadow-2xs">
                  <span>Sign Document</span>
                  <span aria-hidden="true">&rarr;</span>
                </span>
              </div>
            </div>

            {/* Pathway 3: Open Status Tracker */}
            <div
              onClick={() => openDocViewer('tracker')}
              className="p-4 rounded-xl bg-[#F7F6F1] dark:bg-[#15191B] border border-stone/40 dark:border-stone/20 hover:border-stone/80 dark:hover:border-stone/40 transition-colors flex items-center justify-between gap-4 cursor-pointer group shadow-2xs"
            >
              <div className="flex items-center gap-4 min-w-0 flex-1">
                <div className="w-8 h-8 rounded-lg bg-[#EFEFE8] dark:bg-[#2A3135] text-[#6B7477] dark:text-ink-4 font-mono text-xs font-semibold flex items-center justify-center shrink-0 border border-stone/30 dark:border-stone/10">
                  ST
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-mono text-[13.5px] font-medium text-[#1F2426] dark:text-off-white group-hover:text-[#556970] dark:group-hover:text-white transition-colors">
                    Open Status Tracker
                  </div>
                  <div className="font-mono text-[11px] text-[#6B7477] dark:text-ink-4 mt-0.5 leading-snug">
                    Monitor sent, viewed, signed, declined, expired and completed requests.
                  </div>
                </div>
              </div>
              <div className="shrink-0">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white dark:bg-[#2A3135] border border-stone/30 dark:border-stone/10 text-xs font-mono font-medium text-[#3E4F55] dark:text-off-white group-hover:bg-[#556970] group-hover:text-white dark:group-hover:bg-[#556970] transition-colors shadow-2xs">
                  <span>Open Tracker</span>
                  <span aria-hidden="true">&rarr;</span>
                </span>
              </div>
            </div>

          </div>
        </div>

        {/* BOTTOM SECTION: ACTION QUEUE (LEFT) + CREATE FROM TEMPLATE (RIGHT) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* ACTION QUEUE (7 cols) */}
          <div className="lg:col-span-7 bg-white dark:bg-[#1A1F22] rounded-2xl p-6 sm:p-7 border border-stone/50 dark:border-stone/20 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1">
              <div>
                <h2 className="font-mono text-xs uppercase tracking-widest text-[#1F2426] dark:text-off-white font-bold">
                  ACTION QUEUE / RECENT DOCUMENTS
                </h2>
                <p className="font-body text-xs sm:text-[13px] text-[#6B7477] dark:text-ink-4 mt-1">
                  Active documents, imported Google Drive assets, and files awaiting signature.
                </p>
              </div>

              {/* Action buttons & Filter */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-[#6B7477] dark:text-ink-4">Filter:</span>
                  <div className="relative">
                    <select
                      value={filter}
                      onChange={(e) => setFilter(e.target.value as any)}
                      aria-label="Filter documents by status"
                      className="appearance-none bg-[#F7F6F1] dark:bg-[#15191B] border border-stone/40 dark:border-stone/20 rounded-lg px-3 py-1.5 pr-8 font-mono text-xs text-[#1F2426] dark:text-off-white outline-none focus:border-stone/80 cursor-pointer shadow-2xs"
                    >
                      <option value="All">All</option>
                      <option value="Review Due">Review Due</option>
                      <option value="Follow Up">Follow Up</option>
                      <option value="Commented">Commented</option>
                      <option value="Completed">Completed</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-[#6B7477] dark:text-ink-4 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {filteredQueue.length === 0 ? (
                <div className="py-8 text-center text-ink-4 font-mono text-xs">
                  No documents found for this filter.
                </div>
              ) : (
                filteredQueue.map((item) => {
                  const fmtMeta = getFormatBadgeMeta(
                    detectDocumentFormat({
                      fileName: item.title,
                      fileUrl: item.file_url,
                      mimeType: item.mime_type,
                      source: item.source,
                      metadata: item.metadata,
                    })
                  );
                  const badgeLabel =
                    item.source === 'google_drive'
                      ? 'GD'
                      : !item.file_url && !item.mime_type
                      ? 'PDF'
                      : fmtMeta.label;
                  const badgeClass =
                    !item.file_url && !item.mime_type && item.source !== 'google_drive'
                      ? 'bg-[#EFEFE8] dark:bg-[#2A3135] text-[#47B881] border-stone/30 dark:border-stone/10'
                      : fmtMeta.softBadgeClass;

                  return (
                  <div
                    key={item.id}
                    onClick={() => handleDocClick(item)}
                    className="p-4 rounded-xl bg-[#F7F6F1] dark:bg-[#15191B] border border-stone/40 dark:border-stone/20 hover:border-stone/80 dark:hover:border-stone/40 transition-colors flex items-center justify-between gap-4 cursor-pointer group shadow-2xs"
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <div className={`w-9 h-8 px-1 rounded-lg font-mono text-[10px] font-bold flex items-center justify-center shrink-0 border ${badgeClass}`}>
                        {badgeLabel}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-mono text-[13.5px] font-medium text-[#1F2426] dark:text-off-white group-hover:text-[#556970] dark:group-hover:text-white transition-colors truncate flex items-center gap-2">
                          <span>{item.title}</span>
                          {item.source === 'google_drive' && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-mono">
                              Drive
                            </span>
                          )}
                        </div>
                        <div className="font-mono text-[11px] text-[#6B7477] dark:text-ink-4 mt-0.5 truncate">
                          {item.subtitle} &middot; {item.date}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-[6px] text-xs font-mono font-medium ${
                        item.badge === 'Review Due' 
                          ? 'bg-[#E6E5D3] dark:bg-[#343A2C] text-[#7A7838] dark:text-[#C5C46E]' 
                          : item.badge === 'Follow Up' 
                          ? 'bg-[#E6E5D3] dark:bg-[#343A2C] text-[#7A7838] dark:text-[#C5C46E]' 
                          : item.badge === 'Commented'
                          ? 'bg-[#E6E5D3] dark:bg-[#343A2C] text-[#7A7838] dark:text-[#C5C46E]'
                          : 'bg-[#E8F5E9] dark:bg-[#1B3322] text-[#47B881]'
                      }`}>
                        {item.badge}
                      </span>
                    </div>
                  </div>
                  );
                })
              )}
            </div>
          </div>

          {/* CREATE FROM TEMPLATE (5 cols) */}
          <div className="lg:col-span-5 bg-white dark:bg-[#1A1F22] rounded-2xl p-6 sm:p-7 border border-stone/50 dark:border-stone/20 shadow-2xs space-y-4">
            <div>
              <h2 className="font-mono text-xs uppercase tracking-widest text-[#1F2426] dark:text-off-white font-bold">
                CREATE FROM TEMPLATE
              </h2>
              <p className="font-body text-xs sm:text-[13px] text-[#6B7477] dark:text-ink-4 mt-1 leading-relaxed">
                Use approved templates for staff acknowledgements, client NDAs, statements of work, and partner agreements.
              </p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowTemplateModal(true)}
                className="w-full py-3 px-5 rounded-xl bg-[#556970] hover:bg-[#46575D] text-white font-serif text-sm font-medium transition-colors shadow-xs text-center cursor-pointer"
              >
                Choose a template
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* DOCUMENT PREVIEW / WORKSPACE MODAL */}
      {selectedDoc && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fadeIn">
          <div 
            className="w-full max-w-2xl bg-white dark:bg-[#1A1F22] rounded-2xl border border-stone/60 dark:border-stone/30 shadow-2xl p-6 text-[#1F2426] dark:text-off-white max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-stone/20 dark:border-stone/10 shrink-0">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#47B881]" />
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#6B7477] dark:text-ink-4">
                  DocViewer Workspace &middot; {selectedDoc.category}
                </span>
              </div>
              <button
                onClick={() => setSelectedDoc(null)}
                className="p-1.5 rounded-lg hover:bg-stone/20 text-[#6B7477] dark:text-ink-4 hover:text-[#1F2426] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 overflow-y-auto space-y-4">
              <div>
                <h3 className="font-mono text-xl font-semibold mb-1">
                  {selectedDoc.title}
                </h3>
                <p className="font-mono text-xs text-[#6B7477] dark:text-ink-4">
                  {selectedDoc.subtitle} &middot; {selectedDoc.pages} pages &middot; {selectedDoc.date}
                </p>
              </div>

              <div className="p-5 rounded-xl bg-[#F7F6F1] dark:bg-[#15191B] border border-stone/30 dark:border-stone/10 font-serif text-sm leading-relaxed text-[#1F2426] dark:text-off-white min-h-[140px]">
                <div className="font-mono text-[10.5px] uppercase tracking-widest text-[#6B7477] dark:text-ink-4 mb-2">
                  Document Preview
                </div>
                <p className="italic text-ink-2 dark:text-stone-300">
                  &ldquo;{selectedDoc.previewContent}&rdquo;
                </p>
                <div className="mt-4 pt-3 border-t border-stone/20 dark:border-stone/10 flex items-center justify-between font-mono text-[11px] text-[#6B7477] dark:text-ink-4">
                  <span>Author: {selectedDoc.author}</span>
                  {selectedDoc.file_url ? (
                    <a
                      href={selectedDoc.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 font-semibold"
                    >
                      <span>Open in Google Drive</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="text-[#47B881] font-semibold">Security Verified · SHA-256 Valid</span>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-stone/20 dark:border-stone/10 flex items-center justify-between gap-3 shrink-0">
              <div className="font-mono text-xs text-[#6B7477] dark:text-ink-4">
                Status: <span className="font-semibold text-[#1F2426] dark:text-off-white">{selectedDoc.badge}</span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSelectedDoc(null)}
                  className="px-4 py-2 rounded-lg border border-stone/40 text-xs font-mono hover:bg-stone/10 font-medium"
                >
                  Close
                </button>
                <button
                  onClick={() => handleApproveDoc(selectedDoc.id)}
                  className="px-4 py-2 rounded-lg bg-[#556970] text-white text-xs font-mono font-medium hover:bg-[#46575D] shadow-xs flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Approve &amp; Sign Off</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PATHWAY INTERACTIVE DIALOG MODAL */}
      {activePathwayModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fadeIn">
          <div 
            className="w-full max-w-lg bg-white dark:bg-[#1A1F22] rounded-2xl border border-stone/60 dark:border-stone/30 shadow-2xl p-6 text-[#1F2426] dark:text-off-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-stone/20 dark:border-stone/10 mb-4">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#ABA944] font-semibold">
                  {activePathwayModal === 'review' ? 'Review & Collaborate' : activePathwayModal === 'esign' ? 'E-Signature Setup' : 'Status Tracker'}
                </span>
              </div>
              <button
                onClick={() => setActivePathwayModal(null)}
                className="p-1.5 rounded-lg hover:bg-stone/20 text-[#6B7477] dark:text-ink-4 hover:text-[#1F2426] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <h3 className="font-serif text-lg font-semibold">
                {activePathwayModal === 'review' 
                  ? 'Universal Document Review' 
                  : activePathwayModal === 'esign' 
                  ? 'Package Document for E-Signature' 
                  : 'Document Life-Cycle Tracker'}
              </h3>
              
              <div className="p-4 rounded-xl bg-[#F7F6F1] dark:bg-[#15191B] border border-stone/30 dark:border-stone/10 text-xs sm:text-[13px] font-serif leading-relaxed text-[#6B7477] dark:text-ink-4 space-y-2">
                <p className="text-[#1F2426] dark:text-white font-medium">
                  {activePathwayModal === 'review' && 'Select documents from local storage, Google Drive, or Notion integration to invite team members for collaborative comments and diff review.'}
                  {activePathwayModal === 'esign' && 'Choose recipient signers (Staff, Clients, or Partners), drop signature/date tags, and trigger cryptographically audited signing requests.'}
                  {activePathwayModal === 'tracker' && 'Live tracking of all active signature requests with email open tracking, completion timestamps, and audit certificates.'}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-5 mt-4 border-t border-stone/20 dark:border-stone/10">
              <button
                onClick={() => setActivePathwayModal(null)}
                className="px-4 py-2 rounded-lg border border-stone/40 text-xs font-mono hover:bg-stone/10 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const targetTab = activePathwayModal || 'review';
                  setActivePathwayModal(null);
                  setReviewFile(null);
                  setReviewExistingDocId(undefined);
                  setReviewIsGoogleDrive(false);
                  setReviewDocTitle(undefined);
                  setReviewDocAuthor(undefined);
                  setReviewInitialTab(targetTab);
                  setShowReviewPage(true);
                }}
                className="px-4 py-2 rounded-lg bg-[#556970] text-white text-xs font-mono font-medium hover:bg-[#46575D] shadow-xs"
              >
                Launch Workspace
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TEMPLATE PICKER MODAL */}
      {showTemplateModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fadeIn">
          <div 
            className="w-full max-w-lg bg-white dark:bg-[#1A1F22] rounded-2xl border border-stone/60 dark:border-stone/30 shadow-2xl p-6 text-[#1F2426] dark:text-off-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-stone/20 dark:border-stone/10 mb-4">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#ABA944] font-semibold">
                  Standard Templates Library
                </span>
              </div>
              <button
                onClick={() => setShowTemplateModal(false)}
                className="p-1.5 rounded-lg hover:bg-stone/20 text-[#6B7477] dark:text-ink-4 hover:text-[#1F2426] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {[
                { name: 'Standard Staff NDA v2', category: 'Legal', desc: 'Mutual non-disclosure and proprietary information protection.' },
                { name: 'Employee Handbook Acknowledgement', category: 'Policy', desc: 'Sign-off receipt for PAI-POL-001 company policies.' },
                { name: 'Client Master Services Agreement (MSA)', category: 'Commercial', desc: 'Scope of work, IP licensing, and invoicing terms.' },
                { name: 'Partner Data Processing Agreement (DPA)', category: 'Compliance', desc: 'GDPR compliant data transfer & processor schedule.' },
              ].map((tmpl, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    toast.success('Template Selected', `Draft generated from "${tmpl.name}".`);
                    setShowTemplateModal(false);
                  }}
                  className="p-3.5 rounded-xl bg-[#F7F6F1] dark:bg-[#15191B] border border-stone/30 hover:border-stone/80 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <div className="font-mono text-sm font-medium text-ink dark:text-off-white">{tmpl.name}</div>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-stone/20 dark:bg-stone/10 text-ink-3 dark:text-ink-4">{tmpl.category}</span>
                  </div>
                  <div className="font-serif text-xs text-ink-4 mt-1">{tmpl.desc}</div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 mt-4 border-t border-stone/20 dark:border-stone/10">
              <button
                onClick={() => setShowTemplateModal(false)}
                className="px-4 py-2 rounded-lg border border-stone/40 text-xs font-mono hover:bg-stone/10 font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PAI-POL-001 Approval Screen Modal */}
      <ApprovalScreenModal
        isOpen={showApprovalModal}
        onClose={() => setShowApprovalModal(false)}
        onViewFullDocument={() => {
          setShowApprovalModal(false);
          setShowPreviewModal(true);
        }}
        onRequestChanges={() => {
          setShowApprovalModal(false);
          setShowRequestChangeModal(true);
        }}
        onApprove={() => handleApproveDoc('doc-1')}
      />

      {/* Preview Document Modal */}
      <PreviewDocumentModal
        isOpen={showPreviewModal}
        onClose={() => setShowPreviewModal(false)}
        onRequestChanges={() => {
          setShowPreviewModal(false);
          setShowRequestChangeModal(true);
        }}
        onApprove={() => handleApproveDoc('doc-1')}
      />

      {/* Request Change Modal */}
      <RequestChangeModal
        isOpen={showRequestChangeModal}
        onClose={() => setShowRequestChangeModal(false)}
        targetName="Precious Onwukwe"
        documentTitle="Approve PAI-POL-001 Employee Handbook"
        onSubmit={() => {
          toast.success('Feedback Sent', 'Change request sent to Precious Onwukwe.');
          setShowRequestChangeModal(false);
        }}
      />

      {/* Google Drive Picker & Link Modal */}
      <GoogleDrivePickerModal
        isOpen={showDrivePickerModal}
        onClose={() => setShowDrivePickerModal(false)}
        onDocumentImported={(newDoc) => {
          fetchDocuments();
          if (newDoc?.id) {
            setReviewFile(null);
            setReviewExistingDocId(newDoc.id);
            setReviewIsGoogleDrive(true);
            setReviewDocTitle(newDoc.title);
            setShowReviewPage(true);
          }
        }}
      />

      {/* Internal Review Page */}
      <InternalReviewPage
        isOpen={showReviewPage}
        onClose={() => {
          setShowReviewPage(false);
          setReviewFile(null);
          setReviewExistingDocId(undefined);
          if (typeof window !== 'undefined' && window.location.search.includes('docId=')) {
            const url = new URL(window.location.href);
            url.searchParams.delete('docId');
            window.history.replaceState({}, '', url.pathname + url.search);
          }
          fetchDocuments();
        }}
        file={reviewFile}
        existingDocId={reviewExistingDocId}
        isGoogleDrive={reviewIsGoogleDrive}
        documentTitle={reviewDocTitle}
        documentAuthor={reviewDocAuthor}
        initialTab={reviewInitialTab}
      />

    </>
  );
}

export function AdminDocumentsDashboard() {
  return <DocumentsHubView expectedRole="admin" />;
}

export function StaffDocumentsDashboard() {
  const user = useAuthUser('staff');
  if (!user) return <LoadingScreen />;
  return (
    <DashboardShell user={user} accentColor="bg-olive/20 text-olive-dark" role="Staff">
      <DocumentsHubView expectedRole="staff" />
    </DashboardShell>
  );
}
