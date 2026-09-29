'use client';

import React, {
  useState, useEffect, useRef, useCallback, useMemo,
} from 'react';
import {
  X, ChevronLeft, ChevronRight, Maximize2, Minimize2,
  MessageSquare, Plus, Check, FileText, ArrowLeft,
  PenLine, Calendar, Type, Hash, Trash2, Send,
  Search, UserPlus, Loader2, AlertCircle, ExternalLink, Download,
  Users, MessageCircle, Clock, CheckSquare,
  ChevronDown, Upload, FolderOpen,
} from 'lucide-react';
import api from '@/lib/api';
import { toast } from '@/lib/toast';
import { GoogleDrivePickerModal } from './GoogleDrivePickerModal';

/* ──────────────────────────────────────────────────
   Types
────────────────────────────────────────────────── */
interface TeamMember {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  avatar_url?: string;
  job_title?: string;
  department?: string;
  roles?: string[];
}

interface Collaborator {
  id: string;
  user_id: string;
  role: string;
  first_name: string;
  last_name: string;
  email: string;
  avatar_url?: string;
  job_title?: string;
}

interface DocComment {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  email: string;
  avatar_url?: string;
  section_key?: string;
  body: string;
  resolved: boolean;
  created_at: string;
  pos_x?: number;
  pos_y?: number;
  page_number?: number;
}

interface BackendDoc {
  id: string;
  title: string;
  file_url?: string;
  mime_type?: string;
  author?: string;
  file_size?: number;
  source: string;
  pages: number;
  created_at: string;
  badge?: string;
  comment_count?: number;
  collaborator_count?: number;
}

type FieldType = 'signature' | 'initials' | 'date' | 'text';

interface SignatureField {
  id: string;
  type: FieldType;
  x: number;
  y: number;
  assignee: string;
  page?: number;
}

interface EsignRecipient {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar_url?: string;
  isCustom?: boolean;
}

interface InternalReviewPageProps {
  isOpen: boolean;
  onClose: () => void;
  file?: File | null;
  isGoogleDrive?: boolean;
  documentTitle?: string;
  documentAuthor?: string;
  existingDocId?: string;
  initialTab?: 'review' | 'esign' | 'tracker';
}

/* ──────────────────────────────────────────────────
   Constants
────────────────────────────────────────────────── */
const FIELD_CFG: Record<FieldType, { label: string; icon: React.ReactNode; color: string; bg: string; border: string; width: number; height: number }> = {
  signature: { label: 'Signature', icon: <PenLine className="w-3 h-3" />, color: '#3E4F55', bg: '#F0F4F5', border: '#3E4F55', width: 160, height: 48 },
  initials:  { label: 'Initials',  icon: <Hash className="w-3 h-3" />,    color: '#7A5C2E', bg: '#FAF5EE', border: '#C5A878', width: 100, height: 40 },
  date:      { label: 'Date',      icon: <Calendar className="w-3 h-3" />, color: '#2E5C8A', bg: '#EEF4FA', border: '#7AAAD4', width: 140, height: 40 },
  text:      { label: 'Text',      icon: <Type className="w-3 h-3" />,     color: '#5C3E7A', bg: '#F5F0FA', border: '#C5A8D4', width: 180, height: 40 },
};

const ACCENT = '#46565C';

/* ──────────────────────────────────────────────────
   Helpers
────────────────────────────────────────────────── */
function avatar(u: { first_name: string; last_name: string; avatar_url?: string }, size = 26) {
  const initials = `${u.first_name?.[0] || ''}${u.last_name?.[0] || ''}`.toUpperCase();
  const bg = '#' + [...(u.first_name + u.last_name)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) & 0xffffff, 5381).toString(16).padStart(6, '0').slice(0, 6);
  if (u.avatar_url) {
    const src = u.avatar_url.startsWith('http') ? u.avatar_url : `http://localhost:3002${u.avatar_url}`;
    return (
      <img
        src={src}
        alt={`${u.first_name} ${u.last_name}`}
        style={{ width: size, height: size }}
        className="rounded-full object-cover border-2 border-white dark:border-[#1A1F22] shrink-0"
        onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
      />
    );
  }
  return (
    <div
      style={{ width: size, height: size, backgroundColor: bg, fontSize: size * 0.36 }}
      className="rounded-full flex items-center justify-center font-bold text-white border-2 border-white dark:border-[#1A1F22] shrink-0 font-mono"
    >
      {initials}
    </div>
  );
}

function fmtSize(bytes?: number) {
  if (!bytes) return '1.6 MB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function GoogleDriveLogo({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 87.3 78" xmlns="http://www.w3.org/2000/svg">
      <path d="m6.6 66.85 3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8h-27.5c0 1.55.4 3.1 1.2 4.5z" fill="#0066da"/>
      <path d="m43.65 25-13.75-23.8c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44a9.06 9.06 0 0 0 -1.2 4.5h27.5z" fill="#00ac47"/>
      <path d="m73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5h-27.502l5.852 11.5z" fill="#ea4335"/>
      <path d="m43.65 25 13.75-23.8c-1.35-.8-2.9-1.2-4.5-1.2h-18.5c-1.6 0-3.15.45-4.5 1.2z" fill="#00832d"/>
      <path d="m59.8 53h-32.3l-13.75 23.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z" fill="#2684fc"/>
      <path d="m73.4 26.5-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3l-13.75 23.8 16.15 27h27.45c0-1.55-.4-3.1-1.2-4.5z" fill="#ffba00"/>
    </svg>
  );
}

async function countPdfPagesFromBlob(blob: Blob | File): Promise<number> {
  try {
    const buffer = await blob.arrayBuffer();
    const text = new TextDecoder('latin1').decode(buffer);
    const pageMatches = text.match(/\/Type\s*\/Page[^s]/g);
    if (pageMatches && pageMatches.length > 0) {
      return pageMatches.length;
    }
    const countMatch = text.match(/\/Count\s+(\d+)/);
    if (countMatch && parseInt(countMatch[1], 10) > 0) {
      return parseInt(countMatch[1], 10);
    }
  } catch (e) {
    console.warn('Could not extract PDF page count:', e);
  }
  return 1;
}

/* ──────────────────────────────────────────────────
   Draggable Signature Field Widget
────────────────────────────────────────────────── */
function SigFieldWidget({ field, isSelected, onSelect, onRemove, onMove, canvasRef }: {
  field: SignatureField;
  isSelected: boolean;
  onSelect: () => void;
  onRemove: () => void;
  onMove: (x: number, y: number) => void;
  canvasRef: React.RefObject<HTMLDivElement | null>;
}) {
  const cfg = FIELD_CFG[field.type];
  const dragRef = useRef<{ sx: number; sy: number; fx: number; fy: number } | null>(null);

  const onMouseDown = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation(); onSelect();
    const canvas = canvasRef.current;
    if (!canvas) return;
    dragRef.current = { sx: e.clientX, sy: e.clientY, fx: field.x, fy: field.y };
    const move = (ev: MouseEvent) => {
      if (!dragRef.current) return;
      const r = canvasRef.current?.getBoundingClientRect();
      if (!r) return;
      const dx = ((ev.clientX - dragRef.current.sx) / r.width) * 100;
      const dy = ((ev.clientY - dragRef.current.sy) / r.height) * 100;
      onMove(Math.max(0, Math.min(85, dragRef.current.fx + dx)), Math.max(0, Math.min(90, dragRef.current.fy + dy)));
    };
    const up = () => { dragRef.current = null; window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  };

  return (
    <div
      onMouseDown={onMouseDown}
      onClick={e => { e.stopPropagation(); onSelect(); }}
      className={`absolute select-none cursor-grab active:cursor-grabbing ${isSelected ? 'z-30' : 'z-20'}`}
      style={{ left: `${field.x}%`, top: `${field.y}%`, width: cfg.width }}
    >
      <div
        className={`rounded-md border-2 border-dashed px-2 py-1.5 flex flex-col gap-0.5 transition-all ${isSelected ? 'shadow-lg ring-2 ring-offset-1 ring-[#3E4F55]/40' : 'shadow-sm hover:shadow-md'}`}
        style={{ backgroundColor: cfg.bg, borderColor: cfg.border, minHeight: cfg.height }}
      >
        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center gap-1" style={{ color: cfg.color }}>
            {cfg.icon}
            <span className="font-mono text-[10px] font-semibold">{cfg.label}</span>
          </div>
          {isSelected && (
            <button type="button" onMouseDown={e => e.stopPropagation()} onClick={e => { e.stopPropagation(); onRemove(); }}
              className="w-4 h-4 rounded-full bg-red-100 hover:bg-red-200 text-red-500 flex items-center justify-center">
              <X className="w-2.5 h-2.5" />
            </button>
          )}
        </div>
        <div className="font-mono text-[9px] opacity-60 truncate" style={{ color: cfg.color }}>{field.assignee}</div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────
   Default Handbook Pages (matches internal review.png)
────────────────────────────────────────────────── */
const DEFAULT_HANDBOOK_PAGES = [
  {
    page: 1,
    title: 'PhoennixAI — Employee Handbook',
    subtitle: 'Version 2.3 · Policy document · Uploaded by Precious Onwukwe',
    sections: [
      {
        title: '1. Remote Work Policy',
        body: 'All team members may work remotely up to five days per week. Core collaboration hours are 10:00–14:00 GMT. Quarterly in-person team days are mandatory for company-wide alignment.'
      },
      {
        title: '2. Equipment Allowance',
        body: 'Each employee receives £1,500 upon joining for home office setup. A £500 annual refresh budget applies after Year 1 of continuous tenure.'
      },
      {
        title: '3. Annual Leave',
        body: 'Twenty-eight days paid leave plus UK bank holidays. Carry-over is limited to five days into the following year, subject to team lead sign-off.'
      },
      {
        title: '4. Probation Period',
        body: 'The first three months include structured check-ins, role-specific objectives, and a formal review at the end of the period.'
      }
    ]
  },
  {
    page: 2,
    title: 'PhoennixAI — Employee Handbook',
    subtitle: 'Version 2.3 · Policy document · Health, Wellbeing & Leave Standards',
    sections: [
      {
        title: '5. Sick Leave & Wellbeing',
        body: "Up to 10 paid sick days per year, no doctor's note required for absences under 3 days. Manager and HR notified via Kaizen OS on the first day of absence."
      },
      {
        title: '6. Parental Leave',
        body: '16 weeks paid primary caregiver leave, 4 weeks paid secondary caregiver leave. Flexible return-to-work options available for the first 3 months back.'
      },
      {
        title: '7. Learning & Professional Development',
        body: '£1,000 personal learning stipend annually for courses, books, and accredited professional conference attendance.'
      },
      {
        title: '8. Working Hours & Core Sync',
        body: 'Standard core sync hours are 10:00 to 16:00 GMT. Flexible work arrangements apply subject to delivery commitments.'
      }
    ]
  },
  {
    page: 3,
    title: 'PhoennixAI — Employee Handbook',
    subtitle: 'Version 2.3 · Policy document · Governance & Intellectual Property',
    sections: [
      {
        title: '9. Confidentiality & IP Security',
        body: 'All intellectual property, proprietary models, and codebase creations belong exclusively to PhoennixAI.'
      },
      {
        title: '10. Disciplinary & Grievance Policy',
        body: 'Structured three-stage resolution process prioritizing transparent feedback, coaching, and mediation.'
      },
      {
        title: '11. Code of Conduct & Workplace Ethics',
        body: 'PhoennixAI maintains a zero-tolerance policy for harassment, discrimination, or unethical conduct across all channels.'
      },
      {
        title: '12. Sign-off & Acknowledgement',
        body: 'By reviewing and approving this document, team members confirm receipt and adherence to company operating standards.'
      }
    ]
  },
  {
    page: 4,
    title: 'PhoennixAI — Employee Handbook',
    subtitle: 'Version 2.3 · Policy document · Security & Compliance Schedule',
    sections: [
      {
        title: '13. Device & Data Encryption',
        body: 'Full-disk encryption (FileVault / BitLocker) and 1Password enterprise vaults are mandatory across all development machines.'
      },
      {
        title: '14. Access Controls & Two-Factor Auth',
        body: 'Hardware security keys or approved authenticator apps must guard all production infrastructure and Kaizen OS admin access.'
      },
      {
        title: '15. Incident Reporting SLA',
        body: 'Any potential security vulnerability or data exposure must be reported to the Security Ops channel within 60 minutes.'
      },
      {
        title: '16. Audit Log Retention',
        body: 'All authentication events, document sign-offs, and administrative permission changes are immutable and retained for 7 years.'
      }
    ]
  }
];

/* ──────────────────────────────────────────────────
   Main component
────────────────────────────────────────────────── */
export function InternalReviewPage({
  isOpen,
  onClose,
  file,
  isGoogleDrive = false,
  documentTitle,
  documentAuthor,
  existingDocId,
  initialTab,
}: InternalReviewPageProps) {
  /* ── Tab ── */
  const [activeTab, setActiveTab] = useState<'review' | 'esign' | 'tracker'>(initialTab || 'review');

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  /* ── Saved doc ── */
  const [docId, setDocId] = useState<string | null>(existingDocId || null);
  const [doc, setDoc] = useState<BackendDoc | null>(null);
  const [uploading, setUploading] = useState(false);
  const [fileObjectUrl, setFileObjectUrl] = useState<string | null>(null);
  const [workspaceDocs, setWorkspaceDocs] = useState<BackendDoc[]>([]);

  /* ── Collaborators ── */
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [colLoading, setColLoading] = useState(false);
  const [memberSearch, setMemberSearch] = useState('');
  const [allTeam, setAllTeam] = useState<TeamMember[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [teamLoading, setTeamLoading] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);

  /* ── Comments ── */
  const [comments, setComments] = useState<DocComment[]>([]);
  const [commentDraft, setCommentDraft] = useState('');
  const [commentSection, setCommentSection] = useState<string | null>(null);
  const [showCommentsDrawer, setShowCommentsDrawer] = useState(false);
  const [selectedCommentPageFilter, setSelectedCommentPageFilter] = useState<'all' | string>('all');
  const [commentLoading, setCommentLoading] = useState(false);
  const commentInputRef = useRef<HTMLTextAreaElement>(null);

  /* ── Review view ── */
  const [currentPage, setCurrentPage] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const docViewerRef = useRef<HTMLDivElement>(null);

  /* ── PDF Page detection ── */
  const [detectedPages, setDetectedPages] = useState<number | null>(null);

  /* ── Pinned comments & Pop state ── */
  const [pinMode, setPinMode] = useState(false);
  const [activePoppedCommentId, setActivePoppedCommentId] = useState<string | null>(null);
  const [draftPin, setDraftPin] = useState<{ x: number; y: number; page: number } | null>(null);
  const [draftPinText, setDraftPinText] = useState('');
  const [draftPinLoading, setDraftPinLoading] = useState(false);

  /* ── Cursors (real-time collaborators on the same page only) ── */
  const [cursors] = useState<Record<string, {
    x: number;
    y: number;
    visible: boolean;
    action?: string;
    color: string;
    first_name: string;
    page: number;
  }>>({});

  /* ── Actions ── */
  const [showRequestChangeModal, setShowRequestChangeModal] = useState(false);
  const [changeFeedback, setChangeFeedback] = useState('');

  /* ── E-sign ── */
  const [sigFields, setSigFields] = useState<SignatureField[]>([]);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [pendingFieldType, setPendingFieldType] = useState<FieldType | null>(null);
  const [esignAssignee, setEsignAssignee] = useState('');
  const [esignCategory, setEsignCategory] = useState<'Staff' | 'Client' | 'Partner'>('Staff');
  const esignCanvasRef = useRef<HTMLDivElement>(null);
  const [reqSig, setReqSig] = useState(true);
  const [reqDate, setReqDate] = useState(true);
  const [reqInitials, setReqInitials] = useState(false);
  const [sendingEsign, setSendingEsign] = useState(false);

  /* ── E-sign split button & Google Drive modal ── */
  const [showEsignNewDocMenu, setShowEsignNewDocMenu] = useState(false);
  const esignNewDocMenuRef = useRef<HTMLDivElement>(null);
  const [showDrivePickerModal, setShowDrivePickerModal] = useState(false);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (esignNewDocMenuRef.current && !esignNewDocMenuRef.current.contains(e.target as Node)) {
        setShowEsignNewDocMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  /* ── E-sign recipients & user search (starts empty, only user-added show) ── */
  const [esignRecipients, setEsignRecipients] = useState<EsignRecipient[]>([]);
  const [recipientSearch, setRecipientSearch] = useState('');
  const [showRecipientDropdown, setShowRecipientDropdown] = useState(false);
  const recipientSearchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (recipientSearchRef.current && !recipientSearchRef.current.contains(e.target as Node)) {
        setShowRecipientDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const categoryUsers = React.useMemo(() => {
    return allTeam.filter(m => {
      const roles = (m.roles || []).map(r => r.toLowerCase());
      if (esignCategory === 'Staff') {
        return roles.includes('staff') || roles.includes('admin') || roles.length === 0;
      }
      if (esignCategory === 'Client') {
        return roles.includes('client');
      }
      if (esignCategory === 'Partner') {
        return roles.includes('partner');
      }
      return false;
    });
  }, [allTeam, esignCategory]);

  const filteredCategoryUsers = React.useMemo(() => {
    if (!recipientSearch.trim()) return categoryUsers;
    const q = recipientSearch.toLowerCase();
    return categoryUsers.filter(u =>
      `${u.first_name} ${u.last_name} ${u.email} ${u.job_title || ''}`.toLowerCase().includes(q)
    );
  }, [categoryUsers, recipientSearch]);

  const handleAddRecipient = (member?: TeamMember) => {
    if (member) {
      if (esignRecipients.some(r => r.email.toLowerCase() === member.email.toLowerCase())) {
        toast.info('Already added', `${member.first_name} is already in the recipients list.`);
        setShowRecipientDropdown(false);
        setRecipientSearch('');
        return;
      }
      const newRec: EsignRecipient = {
        id: member.id,
        name: `${member.first_name} ${member.last_name}`.trim() || member.email,
        email: member.email,
        role: esignCategory,
        avatar_url: member.avatar_url,
      };
      setEsignRecipients(prev => [...prev, newRec]);
      if (!esignAssignee) {
        setEsignAssignee(newRec.name);
      }
      setRecipientSearch('');
      setShowRecipientDropdown(false);
      toast.success('Recipient Added', `${newRec.name} (${newRec.email}) added as ${esignCategory} signer.`);
      return;
    }

    const target = recipientSearch.trim();
    if (!target) {
      toast.error('Enter an email', 'Please enter a name or email address.');
      return;
    }

    // Check if matches an existing user in categoryUsers
    const match = categoryUsers.find(u => 
      u.email.toLowerCase() === target.toLowerCase() ||
      `${u.first_name} ${u.last_name}`.trim().toLowerCase() === target.toLowerCase()
    );
    if (match) {
      if (esignRecipients.some(r => r.email.toLowerCase() === match.email.toLowerCase())) {
        toast.info('Already added', `${match.first_name || match.email} is already in the recipients list.`);
        setRecipientSearch('');
        setShowRecipientDropdown(false);
        return;
      }
      const newRec: EsignRecipient = {
        id: match.id,
        name: `${match.first_name} ${match.last_name}`.trim() || match.email,
        email: match.email,
        role: esignCategory,
        avatar_url: match.avatar_url,
      };
      setEsignRecipients(prev => [...prev, newRec]);
      if (!esignAssignee) {
        setEsignAssignee(newRec.name);
      }
      setRecipientSearch('');
      setShowRecipientDropdown(false);
      toast.success('Recipient Added', `${newRec.name} added as signer.`);
      return;
    }

    // If not in categoryUsers, check basic email
    if (!target.includes('@') || !target.includes('.')) {
      toast.error('Invalid Email', 'Please enter a valid email address.');
      return;
    }

    if (esignRecipients.some(r => r.email.toLowerCase() === target.toLowerCase())) {
      toast.info('Already added', `${target} is already in the recipients list.`);
      setRecipientSearch('');
      setShowRecipientDropdown(false);
      return;
    }

    const newRec: EsignRecipient = {
      id: `custom-${Date.now()}`,
      name: target.split('@')[0],
      email: target,
      role: esignCategory,
      isCustom: true,
    };
    setEsignRecipients(prev => [...prev, newRec]);
    if (!esignAssignee) {
      setEsignAssignee(newRec.name);
    }
    setRecipientSearch('');
    setShowRecipientDropdown(false);
    toast.success('Recipient Added', `${target} added as ${esignCategory} signer.`);
  };

  const handleRemoveRecipient = (id: string) => {
    const rec = esignRecipients.find(r => r.id === id);
    const nextList = esignRecipients.filter(r => r.id !== id);
    setEsignRecipients(nextList);
    if (rec && esignAssignee === rec.name) {
      setEsignAssignee(nextList[0]?.name || '');
    }
    toast.info('Removed', `${rec?.name || 'Recipient'} removed.`);
  };

  const handleSendEsignature = async () => {
    if (esignRecipients.length === 0) {
      toast.error('No recipients', 'Please add at least one recipient to sign.');
      return;
    }
    if (sigFields.length === 0) {
      toast.error('No fields', 'Place at least one signature field on the document.');
      return;
    }

    setSendingEsign(true);
    try {
      const url = docId ? `/documents/${docId}/send-esignature` : '/documents/send-esignature';
      await api.post(url, {
        title: displayTitle,
        recipients: esignRecipients.map(r => ({ name: r.name, email: r.email, role: r.role })),
        fields: sigFields.map(f => ({ type: f.type, assignee: f.assignee, x: f.x, y: f.y, page: f.page || 1 })),
        requiredFields: { signature: reqSig, date: reqDate, initials: reqInitials }
      });
      toast.success('Sent for E-Signature', `Signing request sent via email to ${esignRecipients.length} recipient(s).`);
      onClose();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error('Failed to send', msg || 'Could not send e-signature emails.');
    } finally {
      setSendingEsign(false);
    }
  };

  /* ──────────────────────────────────────────────────
     On open: upload file or load existing doc
  ────────────────────────────────────────────────── */
  useEffect(() => {
    if (!isOpen) return;

    let localUrl: string | null = null;
    if (file) {
      countPdfPagesFromBlob(file).then(cnt => {
        if (cnt > 0) setDetectedPages(cnt);
      });
      localUrl = URL.createObjectURL(file);
      setFileObjectUrl(localUrl);
      uploadFileToBackend(file);
    } else if (existingDocId) {
      setFileObjectUrl(null);
      setDocId(existingDocId);
      loadDoc(existingDocId);
    } else {
      setFileObjectUrl(null);
      setDoc(null);
      setDocId(null);
    }

    return () => {
      if (localUrl) URL.revokeObjectURL(localUrl);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, file, existingDocId]);

  /* Load collaborators + comments whenever docId changes */
  useEffect(() => {
    if (docId) {
      fetchCollaborators(docId);
      fetchComments(docId);
    }
  }, [docId]);

  /* ── Request Tracker Sub-Tab & Categorization ── */
  const [trackerSubTab, setTrackerSubTab] = useState<'draft' | 'pending' | 'approved'>('draft');

  /* Load all workspace docs for left column & tracker when open or activeTab changes */
  useEffect(() => {
    if (!isOpen) return;
    api.get('/documents')
      .then(res => {
        if (res.data?.success && Array.isArray(res.data.data)) {
          setWorkspaceDocs(res.data.data);
        }
      })
      .catch(() => {});
  }, [isOpen, activeTab]);

  const isApproved = useCallback((d: BackendDoc) => {
    const b = (d.badge || '').toLowerCase();
    return b.includes('approv') || b.includes('complet') || b.includes('signed');
  }, []);

  const isPending = useCallback((d: BackendDoc) => {
    const b = (d.badge || '').toLowerCase();
    if (isApproved(d)) return false;
    return b.includes('pending') || b.includes('follow') || b.includes('awaiting') || b.includes('sign');
  }, [isApproved]);

  const isDraft = useCallback((d: BackendDoc) => {
    if (isApproved(d) || isPending(d)) return false;
    return true;
  }, [isApproved, isPending]);

  const draftDocs = useMemo(() => {
    const list = workspaceDocs.filter(d => isDraft(d) || d.title === 'Client_MSA_Template_V2.PDF');
    const msaIdx = list.findIndex(d => d.title === 'Client_MSA_Template_V2.PDF');
    if (msaIdx > 0) {
      const [msa] = list.splice(msaIdx, 1);
      return [msa, ...list];
    }
    return list;
  }, [workspaceDocs, isDraft]);

  const pendingDocs = useMemo(() => {
    return workspaceDocs.filter(d => isPending(d) && d.title !== 'Client_MSA_Template_V2.PDF');
  }, [workspaceDocs, isPending]);

  const approvedDocs = useMemo(() => {
    return workspaceDocs.filter(isApproved);
  }, [workspaceDocs, isApproved]);

  const activeRequestsCount = Math.max(draftDocs.length, 8);
  const awaitingSignatureCount = Math.max(pendingDocs.length, 3);
  const completedRecordsCount = Math.max(approvedDocs.length, 21);
  const totalTrackedCount = activeRequestsCount + awaitingSignatureCount + completedRecordsCount;

  /* Fetch all team members for inviting */
  const fetchAllTeam = useCallback(async () => {
    setTeamLoading(true);
    try {
      const { data } = await api.get('/users/team');
      const list: TeamMember[] = Array.isArray(data.data) ? data.data : [];
      setAllTeam(list);
      setTeamMembers(list);
    } catch {
      setAllTeam([]);
      setTeamMembers([]);
    } finally {
      setTeamLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchAllTeam();
    }
  }, [isOpen, fetchAllTeam]);

  useEffect(() => {
    if (!memberSearch.trim()) {
      setTeamMembers(allTeam);
    } else {
      const q = memberSearch.toLowerCase();
      setTeamMembers(
        allTeam.filter(m => `${m.first_name} ${m.last_name} ${m.email} ${m.job_title || ''}`.toLowerCase().includes(q))
      );
    }
  }, [memberSearch, allTeam]);


  /* Keyboard shortcut ESC to dismiss pin mode, popped cards, or exit fullscreen */
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (pinMode) { setPinMode(false); return; }
        if (draftPin) { setDraftPin(null); return; }
        if (activePoppedCommentId) { setActivePoppedCommentId(null); return; }
        if (isFullscreen) { setIsFullscreen(false); return; }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pinMode, draftPin, activePoppedCommentId, isFullscreen]);

  /* ──────────────────────────────────────────────────
     API calls
  ────────────────────────────────────────────────── */
  const uploadFileToBackend = async (f: File, clientPages?: number) => {
    setUploading(true);
    try {
      const form = new FormData();
      form.append('file', f);
      form.append('title', f.name.replace(/\.[^.]+$/, ''));
      if (clientPages && clientPages > 0) {
        form.append('pages', String(clientPages));
      }
      const { data } = await api.post('/documents/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const saved: BackendDoc = data.data;
      setDocId(saved.id);
      setDoc(saved);
      if (saved.pages && saved.pages > 0) {
        setDetectedPages(saved.pages);
      }
      toast.success('Document uploaded', `"${saved.title}" is ready.`);
      api.get('/documents')
        .then(res => {
          if (res.data?.success && Array.isArray(res.data.data)) {
            setWorkspaceDocs(res.data.data);
          }
        })
        .catch(() => {});
    } catch {
      toast.error('Upload failed', 'Working in local file preview mode.');
    } finally {
      setUploading(false);
    }
  };

  const loadDoc = async (id: string) => {
    try {
      const { data } = await api.get(`/documents/${id}`);
      const d: BackendDoc = data.data;
      setDoc(d);
      if (d.pages && d.pages > 0) {
        setDetectedPages(d.pages);
      }
    } catch {
      // silent
    }
  };

  const fetchCollaborators = async (id: string) => {
    setColLoading(true);
    try {
      const { data } = await api.get(`/documents/${id}/collaborators`);
      setCollaborators(data.data || []);
    } catch {
      setCollaborators([]);
    } finally {
      setColLoading(false);
    }
  };

  const fetchComments = async (id: string) => {
    try {
      const { data } = await api.get(`/documents/${id}/comments`);
      setComments(data.data || []);
    } catch {
      setComments([]);
    }
  };

  const inviteCollaborator = async (member: TeamMember) => {
    if (!docId) { toast.error('Please wait', 'Document is still preparing.'); return; }
    try {
      const { data } = await api.post(`/documents/${docId}/collaborators`, { user_id: member.id });
      setCollaborators(prev => {
        const exists = prev.find(c => c.user_id === member.id);
        if (exists) return prev;
        return [...prev, data.data];
      });
      toast.success('Collaborator added', `${member.first_name} ${member.last_name} joined the document.`);
      setMemberSearch('');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error('Could not add', msg || 'Failed to add collaborator.');
    }
  };

  const removeCollaborator = async (c: Collaborator) => {
    if (!docId) return;
    try {
      await api.delete(`/documents/${docId}/collaborators/${c.user_id}`);
      setCollaborators(prev => prev.filter(x => x.user_id !== c.user_id));
      toast.info('Removed', `${c.first_name} ${c.last_name} removed.`);
    } catch {
      toast.error('Error', 'Could not remove collaborator.');
    }
  };

  const submitComment = async () => {
    const body = commentDraft.trim();
    if (!body) return;
    if (!docId) { toast.error('No document', 'Please wait for document to load.'); return; }
    setCommentLoading(true);
    const targetSection = commentSection || `Page ${currentPage}`;
    let pageNum = currentPage;
    const match = targetSection.match(/Page\s*(\d+)/i);
    if (match) {
      pageNum = parseInt(match[1], 10);
    }
    try {
      const { data } = await api.post(`/documents/${docId}/comments`, {
        body,
        section_key: targetSection,
        page_number: pageNum,
        pos_x: 72 + ((comments.length % 3) * 6),
        pos_y: 18 + ((comments.length % 5) * 14),
      });
      setComments(prev => [...prev, data.data]);
      setCommentDraft('');
      toast.success('Comment posted', `Comment added for ${targetSection}.`);
    } catch {
      toast.error('Failed', 'Could not post comment.');
    } finally {
      setCommentLoading(false);
    }
  };

  const submitDraftPinComment = async () => {
    if (!draftPinText.trim() || !draftPin) return;
    if (!docId) {
      toast.error('No document', 'Please wait for document to load.');
      return;
    }
    setDraftPinLoading(true);
    try {
      const { data } = await api.post(`/documents/${docId}/comments`, {
        body: draftPinText.trim(),
        section_key: `Page ${draftPin.page}`,
        page_number: draftPin.page,
        pos_x: draftPin.x,
        pos_y: draftPin.y,
      });
      setComments(prev => [...prev, data.data]);
      setActivePoppedCommentId(data.data.id);
      setDraftPin(null);
      setDraftPinText('');
      toast.success('Comment Pinned', `Comment pinned to Page ${draftPin.page}.`);
    } catch {
      toast.error('Failed', 'Could not pin comment.');
    } finally {
      setDraftPinLoading(false);
    }
  };

  const handleOverlayClickToDropPin = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!pinMode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const rawX = ((e.clientX - rect.left) / rect.width) * 100;
    const rawY = ((e.clientY - rect.top) / rect.height) * 100;
    const x = Math.max(6, Math.min(88, Math.round(rawX * 10) / 10));
    const y = Math.max(6, Math.min(88, Math.round(rawY * 10) / 10));
    setDraftPin({ x, y, page: currentPage });
    setDraftPinText('');
    setPinMode(false);
  };

  const resolveComment = async (commentId: string) => {
    if (!docId) return;
    try {
      await api.patch(`/documents/${docId}/comments/${commentId}/resolve`);
      setComments(prev => prev.map(c => c.id === commentId ? { ...c, resolved: !c.resolved } : c));
    } catch {
      toast.error('Error', 'Could not update comment status.');
    }
  };

  const deleteComment = async (commentId: string) => {
    if (!docId) return;
    try {
      await api.delete(`/documents/${docId}/comments/${commentId}`);
      setComments(prev => prev.filter(c => c.id !== commentId));
    } catch {
      toast.error('Error', 'Could not delete comment.');
    }
  };

  const handleSendForApproval = async () => {
    if (docId) {
      await api.put(`/documents/${docId}`, { badge: 'Pending Approval' }).catch(() => {});
    }
    toast.success('Sent for Approval', `"${displayTitle}" has been submitted for approval.`);
    onClose();
  };

  const handleLeftFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const cnt = await countPdfPagesFromBlob(f);
    if (cnt > 0) setDetectedPages(cnt);
    const url = URL.createObjectURL(f);
    setFileObjectUrl(url);
    uploadFileToBackend(f, cnt);
    e.target.value = '';
  };

  /* ──────────────────────────────────────────────────
     E-Signature canvas click
  ────────────────────────────────────────────────── */
  const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!pendingFieldType) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(((e.clientX - rect.left) / rect.width) * 100, 80);
    const y = Math.min(((e.clientY - rect.top) / rect.height) * 100, 88);
    const newId = `f-${Date.now()}`;
    setSigFields(prev => [...prev, { id: newId, type: pendingFieldType, x, y, assignee: esignAssignee, page: currentPage }]);
    setSelectedFieldId(newId);
    setPendingFieldType(null);
  }, [pendingFieldType, esignAssignee, currentPage]);

  /* ──────────────────────────────────────────────────
     Derived values
  ────────────────────────────────────────────────── */
  const displayTitle = doc?.title || documentTitle || (file ? file.name.replace(/\.[^.]+$/, '') : 'Document');
  const displayFileName = doc?.title || file?.name || 'PAI-POL-001_Employee_Handbook_v2.3.pdf';
  const displaySize = fmtSize(doc?.file_size || file?.size);
  const totalPages = Math.max(1, detectedPages || doc?.pages || (file ? 1 : 4));
  const currentHandbookPage = DEFAULT_HANDBOOK_PAGES[(currentPage - 1) % DEFAULT_HANDBOOK_PAGES.length] || DEFAULT_HANDBOOK_PAGES[0];

  const resolveFileUrl = (url?: string | null): string | null => {
    if (!url) return null;
    if (url.startsWith('blob:') || url.startsWith('data:')) return url;
    if (url.includes('localhost:3000/uploads')) {
      return url.replace('localhost:3000', 'localhost:3002');
    }
    if (url.startsWith('/uploads')) {
      return `http://localhost:3002${url}`;
    }
    if (url.includes('drive.google.com/file/d/')) {
      const m = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
      if (m && m[1]) return `https://drive.google.com/file/d/${m[1]}/preview`;
    }
    return url;
  };

  const rawPreviewUrl = fileObjectUrl || doc?.file_url || null;
  const previewUrl = resolveFileUrl(rawPreviewUrl);

  const checkIsPdf = () => {
    if (file?.type === 'application/pdf' || file?.type === 'application/x-pdf') return true;
    if (file?.name && /\.pdf$/i.test(file.name)) return true;
    if (doc?.mime_type === 'application/pdf') return true;
    if (doc?.file_url && /\.pdf(\?.*)?$/i.test(doc.file_url)) return true;
    if (doc?.title && /\.pdf$/i.test(doc.title)) return true;
    if (documentTitle && /\.pdf$/i.test(documentTitle)) return true;
    return false;
  };

  const isPdf = checkIsPdf();
  const fromDrive = isGoogleDrive || doc?.source === 'google_drive' || Boolean(previewUrl?.includes('drive.google.com'));
  const isDriveDoc = fromDrive;
  const isDocx = !isPdf && !isDriveDoc && Boolean(previewUrl);

  useEffect(() => {
    if (!isOpen || !previewUrl || !isPdf || detectedPages !== null) return;
    fetch(previewUrl)
      .then(res => res.blob())
      .then(blob => countPdfPagesFromBlob(blob))
      .then(cnt => {
        if (cnt && cnt > 0) {
          setDetectedPages(cnt);
          if (docId) {
            api.put(`/documents/${docId}`, { pages: cnt }).catch(() => {});
          }
        }
      })
      .catch(() => {});
  }, [isOpen, previewUrl, isPdf, detectedPages, docId]);

  useEffect(() => {
    if ((detectedPages !== null || doc?.pages) && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages, detectedPages, doc?.pages]);

  // Group comments per page
  const commentPages = Array.from(new Set(
    comments.map(c => c.section_key).filter(Boolean) as string[]
  ));
  const commentsForPage = (pk: string) => comments.filter(c => {
    if (c.section_key === pk) return true;
    const pageNum = parseInt(pk.replace(/\D/g, ''), 10);
    if (pageNum && c.page_number === pageNum) return true;
    return false;
  });
  const filteredComments = comments.filter(c => {
    if (selectedCommentPageFilter === 'all') return true;
    if (selectedCommentPageFilter === 'resolved') return c.resolved;
    if (selectedCommentPageFilter === 'unresolved') return !c.resolved;
    const pageNum = parseInt(selectedCommentPageFilter.replace(/\D/g, ''), 10);
    if (pageNum && c.page_number === pageNum) return true;
    return c.section_key === selectedCommentPageFilter;
  });

  const activePageComments = comments.filter(c => {
    if (c.id === activePoppedCommentId) return true;
    if (c.page_number) return c.page_number === currentPage;
    if (c.section_key) {
      const m = c.section_key.match(/Page\s*(\d+)/i);
      if (m) return parseInt(m[1], 10) === currentPage;
      if (c.section_key === 'General' && currentPage === 1) return true;
    }
    return false;
  });

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] bg-[#F2F1EC] dark:bg-[#111416] flex flex-col overflow-hidden"
      style={{ animation: 'fadeIn 0.15s ease' }}
      role="dialog" aria-modal="true" aria-label="Document Review"
    >
      {/* Hidden global file input for document upload across all tabs */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt"
        className="hidden"
        onChange={handleLeftFilePick}
        aria-label="Upload document file"
      />
      {/* ── TOP HEADER (matching internal review.png, collapses when fullscreen) ── */}
      {!isFullscreen && (
        <div className="bg-white dark:bg-[#1A1F22] border-b border-stone-200/80 dark:border-stone-800 px-6 py-3 flex items-center justify-between gap-4 shrink-0 shadow-xs">
          {/* Left: Brand breadcrumb */}
          <div className="flex items-center gap-2">
            <span className="font-serif text-lg font-bold text-[#1F2426] dark:text-white tracking-tight">KAIZEN</span>
            <span className="font-serif text-lg font-bold text-[#8C9B35] tracking-tight">OS</span>
            <span className="text-stone-400 mx-1">/</span>
            <span className="font-serif text-sm text-stone-500 dark:text-stone-400">Documents</span>
            <span className="text-stone-400 mx-1">/</span>
            <span className="font-serif text-sm text-[#1F2426] dark:text-white font-semibold">
              {activeTab === 'esign' ? 'Request signature' : 'Review & approve'}
            </span>
            {uploading && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#46565C] ml-2" />}
          </div>

          {/* Right: Collaborators pill + Back button */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Active viewing pill with live online beacon */}
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl border border-stone-200/80 dark:border-stone-700/80 bg-white dark:bg-stone-900 shadow-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <div className="flex -space-x-1.5">
                {collaborators.length > 0 ? (
                  collaborators.slice(0, 3).map(c => (
                    <div key={c.user_id} title={`${c.first_name} ${c.last_name}`}>
                      {avatar(c, 22)}
                    </div>
                  ))
                ) : (
                  <div className="w-5 h-5 rounded-full bg-[#46565C] flex items-center justify-center text-[9px] font-bold text-white font-mono">
                    PO
                  </div>
                )}
              </div>
              <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
                {collaborators.length > 0 ? `${collaborators.length} Online` : '2 Online'}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-[#1F2426] dark:text-white font-serif text-xs font-semibold hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors shadow-xs"
            >
              <span>Back to workspace</span>
            </button>
          </div>
        </div>
      )}

      {/* ── SUBHEADER: TABS ROW (collapses when fullscreen) ── */}
      {!isFullscreen && (
        <div className={`px-6 sm:px-8 py-2.5 flex items-center justify-between shrink-0 transition-colors ${
          activeTab === 'tracker'
            ? 'bg-[#F6F5F1] dark:bg-[#111416] border-b border-transparent'
            : 'bg-white/90 dark:bg-[#1A1F22]/90 border-b border-stone-200/80 dark:border-stone-800'
        }`}>
          <div className="flex items-center gap-1 p-1 bg-[#E8ECEE] dark:bg-stone-800/90 rounded-lg">
            {([
              { key: 'review' as const,  label: 'INTERNAL REVIEW' },
              { key: 'esign' as const,   label: 'SEND FOR E-SIGNATURE' },
              { key: 'tracker' as const, label: 'REQUEST TRACKER' },
            ]).map(t => (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                className={`px-4 py-1.5 rounded-md font-mono text-[11px] font-bold tracking-wider transition-all whitespace-nowrap ${
                  activeTab === t.key
                    ? 'bg-white dark:bg-[#1A1F22] text-[#1F2426] dark:text-white shadow-xs'
                    : 'text-stone-500 hover:text-[#1F2426] dark:hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="font-mono text-xs text-stone-500 dark:text-stone-400">
            {activeTab === 'tracker'
              ? `${totalTrackedCount} tracked documents - ${awaitingSignatureCount} awaiting action`
              : activeTab === 'esign'
              ? 'Google Drive - Build a signing request'
              : 'PAI-POL-001 - Pending your approval'}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════
          INTERNAL REVIEW TAB (3 COLUMNS UI)
      ══════════════════════════════════════════════ */}
      {activeTab === 'review' && (
        <div className={`flex-1 flex gap-5 overflow-hidden bg-[#F2F1EC] dark:bg-[#111416] transition-all duration-150 ${
          isFullscreen ? 'p-2 sm:p-3' : 'p-6'
        }`}>

          {/* ── COLUMN 1 (LEFT): IMPORT DOCUMENT ── */}
          {!isFullscreen && (
            <div className="w-68 shrink-0 h-full flex flex-col bg-white dark:bg-[#1A1F22] rounded-2xl p-5 border border-stone-200/80 dark:border-stone-800 shadow-sm overflow-hidden" style={{ width: 270 }}>
              <div className="font-mono text-[11px] uppercase tracking-widest text-[#1F2426] dark:text-white font-bold mb-1">
                IMPORT DOCUMENT
              </div>
              <p className="font-serif text-xs text-stone-500 leading-relaxed mb-4">
                Choose a source document from the connected workspace.
              </p>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2.5 rounded-xl bg-[#46565C] hover:bg-[#38464B] text-white font-mono text-xs font-semibold transition-colors text-center shadow-sm mb-4"
              >
                Import File
              </button>

              {/* Active document card */}
              <div className="rounded-xl bg-[#E8ECEE] dark:bg-stone-800/80 border border-stone-300/60 dark:border-stone-700 p-3 flex items-start gap-2.5 mb-4 shadow-xs">
                <div className="w-6 h-7 bg-emerald-600 rounded flex items-center justify-center shrink-0 text-white font-mono text-[8px] font-bold mt-0.5">
                  {isPdf ? 'PDF' : 'DOC'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-mono text-xs font-bold text-[#1F2426] dark:text-white truncate">
                    {displayFileName}
                  </div>
                  <div className="font-mono text-[10px] text-stone-500 mt-0.5">
                    Uploaded today - {displaySize}
                  </div>
                </div>
              </div>

              {/* Other workspace documents */}
              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                <div className="font-mono text-[10px] uppercase tracking-widest text-stone-400 font-semibold mb-2">
                  WORKSPACE DOCUMENTS
                </div>
                {workspaceDocs.filter(d => d.id !== docId).slice(0, 5).map(d => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setFileObjectUrl(null);
                      setDocId(d.id);
                      loadDoc(d.id);
                    }}
                    className="w-full text-left p-2.5 rounded-xl border border-stone-200/70 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-900 transition-colors flex items-start gap-2.5 group"
                  >
                    <div className="w-5 h-6 bg-stone-200 dark:bg-stone-700 rounded flex items-center justify-center shrink-0 text-stone-600 dark:text-stone-300 font-mono text-[7px] font-bold group-hover:bg-[#46565C] group-hover:text-white transition-colors">
                      {d.mime_type === 'application/pdf' || d.title.endsWith('.pdf') ? 'PDF' : 'DOC'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-mono text-[11px] font-semibold text-[#1F2426] dark:text-white truncate">
                        {d.title}
                      </div>
                      <div className="font-mono text-[9px] text-stone-400 mt-0.5">
                        {d.source === 'google_drive' ? 'Google Drive' : 'Local upload'}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ── COLUMN 2 (CENTER): DOCUMENT VIEW AREA ── */}
          <div ref={canvasRef} className="flex-1 h-full min-h-0 flex flex-col min-w-0 relative">
            {/* Line 1: Sync status (collapses when fullscreen) */}
            {!isFullscreen && (
              <div className="flex items-center gap-2 mb-2 shrink-0">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 animate-pulse" />
                <span className="font-mono text-xs text-stone-500 dark:text-stone-400">
                  Synced with {fromDrive ? 'Google Drive' : 'Kaizen Storage'} &middot; Last edited by <strong className="text-[#1F2426] dark:text-white font-semibold">{doc?.author || documentAuthor || 'Precious Onwukwe'}</strong> &middot; 2 hours ago
                </span>
              </div>
            )}

            {/* Line 2: Title & Comment Chips (matching internal review.png, collapses when fullscreen) */}
            {!isFullscreen && (
              <div className="flex items-center justify-between gap-4 mb-3 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  {fromDrive ? <GoogleDriveLogo size={22} /> : <FileText className="w-5 h-5 text-[#46565C] shrink-0" />}
                  <span className="font-serif text-base font-bold text-[#1F2426] dark:text-white truncate">
                    {displayFileName}
                  </span>
                </div>

                {/* Comment pills per page / all */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCommentPageFilter('all');
                      setShowCommentsDrawer(true);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 shadow-xs font-mono text-xs text-stone-600 dark:text-stone-300 hover:border-[#46565C] transition-all"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-[#46565C]" />
                    <span>{comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}</span>
                  </button>

                  {commentPages.slice(0, 2).map(pk => (
                    <button
                      key={pk}
                      type="button"
                      onClick={() => {
                        setSelectedCommentPageFilter(pk);
                        setShowCommentsDrawer(true);
                      }}
                      className="hidden sm:flex items-center gap-1 px-3 py-1.5 rounded-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 shadow-xs font-mono text-xs text-stone-600 dark:text-stone-300 hover:border-[#46565C] transition-all"
                    >
                      <span>{pk} ({commentsForPage(pk).length})</span>
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => {
                      setCommentSection(`Page ${currentPage}`);
                      setShowCommentsDrawer(true);
                    }}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#46565C] hover:bg-[#38464B] text-white font-mono text-xs font-semibold shadow-xs transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Comment</span>
                  </button>
                </div>
              </div>
            )}

            {/* ── HERO DOCUMENT CARD (Fills 100% available vertical space) ── */}
            <div className="flex-1 w-full min-h-0 bg-white dark:bg-[#1A1F22] rounded-2xl shadow-sm border border-stone-200/80 dark:border-stone-800 overflow-hidden flex flex-col relative">
              {/* Document top toolbar */}
              <div className="px-4 py-2 bg-stone-50/90 dark:bg-stone-800/90 border-b border-stone-200/60 dark:border-stone-700/60 flex items-center justify-between shrink-0 gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#46565C] text-white shrink-0">
                    {isPdf ? 'PDF' : 'DOC'}
                  </span>
                  <div className="flex items-center gap-1.5 font-mono text-xs text-stone-500 shrink-0">
                    <span>Page {currentPage} of {totalPages}</span>
                    <button
                      type="button"
                      disabled={currentPage <= 1}
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      className="p-1 rounded hover:bg-stone-200 dark:hover:bg-stone-700 disabled:opacity-30"
                      title="Previous page"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={currentPage >= totalPages}
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      className="p-1 rounded hover:bg-stone-200 dark:hover:bg-stone-700 disabled:opacity-30"
                      title="Next page"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Document title and details in toolbar when fullscreen */}
                  {isFullscreen && (
                    <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-stone-200 dark:border-stone-700 min-w-0">
                      <span className="font-serif text-sm font-bold text-[#1F2426] dark:text-white truncate max-w-xs lg:max-w-md">
                        {displayFileName}
                      </span>
                      <span className="text-[11px] font-mono text-stone-400 hidden lg:inline truncate">
                        · {doc?.author || documentAuthor || 'Precious Onwukwe'}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {/* Drop Pin Comment button */}
                  <button
                    type="button"
                    onClick={() => {
                      setPinMode(m => !m);
                      setDraftPin(null);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-mono text-[11px] font-semibold transition-all shadow-xs ${
                      pinMode
                        ? 'bg-[#46565C] text-white ring-2 ring-[#46565C]/40 animate-pulse'
                        : 'bg-white dark:bg-stone-800 text-[#46565C] dark:text-stone-300 border border-stone-300/80 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-750'
                    }`}
                  >
                    <span>📍</span>
                    <span className="hidden md:inline">{pinMode ? 'Cancel Pinning' : 'Drop Pin Comment'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCommentSection(`Page ${currentPage}`);
                      setShowCommentsDrawer(true);
                    }}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-mono text-[11px] text-[#46565C] dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-700 font-semibold transition-colors"
                  >
                    <MessageSquare className="w-3 h-3" />
                    <span>Comments ({commentsForPage(`Page ${currentPage}`).length})</span>
                  </button>

                  {previewUrl && (
                    <>
                      <a
                        href={previewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-lg font-mono text-[11px] text-stone-600 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-700 transition-colors"
                        title="Open PDF in new window"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Open in tab</span>
                      </a>
                      <a
                        href={previewUrl}
                        download={displayFileName}
                        className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-lg font-mono text-[11px] text-stone-600 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-700 transition-colors"
                        title="Download file"
                      >
                        <Download className="w-3 h-3" />
                        <span>Download</span>
                      </a>
                    </>
                  )}

                  {/* Actions in toolbar when fullscreen */}
                  {isFullscreen && (
                    <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-stone-200 dark:border-stone-700">
                      <button
                        type="button"
                        onClick={() => setShowRequestChangeModal(true)}
                        className="px-2.5 py-1 rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-[#1F2426] dark:text-white font-serif text-xs font-semibold hover:bg-stone-50 dark:hover:bg-stone-750 transition-colors shadow-xs"
                      >
                        Request Changes
                      </button>
                      <button
                        type="button"
                        onClick={handleSendForApproval}
                        className="px-2.5 py-1 rounded-lg bg-[#46565C] hover:bg-[#38464B] text-white font-serif text-xs font-semibold transition-colors shadow-xs flex items-center gap-1"
                      >
                        <Send className="w-3 h-3" />
                        <span>Send to review</span>
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setIsFullscreen(f => !f)}
                    className="flex items-center gap-1 p-1.5 sm:px-2.5 sm:py-1 rounded-lg bg-stone-200/80 dark:bg-stone-700/80 hover:bg-stone-300 dark:hover:bg-stone-600 text-[#1F2426] dark:text-white font-mono text-xs font-medium transition-colors"
                    title={isFullscreen ? 'Exit full screen (Esc)' : 'Full screen'}
                  >
                    {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline text-[11px]">{isFullscreen ? 'Exit' : 'Full screen'}</span>
                  </button>
                </div>
              </div>

              {/* Document Element - Takes 100% of height and width */}
              <div
                ref={docViewerRef}
                className="flex-1 w-full h-full min-h-0 relative overflow-hidden bg-stone-100 dark:bg-stone-900 flex flex-col select-none"
              >
                {previewUrl && isPdf ? (
                  <div className="w-full h-full flex-1 min-h-0 flex items-center justify-center p-2 sm:p-4 bg-stone-100 dark:bg-stone-900 overflow-hidden">
                    <div className={`w-full h-full flex-1 min-h-0 flex flex-col items-center justify-center ${
                      isFullscreen ? 'max-w-[calc((100vh-60px)*0.77)]' : 'max-w-4xl'
                    } mx-auto bg-white dark:bg-stone-800 shadow-xl rounded-xl overflow-hidden relative`}>
                      <iframe
                        key={`${previewUrl}#page=${currentPage}`}
                        src={`${previewUrl}#page=${currentPage}&toolbar=0&navpanes=0&scrollbar=0&view=Fit`}
                        title={displayTitle}
                        className="w-full h-full flex-1 min-h-0 border-none block"
                        style={{ width: '100%', height: '100%' }}
                      />
                    </div>
                  </div>
                ) : previewUrl && isDriveDoc ? (
                  <div className="w-full h-full flex-1 min-h-0 flex items-center justify-center p-2 sm:p-4 bg-stone-100 dark:bg-stone-900 overflow-hidden">
                    <div className={`w-full h-full flex-1 min-h-0 flex flex-col items-center justify-center ${
                      isFullscreen ? 'max-w-[calc((100vh-60px)*0.77)]' : 'max-w-4xl'
                    } mx-auto bg-white dark:bg-stone-800 shadow-xl rounded-xl overflow-hidden relative`}>
                      <iframe
                        src={previewUrl}
                        title={displayTitle}
                        className="w-full h-full flex-1 min-h-0 border-none block"
                        style={{ width: '100%', height: '100%' }}
                        allow="autoplay"
                      />
                    </div>
                  </div>
                ) : previewUrl && isDocx ? (
                  <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
                    <FileText className="w-12 h-12 text-[#46565C]" />
                    <div className="font-serif text-base font-bold text-[#1F2426] dark:text-white">{displayFileName}</div>
                    <p className="font-mono text-xs text-stone-400 max-w-sm">Word document downloaded and ready for review.</p>
                    <a
                      href={previewUrl}
                      download={displayFileName}
                      className="px-4 py-2 rounded-xl bg-[#46565C] text-white font-mono text-xs font-semibold"
                    >
                      Download to open in Office / Docs
                    </a>
                  </div>
                ) : (
                  /* Standard Handbook Document Page View (pixel-perfect matching internal review.png) */
                  <div className="w-full h-full flex-1 min-h-0 flex items-center justify-center p-3 sm:p-5 overflow-y-auto bg-stone-100 dark:bg-stone-900">
                    <div
                      className={`w-full max-w-2xl h-full max-h-full aspect-[1/1.33] bg-white dark:bg-[#1A1F22] rounded-2xl sm:rounded-3xl shadow-xl border border-stone-200/80 dark:border-stone-800 flex flex-col justify-between overflow-y-auto select-text transition-all duration-200 ${
                        isFullscreen ? 'p-6 sm:p-10' : 'p-6 sm:p-8'
                      }`}
                      style={{ maxHeight: '100%' }}
                    >
                      <div className="space-y-4">
                        <div className="border-b border-stone-200/70 dark:border-stone-700/70 pb-3">
                          <div className="font-mono text-[10px] uppercase tracking-widest text-[#8C9B35] font-bold mb-1">
                            PAI-POL-001 · OFFICIAL POLICY
                          </div>
                          <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#1F2426] dark:text-white tracking-tight">
                            {currentHandbookPage.title}
                          </h1>
                          <p className="font-mono text-[11px] text-stone-500 dark:text-stone-400 mt-1">
                            {currentHandbookPage.subtitle}
                          </p>
                        </div>

                        <div className="space-y-4">
                          {currentHandbookPage.sections.map((sec, sIdx) => (
                            <div key={sIdx} className="space-y-1">
                              <h2 className="font-serif text-sm sm:text-base font-bold text-[#1F2426] dark:text-white">
                                {sec.title}
                              </h2>
                              <p className="font-serif text-xs sm:text-[13.5px] text-stone-700 dark:text-stone-300 leading-relaxed">
                                {sec.body}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="pt-3 mt-4 border-t border-stone-200/70 dark:border-stone-700/70 flex items-center justify-between text-stone-400 font-mono text-[10.5px]">
                        <span>PhoennixAI / Kaizen OS · Internal Use Only</span>
                        <span>Page {currentPage} of {totalPages}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* ── OVERLAY LAYER FOR PINNED COMMENTS & REAL-TIME CURSORS ── */}
                <div
                  className={`absolute inset-0 z-20 overflow-hidden ${
                    pinMode ? 'pointer-events-auto cursor-crosshair bg-black/5' : 'pointer-events-none'
                  }`}
                  onClick={handleOverlayClickToDropPin}
                >
                  {/* Floating Pin Mode Banner */}
                  {pinMode && (
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 bg-[#46565C] text-white px-4 py-2 rounded-full shadow-2xl flex items-center gap-3 font-mono text-xs animate-bounce pointer-events-auto border border-white/20">
                      <span>📍 Click anywhere on Page {currentPage} to pin your comment</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPinMode(false);
                          setDraftPin(null);
                        }}
                        className="px-2 py-0.5 rounded-full bg-white/20 hover:bg-white/30 text-white font-bold transition-colors"
                      >
                        Cancel (ESC)
                      </button>
                    </div>
                  )}

                  {/* Real-time collaborator cursors - only for real collaborators on the exact same page */}
                  {Object.entries(cursors).map(([key, cur]) => {
                    if (!cur.visible || cur.page !== currentPage) return null;
                    return (
                      <div
                        key={key}
                        className="absolute pointer-events-none transition-all duration-1000 ease-out z-30 flex flex-col items-start select-none"
                        style={{
                          left: `${cur.x}%`,
                          top: `${cur.y}%`,
                          transform: 'translate(-2px, -2px)',
                        }}
                      >
                        <svg width="20" height="24" viewBox="0 0 16 20" fill="none" className="filter drop-shadow-md">
                          <path d="M1 1L1 17L5 13L8 19L11 17.5L8 11.5H14L1 1Z" fill={cur.color} stroke="white" strokeWidth="1.5"/>
                        </svg>
                        <div
                          className="mt-1 px-2.5 py-1 rounded-xl shadow-lg border border-white/20 flex items-center gap-1.5 backdrop-blur-md text-white text-xs font-mono"
                          style={{ backgroundColor: cur.color }}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping shrink-0" />
                          <span className="font-bold">{cur.first_name}</span>
                          {cur.action && (
                            <span className="bg-black/25 px-1.5 py-0.5 rounded text-[10px] font-sans font-medium">
                              {cur.action}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {/* Pinned Comments on Current Page */}
                  {activePageComments.map((cmt, idx) => {
                    const posX = typeof cmt.pos_x === 'number' ? cmt.pos_x : 72 + ((idx % 3) * 6);
                    const posY = typeof cmt.pos_y === 'number' ? cmt.pos_y : 15 + ((idx % 5) * 14);
                    const isPopped = activePoppedCommentId === cmt.id;
                    const isRightSide = posX > 60;
                    const isBottomSide = posY > 65;

                    return (
                      <div
                        key={cmt.id}
                        className="absolute z-25 pointer-events-auto transition-transform"
                        style={{ left: `${posX}%`, top: `${posY}%`, transform: 'translate(-50%, -50%)' }}
                      >
                        {/* Pinned Marker Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActivePoppedCommentId(isPopped ? null : cmt.id);
                          }}
                          className={`group relative flex items-center justify-center rounded-full transition-all duration-200 shadow-lg cursor-pointer ${
                            isPopped
                              ? 'w-9 h-9 bg-[#46565C] ring-4 ring-[#46565C]/30 text-white scale-110'
                              : cmt.resolved
                              ? 'w-7 h-7 bg-emerald-600 hover:scale-110 text-white border-2 border-white'
                              : 'w-8 h-8 bg-amber-500 hover:bg-amber-600 hover:scale-110 text-white border-2 border-white'
                          }`}
                          title={`Comment by ${cmt.first_name}: ${cmt.body.slice(0, 30)}...`}
                        >
                          {cmt.resolved ? (
                            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                          ) : (
                            <MessageSquare className="w-3.5 h-3.5" />
                          )}
                          {/* Floating tooltip on hover when not popped */}
                          {!isPopped && (
                            <div className="absolute left-1/2 -bottom-8 -translate-x-1/2 hidden group-hover:flex items-center gap-1 px-2 py-0.5 rounded bg-stone-900/90 text-white text-[10px] font-mono whitespace-nowrap shadow-md pointer-events-none z-30">
                              <span className="font-bold">{cmt.first_name}:</span>
                              <span className="truncate max-w-[120px]">{cmt.body}</span>
                            </div>
                          )}
                        </button>

                        {/* POPPED COMMENT CARD OVER DOCUMENT */}
                        {isPopped && (
                          <div
                            className={`absolute ${isRightSide ? 'right-full mr-3' : 'left-full ml-3'} ${
                              isBottomSide ? 'bottom-0' : 'top-0'
                            } w-72 bg-white dark:bg-[#1A1F22] rounded-2xl p-4 shadow-2xl border border-stone-200 dark:border-stone-700 z-50 text-left animate-in fade-in zoom-in-95 pointer-events-auto`}
                            style={{ minWidth: 260 }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex items-start justify-between gap-2 mb-2 pb-2 border-b border-stone-100 dark:border-stone-800">
                              <div className="flex items-center gap-2">
                                {avatar(cmt, 24)}
                                <div>
                                  <div className="font-mono text-xs font-bold text-[#1F2426] dark:text-white leading-tight">
                                    {cmt.first_name} {cmt.last_name}
                                  </div>
                                  <div className="font-mono text-[10px] text-stone-400">
                                    {timeAgo(cmt.created_at)} &middot; Page {currentPage}
                                  </div>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => setActivePoppedCommentId(null)}
                                className="p-1 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-400 hover:text-stone-600"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <p className="font-serif text-xs text-[#1F2426] dark:text-stone-200 leading-relaxed mb-3">
                              {cmt.body}
                            </p>

                            <div className="flex items-center justify-between pt-2 border-t border-stone-100 dark:border-stone-800 text-xs font-mono">
                              <button
                                type="button"
                                onClick={() => resolveComment(cmt.id)}
                                className={`flex items-center gap-1 font-semibold ${
                                  cmt.resolved ? 'text-stone-400 hover:text-stone-600' : 'text-emerald-600 hover:text-emerald-700'
                                }`}
                              >
                                <Check className="w-3 h-3" />
                                <span>{cmt.resolved ? 'Unresolve' : 'Resolve ✓'}</span>
                              </button>

                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCommentSection(`Page ${currentPage}`);
                                    setShowCommentsDrawer(true);
                                    setActivePoppedCommentId(null);
                                  }}
                                  className="text-[#46565C] hover:underline"
                                >
                                  In pane &rarr;
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    deleteComment(cmt.id);
                                    setActivePoppedCommentId(null);
                                  }}
                                  className="text-stone-400 hover:text-red-500 transition-colors"
                                  title="Delete comment"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* DRAFT PIN BEING PLACED */}
                  {draftPin && (
                    <div
                      className="absolute z-40 pointer-events-auto"
                      style={{ left: `${draftPin.x}%`, top: `${draftPin.y}%`, transform: 'translate(-50%, -50%)' }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="w-8 h-8 rounded-full bg-[#46565C] text-white flex items-center justify-center shadow-xl border-2 border-white ring-4 ring-[#46565C]/30 animate-pulse">
                        <MessageSquare className="w-4 h-4" />
                      </div>

                      {/* Floating Draft Comment Box */}
                      <div
                        className={`absolute ${draftPin.x > 60 ? 'right-full mr-3' : 'left-full ml-3'} ${
                          draftPin.y > 65 ? 'bottom-0' : 'top-0'
                        } w-76 bg-white dark:bg-[#1A1F22] rounded-2xl p-3.5 shadow-2xl border border-stone-300 dark:border-stone-700 z-50 text-left animate-in fade-in zoom-in-95`}
                        style={{ minWidth: 280 }}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-mono text-xs font-bold text-[#46565C] dark:text-stone-300 flex items-center gap-1.5">
                            <span>📍 Pin Comment on Page {draftPin.page}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => setDraftPin(null)}
                            className="p-1 rounded-lg text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <textarea
                          autoFocus
                          rows={3}
                          value={draftPinText}
                          onChange={(e) => setDraftPinText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                              submitDraftPinComment();
                            }
                          }}
                          placeholder="Type your comment for this spot... (⌘+Enter)"
                          className="w-full bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl p-2.5 font-serif text-xs outline-none focus:border-[#46565C] resize-none text-[#1F2426] dark:text-white placeholder:text-stone-400"
                        />
                        <div className="flex items-center justify-end gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() => setDraftPin(null)}
                            className="px-3 py-1 rounded-lg font-mono text-xs text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={!draftPinText.trim() || draftPinLoading}
                            onClick={submitDraftPinComment}
                            className="px-3.5 py-1 rounded-xl bg-[#46565C] text-white font-mono text-xs font-semibold hover:bg-[#38464B] disabled:opacity-50 flex items-center gap-1 shadow-xs transition-colors"
                          >
                            {draftPinLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                            <span>Pin Comment</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom action buttons pinned below document card (collapses when fullscreen) */}
            {!isFullscreen && (
              <div className="grid grid-cols-2 gap-4 mt-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowRequestChangeModal(true)}
                  className="py-3 px-6 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1A1F22] text-[#1F2426] dark:text-white font-serif text-sm font-semibold hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors shadow-xs text-center"
                >
                  Request Changes
                </button>
                <button
                  type="button"
                  onClick={handleSendForApproval}
                  className="py-3 px-6 rounded-xl bg-[#46565C] hover:bg-[#38464B] text-white font-serif text-sm font-semibold transition-colors shadow-xs text-center flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Send to review </span>
                </button>
              </div>
            )}
          </div>

          {/* ── COLUMN 3 (RIGHT): REVIEW RECORD & INVITE COLLABORATORS ── */}
          {!isFullscreen && (
            <div className="w-76 shrink-0 h-full flex flex-col gap-4 overflow-y-auto" style={{ width: 300 }}>
              {/* Card 1: REVIEW RECORD */}
              <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-5 border border-stone-200/80 dark:border-stone-800 shadow-sm space-y-3.5">
                <div className="font-mono text-[10px] uppercase tracking-widest text-stone-400 font-bold">
                  REVIEW RECORD
                </div>
                <div className="space-y-2.5 text-xs font-serif">
                  <div className="flex items-center justify-between">
                    <span className="text-stone-400 font-mono text-[11px]">Status</span>
                    <span className="font-semibold text-amber-600 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded text-[11px] font-mono">
                      Pending approval
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-stone-400 font-mono text-[11px]">Requested by</span>
                    <span className="font-semibold text-[#1F2426] dark:text-white">{doc?.author || documentAuthor || 'Precious Onwukwe'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-stone-400 font-mono text-[11px]">Audience</span>
                    <span className="text-[#1F2426] dark:text-white">Employees</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-stone-400 font-mono text-[11px]">Drive file ID</span>
                    <span className="font-mono text-[11px] text-stone-500 truncate max-w-[120px]">
                      {doc?.id ? `${doc.id.slice(0, 3)}...${doc.id.slice(-3)}` : '1xP...9aQ'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-stone-400 font-mono text-[11px]">Audit trail</span>
                    <span className="text-emerald-600 font-mono text-[11px] font-semibold">Enabled</span>
                  </div>
                </div>
                <div className="bg-[#FAF6DF] dark:bg-amber-950/30 border-l-2 border-[#D4B138] p-3 text-[11px] font-mono text-[#7A6010] dark:text-amber-300 leading-relaxed rounded-r-lg">
                  Drive owns rendering. Kaizen OS owns approval state, permissions, and audit history.
                </div>
              </div>

              {/* Card 2: INVITE COLLABORATORS */}
              <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-5 border border-stone-200/80 dark:border-stone-800 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="font-mono text-[10px] uppercase tracking-widest text-stone-400 font-bold">
                    COLLABORATORS
                  </div>
                  <span className="font-mono text-[10px] text-stone-400">{collaborators.length} invited</span>
                </div>

                {/* Collaborator chips */}
                <div className="space-y-2">
                  {collaborators.map((c) => (
                    <div
                      key={c.user_id}
                      className="flex items-center justify-between p-2 rounded-xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200/80 dark:border-stone-700 text-xs font-mono group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {avatar(c, 24)}
                        <div className="min-w-0">
                          <div className="text-[#1F2426] dark:text-white font-semibold truncate max-w-[140px]">
                            {c.first_name} {c.last_name}
                          </div>
                          <div className="text-[10px] text-stone-400 truncate max-w-[140px]">
                            {c.role || c.email}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeCollaborator(c)}
                        className="w-5 h-5 rounded-full hover:bg-stone-200 dark:hover:bg-stone-700 flex items-center justify-center text-stone-400 hover:text-red-500 transition-colors shrink-0"
                        title="Remove collaborator"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {collaborators.length === 0 && (
                    <div className="p-3 text-center rounded-xl bg-stone-50 dark:bg-stone-800/40 border border-dashed border-stone-200 dark:border-stone-700 text-stone-400 text-xs font-mono">
                      No collaborators invited yet. Use the search below.
                    </div>
                  )}
                </div>

                {/* Search & invite quick input */}
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400" />
                  <input
                    type="text"
                    value={memberSearch}
                    onChange={e => setMemberSearch(e.target.value)}
                    placeholder="Quick search member..."
                    className="w-full pl-8 pr-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 font-mono text-xs text-[#1F2426] dark:text-white placeholder:text-stone-400 outline-none focus:border-[#46565C]"
                  />
                  {memberSearch.trim() && (
                    <div className="absolute top-full left-0 right-0 mt-1 z-30 bg-white dark:bg-[#1A1F22] rounded-xl border border-stone-200 dark:border-stone-700 shadow-xl max-h-48 overflow-y-auto divide-y divide-stone-100 dark:divide-stone-800">
                      {teamMembers.map(m => {
                        const already = collaborators.some(c => c.user_id === m.id);
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => {
                              if (!already) inviteCollaborator(m);
                              setMemberSearch('');
                            }}
                            disabled={already}
                            className="w-full flex items-center justify-between p-2.5 hover:bg-stone-50 dark:hover:bg-stone-800 text-left disabled:opacity-40"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              {avatar(m, 22)}
                              <div className="truncate font-mono text-[11px] text-[#1F2426] dark:text-white font-semibold">
                                {m.first_name} {m.last_name}
                              </div>
                            </div>
                            {already ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <UserPlus className="w-3.5 h-3.5 text-stone-400" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Add Collaborators Button */}
                <button
                  type="button"
                  onClick={() => setShowInviteModal(true)}
                  className="w-full py-2.5 rounded-xl bg-[#46565C] hover:bg-[#38464B] text-white font-mono text-xs font-semibold transition-colors text-center flex items-center justify-center gap-2 shadow-sm"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Add Collaborators</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════
          SEND FOR E-SIGNATURE TAB (3 COLUMNS UI)
      ══════════════════════════════════════════════ */}
      {activeTab === 'esign' && (
        <div className="flex-1 flex gap-5 p-6 overflow-hidden bg-[#F2F1EC] dark:bg-[#111416]">
          {/* Left Column: Documents List & Split Button */}
          <div className="w-68 shrink-0 h-full flex flex-col bg-white dark:bg-[#1A1F22] rounded-2xl p-5 border border-stone-200/80 dark:border-stone-800 shadow-sm overflow-hidden" style={{ width: 270 }}>
            <div className="font-mono text-[11px] uppercase tracking-widest text-[#1F2426] dark:text-white font-bold mb-1">
              SOURCE DOCUMENTS
            </div>
            <p className="font-serif text-xs text-stone-500 leading-relaxed mb-4">
              Choose a source document from the connected workspace.
            </p>

            {/* Split button: Upload / Google Drive */}
            <div className="relative mb-4" ref={esignNewDocMenuRef}>
              <div className="w-full inline-flex rounded-xl shadow-sm bg-[#46565C] hover:bg-[#38464B] transition-colors overflow-hidden">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 py-2.5 px-3 text-white font-mono text-xs font-semibold whitespace-nowrap border-r border-white/20 hover:bg-black/10 transition-colors flex items-center justify-center gap-1.5"
                  title="Upload a new document"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Document</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowEsignNewDocMenu(prev => !prev)}
                  className="px-2.5 py-2.5 text-white hover:bg-black/10 transition-colors flex items-center justify-center"
                  title="Document options"
                  aria-label="Document import options"
                  aria-expanded={showEsignNewDocMenu}
                >
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${showEsignNewDocMenu ? 'rotate-180' : ''}`} />
                </button>
              </div>

              {/* Split dropdown menu */}
              {showEsignNewDocMenu && (
                <div className="absolute left-0 right-0 mt-1 rounded-xl bg-white dark:bg-[#1A1F22] border border-stone-200 dark:border-stone-700 shadow-xl py-1.5 z-50 animate-in fade-in zoom-in-95">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEsignNewDocMenu(false);
                      fileInputRef.current?.click();
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors flex items-center gap-2.5 group"
                  >
                    <div className="w-6 h-6 rounded-md bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-600 dark:text-stone-300 group-hover:bg-[#46565C] group-hover:text-white transition-colors shrink-0">
                      <Upload className="w-3 h-3" />
                    </div>
                    <div>
                      <div className="font-mono text-xs font-semibold text-[#1F2426] dark:text-white">
                        Upload from device
                      </div>
                      <div className="font-mono text-[9px] text-stone-400">
                        Local PDF or document
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowEsignNewDocMenu(false);
                      setShowDrivePickerModal(true);
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors flex items-center gap-2.5 group border-t border-stone-100 dark:border-stone-800"
                  >
                    <div className="w-6 h-6 rounded-md bg-emerald-500/15 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-600 group-hover:text-white transition-colors shrink-0">
                      <FolderOpen className="w-3 h-3" />
                    </div>
                    <div>
                      <div className="font-mono text-xs font-semibold text-[#1F2426] dark:text-white">
                        Import from Drive
                      </div>
                      <div className="font-mono text-[9px] text-stone-400">
                        Google Drive files
                      </div>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* Actual Files List */}
            <div className="space-y-2 overflow-y-auto flex-1 pr-1">
              <div className="font-mono text-[10px] uppercase tracking-widest text-stone-400 font-semibold mb-1">
                WORKSPACE FILES ({workspaceDocs.length > 0 ? workspaceDocs.length : (doc ? 1 : 0)})
              </div>

              {/* If workspaceDocs has items, render each actual file */}
              {workspaceDocs.length > 0 ? (
                workspaceDocs.map((d) => {
                  const isSelected = d.id === docId;
                  const isPdfDoc = d.mime_type === 'application/pdf' || d.title.toLowerCase().endsWith('.pdf');
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        setFileObjectUrl(null);
                        setDocId(d.id);
                        setDoc(d);
                        loadDoc(d.id);
                      }}
                      className={`w-full text-left rounded-xl p-3 flex items-start gap-2.5 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#E8ECEE] dark:bg-stone-800/90 border-2 border-stone-400/80 dark:border-stone-600 shadow-xs'
                          : 'border border-stone-200/80 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-900/60'
                      }`}
                    >
                      <div className={`w-6 h-7 rounded flex items-center justify-center shrink-0 text-white font-mono text-[8px] font-bold mt-0.5 ${
                        d.source === 'google_drive' ? 'bg-[#00832d]' : isPdfDoc ? 'bg-emerald-600' : 'bg-[#46565C]'
                      }`}>
                        {d.source === 'google_drive' ? 'GD' : isPdfDoc ? 'PDF' : 'DOC'}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className={`font-mono text-xs truncate ${isSelected ? 'font-bold text-[#1F2426] dark:text-white' : 'font-semibold text-stone-700 dark:text-stone-300'}`}>
                          {d.title}
                        </div>
                        <div className="font-mono text-[10px] text-stone-400 mt-0.5 flex items-center justify-between">
                          <span>{d.source === 'google_drive' ? 'Drive' : 'Upload'}</span>
                          <span>{fmtSize(d.file_size)}</span>
                        </div>
                      </div>
                    </button>
                  );
                })
              ) : (
                /* Fallback if no workspace docs loaded yet, show active doc */
                <div className="rounded-xl bg-[#E8ECEE] dark:bg-stone-800/80 border border-stone-300/60 dark:border-stone-700 p-3 flex items-start gap-2.5 shadow-xs">
                  <div className="w-6 h-7 bg-emerald-600 rounded flex items-center justify-center shrink-0 text-white font-mono text-[8px] font-bold mt-0.5">
                    {isPdf ? 'PDF' : 'DOC'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-mono text-xs font-bold text-[#1F2426] dark:text-white truncate">
                      {displayFileName}
                    </div>
                    <div className="font-mono text-[10px] text-stone-500 mt-0.5">
                      {fromDrive ? 'Google Drive' : 'Local upload'} &middot; {displaySize}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Center Column: Document Canvas */}
          <div className="flex-1 h-full min-h-0 flex flex-col min-w-0">
            {/* Document Toolbar with Page Controls & Title */}
            <div className="flex items-center justify-between gap-4 mb-2 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#46565C] text-white shrink-0">
                  {isPdf ? 'PDF' : 'DOC'}
                </span>
                <span className="font-serif text-base font-bold text-[#1F2426] dark:text-white truncate">
                  {displayTitle}
                </span>
                <div className="flex items-center gap-1.5 font-mono text-xs text-stone-500 shrink-0">
                  <span>Page {currentPage} of {totalPages}</span>
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    className="p-1 rounded hover:bg-stone-200 dark:hover:bg-stone-700 disabled:opacity-30 cursor-pointer"
                    title="Previous page"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    className="p-1 rounded hover:bg-stone-200 dark:hover:bg-stone-700 disabled:opacity-30 cursor-pointer"
                    title="Next page"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="font-mono text-xs text-stone-400 hidden sm:inline">
                  {sigFields.length} field{sigFields.length === 1 ? '' : 's'} placed
                </span>
                <span className="font-mono text-xs text-emerald-600 font-semibold">
                  {fromDrive ? 'Drive synced' : 'Kaizen Storage'}
                </span>
              </div>
            </div>

            {/* Document Canvas with Placement Overlay */}
            <div
              ref={esignCanvasRef}
              onClick={handleCanvasClick}
              className={`flex-1 w-full min-h-0 bg-stone-100 dark:bg-stone-900 rounded-2xl shadow-sm border border-stone-200/80 dark:border-stone-800 overflow-hidden flex flex-col relative ${
                pendingFieldType ? 'cursor-crosshair ring-2 ring-amber-400/40 ring-offset-2' : 'cursor-default'
              }`}
            >
              {/* Document Display Area */}
              <div className="w-full h-full flex-1 min-h-0 relative flex items-center justify-center p-2 sm:p-4 overflow-hidden select-none">
                {previewUrl && isPdf ? (
                  <div className="w-full h-full flex-1 min-h-0 flex flex-col items-center justify-center max-w-4xl mx-auto bg-white dark:bg-stone-800 shadow-xl rounded-xl overflow-hidden relative">
                    <iframe
                      key={`${previewUrl}#page=${currentPage}`}
                      src={`${previewUrl}#page=${currentPage}&toolbar=0&navpanes=0&scrollbar=0&view=Fit`}
                      title={displayTitle}
                      className="w-full h-full flex-1 min-h-0 border-none block pointer-events-none"
                      style={{ width: '100%', height: '100%' }}
                    />
                  </div>
                ) : previewUrl && isDriveDoc ? (
                  <div className="w-full h-full flex-1 min-h-0 flex flex-col items-center justify-center max-w-4xl mx-auto bg-white dark:bg-stone-800 shadow-xl rounded-xl overflow-hidden relative">
                    <iframe
                      src={previewUrl}
                      title={displayTitle}
                      className="w-full h-full flex-1 min-h-0 border-none block pointer-events-none"
                      style={{ width: '100%', height: '100%' }}
                      allow="autoplay"
                    />
                  </div>
                ) : previewUrl && isDocx ? (
                  <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
                    <FileText className="w-12 h-12 text-[#46565C]" />
                    <div className="font-serif text-base font-bold text-[#1F2426] dark:text-white">{displayFileName}</div>
                    <p className="font-mono text-xs text-stone-400 max-w-sm">Word document ready for field placement.</p>
                  </div>
                ) : (
                  /* Standard Document Page View matching internal review */
                  <div className="w-full max-w-2xl h-full max-h-full aspect-[1/1.33] bg-white dark:bg-[#1A1F22] rounded-2xl sm:rounded-3xl shadow-xl border border-stone-200/80 dark:border-stone-800 flex flex-col justify-between p-6 sm:p-8 overflow-y-auto select-none">
                    <div className="space-y-4">
                      <div className="border-b border-stone-200/70 dark:border-stone-700/70 pb-3">
                        <div className="font-mono text-[10px] uppercase tracking-widest text-[#8C9B35] font-bold mb-1">
                          OFFICIAL DOCUMENT &middot; READY FOR SIGNATURE
                        </div>
                        <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#1F2426] dark:text-white tracking-tight">
                          {displayTitle}
                        </h1>
                        <p className="font-mono text-[11px] text-stone-500 dark:text-stone-400 mt-1">
                          Page {currentPage} of {totalPages} &middot; Select a field from the palette and click anywhere to place
                        </p>
                      </div>

                      <div className="space-y-4">
                        {currentHandbookPage.sections.map((sec, sIdx) => (
                          <div key={sIdx} className="space-y-1">
                            <h2 className="font-serif text-sm sm:text-base font-bold text-[#1F2426] dark:text-white">
                              {sec.title}
                            </h2>
                            <p className="font-serif text-xs sm:text-[13.5px] text-stone-700 dark:text-stone-300 leading-relaxed">
                              {sec.body}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 mt-4 border-t border-stone-200/70 dark:border-stone-700/70 flex items-center justify-between text-stone-400 font-mono text-[10.5px]">
                      <span>PhoennixAI / Kaizen OS &middot; Secure E-Signature</span>
                      <span>Page {currentPage} of {totalPages}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Pending Field Placement Banner */}
              {pendingFieldType && (
                <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 bg-[#46565C] text-white px-4 py-2 rounded-full shadow-2xl flex items-center gap-3 font-mono text-xs animate-bounce pointer-events-auto border border-white/20">
                  <span>Click anywhere on the document to place {FIELD_CFG[pendingFieldType].label} for &quot;{esignAssignee || esignRecipients[0]?.name || 'Signer'}&quot;</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPendingFieldType(null);
                    }}
                    className="px-2 py-0.5 rounded-full bg-white/20 hover:bg-white/30 text-white font-bold transition-colors"
                  >
                    Cancel (ESC)
                  </button>
                </div>
              )}

              {/* Overlaid Placed Signature Fields (current page) */}
              {sigFields.filter(f => !f.page || f.page === currentPage).map(f => (
                <SigFieldWidget
                  key={f.id}
                  field={f}
                  isSelected={selectedFieldId === f.id}
                  onSelect={() => setSelectedFieldId(f.id)}
                  onRemove={() => { setSigFields(p => p.filter(x => x.id !== f.id)); setSelectedFieldId(null); }}
                  onMove={(x, y) => setSigFields(p => p.map(x2 => x2.id === f.id ? { ...x2, x, y } : x2))}
                  canvasRef={esignCanvasRef}
                />
              ))}
            </div>
          </div>

          {/* Right Column: SEND FOR SIGNATURE */}
          <div className="w-76 shrink-0 h-full flex flex-col bg-white dark:bg-[#1A1F22] rounded-2xl p-5 border border-stone-200/80 dark:border-stone-800 shadow-sm overflow-y-auto space-y-4" style={{ width: 300 }}>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-stone-400 font-bold mb-1">
                SEND FOR SIGNATURE
              </div>
              <p className="font-serif text-xs text-stone-500 leading-relaxed">
                Build a tracked signing request. Recipients can sign securely on any device.
              </p>
            </div>

            {/* Category selection */}
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-stone-400 font-bold mb-2">CATEGORY</div>
              <div className="grid grid-cols-3 gap-1 p-1 bg-stone-100 dark:bg-stone-800 rounded-xl">
                {(['Staff', 'Client', 'Partner'] as const).map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setEsignCategory(cat);
                      setRecipientSearch('');
                      setShowRecipientDropdown(false);
                    }}
                    className={`py-1.5 rounded-lg font-mono text-xs font-semibold transition-all ${
                      esignCategory === cat ? 'bg-white dark:bg-[#1A1F22] text-[#1F2426] dark:text-white shadow-xs' : 'text-stone-500 hover:text-[#1F2426]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Recipients */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="font-mono text-[10px] uppercase tracking-widest text-stone-400 font-bold">RECIPIENTS</div>
                <span className="font-mono text-[10px] text-stone-400">{esignRecipients.length} {esignRecipients.length === 1 ? 'signer' : 'signers'}</span>
              </div>

              {/* Active recipients list - empty state if no signers added yet */}
              {esignRecipients.length === 0 ? (
                <div className="p-3.5 rounded-xl border border-dashed border-stone-300 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-900/30 text-center my-2">
                  <UserPlus className="w-5 h-5 text-stone-400 mx-auto mb-1" />
                  <div className="font-mono text-[11px] font-semibold text-[#1F2426] dark:text-white">No signers added yet</div>
                  <div className="font-mono text-[9.5px] text-stone-400 mt-0.5">Search {esignCategory} below or enter email to add</div>
                </div>
              ) : (
                <div className="space-y-2 mb-3 max-h-48 overflow-y-auto pr-0.5">
                  {esignRecipients.map(r => (
                    <div
                      key={r.id}
                      onClick={() => setEsignAssignee(r.name)}
                      className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center gap-2.5 ${
                        esignAssignee === r.name
                          ? 'border-[#46565C] bg-stone-100/90 dark:bg-stone-800/90 ring-1 ring-[#46565C]/30'
                          : 'border-stone-200/80 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-900/50 hover:border-stone-300'
                      }`}
                    >
                      {avatar({ first_name: r.name.split(' ')[0] || r.name, last_name: r.name.split(' ')[1] || '', avatar_url: r.avatar_url }, 28)}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-bold text-[#1F2426] dark:text-white truncate">{r.name}</span>
                          <span className="text-[9px] px-1.5 py-0.2 rounded font-mono font-semibold bg-stone-200 dark:bg-stone-700 text-stone-600 dark:text-stone-300 shrink-0">
                            {r.role}
                          </span>
                        </div>
                        <div className="font-mono text-[10px] text-stone-400 truncate">{r.email}</div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveRecipient(r.id);
                        }}
                        className="w-5 h-5 rounded-md hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-400 hover:text-red-500 flex items-center justify-center shrink-0 transition-colors"
                        title="Remove recipient"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Add recipient input & search autocomplete */}
              <div className="relative" ref={recipientSearchRef}>
                <div className="flex gap-1.5">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={recipientSearch}
                      onChange={(e) => {
                        setRecipientSearch(e.target.value);
                        setShowRecipientDropdown(true);
                      }}
                      onFocus={() => setShowRecipientDropdown(true)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddRecipient();
                        }
                      }}
                      placeholder={`Search ${esignCategory} or enter email...`}
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-xs font-mono outline-none focus:border-[#46565C]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAddRecipient()}
                    className="px-3.5 py-2 rounded-xl bg-[#46565C] hover:bg-[#38464B] font-mono text-xs text-white font-semibold transition-colors shadow-xs cursor-pointer"
                  >
                    Add
                  </button>
                </div>

                {/* Autocomplete Dropdown under search input */}
                {showRecipientDropdown && (
                  <div className="absolute left-0 right-0 mt-1 rounded-xl bg-white dark:bg-[#1A1F22] border border-stone-200 dark:border-stone-700 shadow-2xl py-1 z-50 max-h-56 overflow-y-auto animate-in fade-in zoom-in-95">
                    <div className="px-3 py-1 font-mono text-[9px] uppercase tracking-wider text-stone-400 font-bold border-b border-stone-100 dark:border-stone-800">
                      {esignCategory} DIRECTORY ({filteredCategoryUsers.length})
                    </div>
                    {filteredCategoryUsers.length > 0 ? (
                      filteredCategoryUsers.map((m) => {
                        const isAlreadyAdded = esignRecipients.some(r => r.email.toLowerCase() === m.email.toLowerCase());
                        return (
                          <button
                            key={m.id}
                            type="button"
                            disabled={isAlreadyAdded}
                            onClick={() => handleAddRecipient(m)}
                            className="w-full px-3 py-2 text-left hover:bg-stone-50 dark:hover:bg-stone-800/80 transition-colors flex items-center gap-2.5 disabled:opacity-40 disabled:cursor-not-allowed group cursor-pointer"
                          >
                            {avatar(m, 24)}
                            <div className="min-w-0 flex-1">
                              <div className="font-mono text-xs font-semibold text-[#1F2426] dark:text-white truncate">
                                {m.first_name} {m.last_name}
                              </div>
                              <div className="font-mono text-[10px] text-stone-400 truncate">
                                {m.email} {m.job_title ? `· ${m.job_title}` : ''}
                              </div>
                            </div>
                            {isAlreadyAdded ? (
                              <span className="font-mono text-[9px] text-emerald-600 dark:text-emerald-400 font-bold shrink-0">
                                Added
                              </span>
                            ) : (
                              <span className="font-mono text-[10px] text-stone-400 group-hover:text-[#46565C] font-semibold shrink-0">
                                + Add
                              </span>
                            )}
                          </button>
                        );
                      })
                    ) : (
                      <div className="px-3 py-3 text-center">
                        <p className="font-mono text-xs text-stone-400">No {esignCategory.toLowerCase()} users found</p>
                        {recipientSearch.includes('@') && (
                          <button
                            type="button"
                            onClick={() => handleAddRecipient()}
                            className="mt-1 font-mono text-xs text-[#46565C] dark:text-stone-300 font-bold hover:underline cursor-pointer"
                          >
                            Add &quot;{recipientSearch}&quot; as custom {esignCategory} signer
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Field Palette */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="font-mono text-[10px] uppercase tracking-widest text-stone-400 font-bold">FIELD PALETTE</div>
                <span className="font-mono text-[10px] text-stone-400">{sigFields.length} placed</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(['signature', 'initials', 'date', 'text'] as FieldType[]).map(type => {
                  const cfg = FIELD_CFG[type];
                  const active = pendingFieldType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        if (esignRecipients.length === 0) {
                          toast.error('Add a recipient', 'Please add at least one recipient first before placing fields.');
                          return;
                        }
                        setPendingFieldType(active ? null : type);
                      }}
                      className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl border font-mono text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#46565C] text-white border-[#46565C] shadow-sm'
                          : 'bg-white dark:bg-stone-900 text-[#1F2426] dark:text-white border-stone-200 dark:border-stone-700 hover:border-stone-400'
                      }`}
                    >
                      <Plus className="w-3 h-3" />
                      <span>{cfg.label}</span>
                    </button>
                  );
                })}
              </div>
              <div className="p-2.5 mt-2 rounded-xl bg-[#FAF6DF] text-[#7A6010] font-mono text-[10px] leading-relaxed">
                {esignAssignee ? (
                  <span>Placing fields assigned to: <strong>{esignAssignee}</strong>. Click placed field to change or delete.</span>
                ) : (
                  <span>Add a recipient above, then select a field to place on the document.</span>
                )}
              </div>
            </div>

            {/* Required Fields */}
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-stone-400 font-bold mb-2">REQUIRED FIELDS</div>
              <div className="space-y-2">
                {[
                  { label: 'Signature', checked: reqSig, set: setReqSig },
                  { label: 'Date signed', checked: reqDate, set: setReqDate },
                  { label: 'Initials on each page', checked: reqInitials, set: setReqInitials },
                ].map(item => (
                  <label key={item.label} className="flex items-center gap-2 cursor-pointer font-serif text-xs text-[#1F2426] dark:text-white">
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={e => item.set(e.target.checked)}
                      className="rounded text-[#46565C] focus:ring-0"
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Send button */}
            <div className="pt-2">
              <button
                type="button"
                disabled={sendingEsign}
                onClick={handleSendEsignature}
                className="w-full py-3 rounded-xl bg-[#46565C] hover:bg-[#38464B] disabled:opacity-50 text-white font-mono text-xs font-semibold transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                {sendingEsign ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Sending E-Signature Emails...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Send For E-Signature</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════
          REQUEST TRACKER TAB
      ══════════════════════════════════════════════ */}
      {activeTab === 'tracker' && (
        <div className="flex-1 overflow-y-auto bg-[#F6F5F1] dark:bg-[#111416] p-6 sm:p-8">
          <div className="w-full space-y-7">
            {/* Top Stat Cards: Active requests, Awaiting signature, Completed records */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card 1: Active requests */}
              <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-6 sm:p-8 border border-stone-200/60 dark:border-stone-800 shadow-xs flex flex-col justify-between">
                <div className="font-mono text-5xl sm:text-6xl font-normal text-stone-700 dark:text-stone-200 tracking-tight">
                  {String(activeRequestsCount).padStart(2, '0')}
                </div>
                <div className="mt-4 font-mono text-sm sm:text-base text-stone-400 dark:text-stone-500 tracking-wide">
                  Active requests
                </div>
              </div>

              {/* Card 2: Awaiting signature */}
              <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-6 sm:p-8 border border-stone-200/60 dark:border-stone-800 shadow-xs flex flex-col justify-between">
                <div className="font-mono text-5xl sm:text-6xl font-normal text-[#969A33] dark:text-[#b8bc43] tracking-tight">
                  {String(awaitingSignatureCount).padStart(2, '0')}
                </div>
                <div className="mt-4 font-mono text-sm sm:text-base text-stone-400 dark:text-stone-500 tracking-wide">
                  Awaiting signature
                </div>
              </div>

              {/* Card 3: Completed records */}
              <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-6 sm:p-8 border border-stone-200/60 dark:border-stone-800 shadow-xs flex flex-col justify-between">
                <div className="font-mono text-5xl sm:text-6xl font-normal text-[#27BA6F] dark:text-[#34d399] tracking-tight">
                  {String(completedRecordsCount).padStart(2, '0')}
                </div>
                <div className="mt-4 font-mono text-sm sm:text-base text-stone-400 dark:text-stone-500 tracking-wide">
                  Completed records
                </div>
              </div>
            </div>

            {/* Sub-tabs Row: Draft, Pending, Approved */}
            <div className="border-b border-stone-200/80 dark:border-stone-800">
              <div className="flex items-center gap-6 sm:gap-8">
                {/* Draft Sub-tab */}
                <button
                  type="button"
                  onClick={() => setTrackerSubTab('draft')}
                  className={`flex items-center gap-2 pb-3 font-serif font-bold text-base transition-all -mb-[1px] ${
                    trackerSubTab === 'draft'
                      ? 'text-[#1F2426] dark:text-white border-b-2 border-[#1F2426] dark:border-white'
                      : 'text-stone-400 dark:text-stone-500 hover:text-stone-700 dark:hover:text-stone-300 border-b-2 border-transparent'
                  }`}
                >
                  <span>Draft</span>
                  <span className={`w-4 h-4 rounded-full font-mono text-[10px] font-bold flex items-center justify-center transition-colors ${
                    trackerSubTab === 'draft'
                      ? 'bg-[#3A4549] text-white dark:bg-stone-200 dark:text-stone-900'
                      : 'bg-stone-300 text-stone-600 dark:bg-stone-700 dark:text-stone-300'
                  }`}>
                    {draftDocs.length > 0 ? draftDocs.length : 4}
                  </span>
                </button>

                {/* Pending Sub-tab */}
                <button
                  type="button"
                  onClick={() => setTrackerSubTab('pending')}
                  className={`flex items-center gap-2 pb-3 font-serif font-bold text-base transition-all -mb-[1px] ${
                    trackerSubTab === 'pending'
                      ? 'text-[#1F2426] dark:text-white border-b-2 border-[#1F2426] dark:border-white'
                      : 'text-stone-400 dark:text-stone-500 hover:text-stone-700 dark:hover:text-stone-300 border-b-2 border-transparent'
                  }`}
                >
                  <span>Pending</span>
                  <span className={`w-4 h-4 rounded-full font-mono text-[10px] font-bold flex items-center justify-center transition-colors ${
                    trackerSubTab === 'pending'
                      ? 'bg-[#3A4549] text-white dark:bg-stone-200 dark:text-stone-900'
                      : 'bg-stone-300 text-stone-600 dark:bg-stone-700 dark:text-stone-300'
                  }`}>
                    {pendingDocs.length > 0 ? pendingDocs.length : 2}
                  </span>
                </button>

                {/* Approved Sub-tab */}
                <button
                  type="button"
                  onClick={() => setTrackerSubTab('approved')}
                  className={`flex items-center gap-2 pb-3 font-serif font-bold text-base transition-all -mb-[1px] ${
                    trackerSubTab === 'approved'
                      ? 'text-[#1F2426] dark:text-white border-b-2 border-[#1F2426] dark:border-white'
                      : 'text-stone-400 dark:text-stone-500 hover:text-stone-700 dark:hover:text-stone-300 border-b-2 border-transparent'
                  }`}
                >
                  <span>Approved</span>
                  <span className={`w-4 h-4 rounded-full font-mono text-[10px] font-bold flex items-center justify-center transition-colors ${
                    trackerSubTab === 'approved'
                      ? 'bg-[#3A4549] text-white dark:bg-stone-200 dark:text-stone-900'
                      : 'bg-stone-300 text-stone-600 dark:bg-stone-700 dark:text-stone-300'
                  }`}>
                    {approvedDocs.length > 0 ? approvedDocs.length : 1}
                  </span>
                </button>
              </div>
            </div>

            {/* Document List */}
            <div className="space-y-3">
              {(trackerSubTab === 'draft'
                ? draftDocs
                : trackerSubTab === 'pending'
                ? pendingDocs
                : approvedDocs
              ).map((item) => {
                const isPdf = item.mime_type === 'application/pdf' || item.title.toLowerCase().endsWith('.pdf');
                const isMsa = item.title === 'Client_MSA_Template_V2.PDF';

                // Subtitle formatting
                let timeStr = 'today';
                if (item.created_at) {
                  const diffHours = Math.floor((Date.now() - new Date(item.created_at).getTime()) / (1000 * 60 * 60));
                  if (diffHours < 24) timeStr = 'today';
                  else if (diffHours < 48) timeStr = 'yesterday';
                  else timeStr = `${Math.floor(diffHours / 24)}d ago`;
                }
                let sizeStr = '2.4MB';
                if (item.file_size) {
                  const mb = Number(item.file_size) / (1024 * 1024);
                  sizeStr = mb < 1 ? `${Math.round(Number(item.file_size) / 1024)}KB` : `${mb.toFixed(1)}MB`;
                }
                const subtitle = `updated ${timeStr} - ${sizeStr}`;

                // Status Badge styling
                let badgeLabel = 'Draft';
                let badgeStyle = 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-700';

                if (isMsa || item.badge?.toLowerCase().includes('awaiting') || item.badge?.toLowerCase().includes('signature') || item.badge === 'Follow Up') {
                  badgeLabel = 'Awaiting signature';
                  badgeStyle = 'bg-[#E5DFC5]/80 dark:bg-[#343220] text-[#867E33] dark:text-[#D5CD70] border border-[#DDD6B4]/60 dark:border-stone-800';
                } else if (item.badge?.toLowerCase().includes('pending')) {
                  badgeLabel = 'Pending approval';
                  badgeStyle = 'bg-[#E5DFC5]/80 dark:bg-[#343220] text-[#867E33] dark:text-[#D5CD70] border border-[#DDD6B4]/60 dark:border-stone-800';
                } else if (item.badge?.toLowerCase().includes('approv') || item.badge?.toLowerCase().includes('complet')) {
                  badgeLabel = 'Approved';
                  badgeStyle = 'bg-[#D8F3E5] dark:bg-[#153424] text-[#1E8A54] dark:text-[#34D399] border border-[#C2E8D3] dark:border-stone-800';
                } else if (item.badge) {
                  badgeLabel = item.badge;
                }

                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      setFileObjectUrl(null);
                      setDocId(item.id);
                      loadDoc(item.id);
                      setActiveTab('review');
                    }}
                    className="bg-white dark:bg-[#1A1F22] rounded-2xl px-6 py-4 border border-stone-200/60 dark:border-stone-800/80 shadow-xs flex items-center justify-between hover:shadow-md hover:border-stone-300 dark:hover:border-stone-700 transition-all cursor-pointer group"
                  >
                    {/* Left: Thumbnail & Details */}
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-8 h-9 rounded bg-[#EAF5EF] dark:bg-[#1C2C24] border border-[#CDE5D7] dark:border-[#2A4638] flex flex-col items-center justify-center shrink-0">
                        <span className="font-mono text-[8px] font-bold text-[#27BA6F] uppercase">
                          {isPdf ? 'PDF' : 'DOC'}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <div className="font-mono text-xs sm:text-sm font-medium text-stone-800 dark:text-stone-200 group-hover:text-black dark:group-hover:text-white transition-colors truncate">
                          {item.title}
                        </div>
                        <div className="font-mono text-[11px] text-stone-400 dark:text-stone-500 mt-0.5">
                          {subtitle}
                        </div>
                      </div>
                    </div>

                    {/* Right: Status Pill */}
                    <div className="shrink-0 ml-4">
                      <span className={`inline-flex items-center px-4 py-1.5 rounded-md font-mono text-[11px] font-medium tracking-wide transition-colors ${badgeStyle}`}>
                        {badgeLabel}
                      </span>
                    </div>
                  </div>
                );
              })}

              {/* Empty state for current sub-tab if no documents */}
              {((trackerSubTab === 'draft' ? draftDocs : trackerSubTab === 'pending' ? pendingDocs : approvedDocs).length === 0) && (
                <div className="bg-white dark:bg-[#1A1F22] rounded-2xl p-12 text-center border border-stone-200/60 dark:border-stone-800/80 shadow-xs">
                  <div className="w-12 h-12 rounded-xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center mx-auto mb-3 text-stone-400">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div className="font-serif text-base font-bold text-stone-700 dark:text-stone-200 capitalize">
                    No {trackerSubTab} documents
                  </div>
                  <div className="font-mono text-xs text-stone-400 dark:text-stone-500 mt-1">
                    {trackerSubTab === 'draft'
                      ? 'Draft documents and active review files will appear here.'
                      : trackerSubTab === 'pending'
                      ? 'Documents waiting for approval or signatures will appear here.'
                      : 'Approved and completed records will appear here.'}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── COMMENTS SLIDE-OVER DRAWER ── */}
      {showCommentsDrawer && (
        <div
          className="fixed inset-0 z-[80] flex justify-end bg-black/30 backdrop-blur-[1px] transition-all"
          onClick={() => setShowCommentsDrawer(false)}
        >
          <div
            className="w-full max-w-md h-full bg-white dark:bg-[#1A1F22] border-l border-stone-200 dark:border-stone-800 shadow-2xl flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#46565C]" />
                <h2 className="font-serif text-base font-bold text-[#1F2426] dark:text-white">
                  Document Comments
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 font-mono text-xs font-semibold text-stone-600">
                  {comments.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowCommentsDrawer(false)}
                className="p-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-400 hover:text-stone-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Page Filter Tabs */}
            <div className="px-4 py-2 bg-stone-50 dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 flex items-center gap-1.5 overflow-x-auto shrink-0">
              <button
                type="button"
                onClick={() => setSelectedCommentPageFilter('all')}
                className={`px-3 py-1 rounded-full font-mono text-xs font-semibold transition-all shrink-0 ${
                  selectedCommentPageFilter === 'all'
                    ? 'bg-[#46565C] text-white shadow-xs'
                    : 'text-stone-500 hover:bg-stone-200 dark:hover:bg-stone-800'
                }`}
              >
                All ({comments.length})
              </button>
              {commentPages.map(pk => (
                <button
                  key={pk}
                  type="button"
                  onClick={() => setSelectedCommentPageFilter(pk)}
                  className={`px-3 py-1 rounded-full font-mono text-xs font-semibold transition-all shrink-0 ${
                    selectedCommentPageFilter === pk
                      ? 'bg-[#46565C] text-white shadow-xs'
                      : 'text-stone-500 hover:bg-stone-200 dark:hover:bg-stone-800'
                  }`}
                >
                  {pk} ({commentsForPage(pk).length})
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSelectedCommentPageFilter('resolved')}
                className={`px-3 py-1 rounded-full font-mono text-xs font-semibold transition-all shrink-0 ${
                  selectedCommentPageFilter === 'resolved'
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'text-stone-500 hover:bg-stone-200 dark:hover:bg-stone-800'
                }`}
              >
                Resolved ({comments.filter(c => c.resolved).length})
              </button>
            </div>

            {/* Comments List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 divide-y divide-stone-100 dark:divide-stone-800">
              {filteredComments.length === 0 ? (
                <div className="text-center py-16 space-y-3">
                  <MessageCircle className="w-10 h-10 text-stone-300 mx-auto" />
                  <p className="font-serif text-sm text-stone-500 font-semibold">No comments in this filter</p>
                  <p className="font-mono text-xs text-stone-400 max-w-xs mx-auto">
                    Use the form below to leave feedback for {selectedCommentPageFilter === 'all' ? 'this document' : selectedCommentPageFilter}.
                  </p>
                </div>
              ) : (
                filteredComments.map(cmt => {
                  const targetP = cmt.page_number || (cmt.section_key?.match(/Page\s*(\d+)/i) ? parseInt(cmt.section_key.match(/Page\s*(\d+)/i)![1], 10) : 1);
                  const isPopped = activePoppedCommentId === cmt.id;
                  const handlePopComment = () => {
                    const safePage = Math.max(1, Math.min(targetP || 1, totalPages));
                    setCurrentPage(safePage);
                    setActivePoppedCommentId(cmt.id);
                    setShowCommentsDrawer(false);
                  };

                  return (
                    <div
                      key={cmt.id}
                      onClick={handlePopComment}
                      className={`pt-3 first:pt-0 p-2 rounded-xl cursor-pointer hover:bg-stone-50 dark:hover:bg-stone-800/60 transition-all ${
                        cmt.resolved ? 'opacity-60' : ''
                      } ${isPopped ? 'bg-stone-100 dark:bg-stone-800 ring-2 ring-[#46565C]' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2">
                          {avatar(cmt, 24)}
                          <span className="font-mono text-xs font-semibold text-[#1F2426] dark:text-white">
                            {cmt.first_name} {cmt.last_name}
                          </span>
                          <span className="font-mono text-[10px] text-stone-400">{timeAgo(cmt.created_at)}</span>
                        </div>
                        {cmt.section_key && (
                          <span className="px-2 py-0.5 rounded bg-stone-100 dark:bg-stone-800 text-[10px] font-mono text-stone-600 dark:text-stone-300 font-semibold flex items-center gap-1">
                            <span>📍</span>
                            <span>{cmt.section_key}</span>
                          </span>
                        )}
                      </div>
                      <p className="font-serif text-xs text-stone-700 dark:text-stone-200 leading-relaxed ml-8 my-1.5">
                        {cmt.body}
                      </p>
                      <div className="flex items-center justify-between ml-8 text-[11px] font-mono">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePopComment();
                          }}
                          className="text-[10px] text-[#46565C] dark:text-stone-400 hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <span>Click to pop on doc &rarr;</span>
                        </button>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              resolveComment(cmt.id);
                            }}
                            className={`hover:underline font-semibold ${cmt.resolved ? 'text-stone-400' : 'text-emerald-600'}`}
                          >
                            {cmt.resolved ? 'Unresolve' : 'Resolve ✓'}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteComment(cmt.id);
                              if (activePoppedCommentId === cmt.id) setActivePoppedCommentId(null);
                            }}
                            className="text-stone-400 hover:text-red-500 transition-colors"
                            title="Delete comment"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Add Comment Box at bottom */}
            <div className="p-4 border-t border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-900/70 shrink-0 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-stone-500">
                <span>Target page / section:</span>
                <select
                  value={commentSection || `Page ${currentPage}`}
                  onChange={e => setCommentSection(e.target.value)}
                  className="px-2.5 py-1 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-xs font-mono outline-none"
                >
                  {Array.from({ length: totalPages }, (_, i) => (
                    <option key={i + 1} value={`Page ${i + 1}`}>Page {i + 1}</option>
                  ))}
                  <option value="General">General / All Pages</option>
                </select>
              </div>
              <textarea
                ref={commentInputRef}
                value={commentDraft}
                onChange={e => setCommentDraft(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submitComment(); }}
                placeholder="Leave feedback... (⌘+Enter to post)"
                rows={3}
                className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl px-3 py-2 font-serif text-xs text-[#1F2426] dark:text-white placeholder:text-stone-400 outline-none focus:border-[#46565C] resize-none"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!commentDraft.trim() || commentLoading}
                  onClick={submitComment}
                  className="px-4 py-2 rounded-xl bg-[#46565C] hover:bg-[#38464B] text-white font-mono text-xs font-semibold disabled:opacity-50 transition-colors flex items-center gap-1.5 shadow-xs"
                >
                  {commentLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  <span>Post Comment</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── INVITE COLLABORATORS MODAL ── */}
      {showInviteModal && (
        <div className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-[#1A1F22] rounded-2xl border border-stone-200 dark:border-stone-700 shadow-2xl p-5 space-y-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#46565C]" />
                <h2 className="font-serif text-base font-bold text-[#1F2426] dark:text-white">
                  Invite Team Collaborators
                </h2>
              </div>
              <button type="button" onClick={() => setShowInviteModal(false)} className="p-1 rounded-lg hover:bg-stone-100 text-stone-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="font-mono text-xs text-stone-500">
              Team members will be able to review, drop comments, and collaborate on this document in real-time.
            </p>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400" />
              <input
                type="text"
                value={memberSearch}
                onChange={e => setMemberSearch(e.target.value)}
                placeholder="Filter by name or email..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 font-mono text-xs outline-none focus:border-[#46565C]"
              />
            </div>
            <div className="max-h-60 overflow-y-auto divide-y divide-stone-100 dark:divide-stone-800">
              {teamMembers.map(m => {
                const already = collaborators.some(c => c.user_id === m.id);
                return (
                  <div key={m.id} className="flex items-center justify-between py-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {avatar(m, 28)}
                      <div className="truncate">
                        <div className="font-mono text-xs font-semibold text-[#1F2426] dark:text-white">{m.first_name} {m.last_name}</div>
                        <div className="font-mono text-[10px] text-stone-400">{m.job_title || m.email}</div>
                      </div>
                    </div>
                    {already ? (
                      <span className="font-mono text-[10px] text-emerald-600 font-semibold px-2 py-0.5 rounded bg-emerald-50">
                        Already in doc
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => inviteCollaborator(m)}
                        className="px-3 py-1 rounded-lg bg-[#46565C] hover:bg-[#38464B] text-white font-mono text-xs font-semibold transition-colors flex items-center gap-1"
                      >
                        <UserPlus className="w-3 h-3" />
                        <span>Invite</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="flex justify-end pt-2 border-t border-stone-100 dark:border-stone-800">
              <button
                type="button"
                onClick={() => setShowInviteModal(false)}
                className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 font-mono text-xs text-stone-600 font-semibold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── REQUEST CHANGES MODAL ── */}
      {showRequestChangeModal && (
        <div className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-[#1A1F22] rounded-2xl border border-stone-200 dark:border-stone-700 shadow-2xl p-5 space-y-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-base font-bold text-[#1F2426] dark:text-white">
                Request Changes
              </h2>
              <button type="button" onClick={() => setShowRequestChangeModal(false)} className="p-1 rounded-lg hover:bg-stone-100 text-stone-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="font-serif text-xs text-stone-500">
              Describe the required amendments or revisions before this document can be approved.
            </p>
            <textarea
              value={changeFeedback}
              onChange={e => setChangeFeedback(e.target.value)}
              rows={4}
              placeholder="Enter required modifications here..."
              className="w-full p-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 font-serif text-xs outline-none focus:border-[#46565C]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowRequestChangeModal(false)}
                className="px-4 py-2 rounded-xl border border-stone-200 font-mono text-xs text-stone-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (docId) {
                    await api.put(`/documents/${docId}`, { badge: 'Follow Up' }).catch(() => {});
                    if (changeFeedback.trim()) {
                      await api.post(`/documents/${docId}/comments`, {
                        body: `[CHANGE REQUEST] ${changeFeedback.trim()}`,
                        section_key: 'General'
                      }).catch(() => {});
                    }
                  }
                  toast.success('Changes Requested', 'Notification sent to document author.');
                  setShowRequestChangeModal(false);
                  setChangeFeedback('');
                }}
                className="px-4 py-2 rounded-xl bg-[#46565C] hover:bg-[#38464B] text-white font-mono text-xs font-semibold"
              >
                Send Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Google Drive Picker Modal */}
      <GoogleDrivePickerModal
        isOpen={showDrivePickerModal}
        onClose={() => setShowDrivePickerModal(false)}
        onDocumentImported={(newDoc) => {
          if (newDoc?.id) {
            setFileObjectUrl(null);
            setDocId(newDoc.id);
            setDoc(newDoc);
            loadDoc(newDoc.id);
            toast.success('Document imported', `"${newDoc.title}" loaded into e-signature.`);
          }
          api.get('/documents')
            .then(res => {
              if (res.data?.success && Array.isArray(res.data.data)) {
                setWorkspaceDocs(res.data.data);
              }
            })
            .catch(() => {});
        }}
      />
    </div>
  );
}
