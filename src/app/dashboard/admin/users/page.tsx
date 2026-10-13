'use client';

import { useState, useEffect, useMemo, useRef, Suspense } from 'react';
import api from '@/lib/api';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Shield, Plus, Search, Trash2, Pencil, ChevronLeft, ChevronRight,
  Layers, LayoutDashboard, FolderKanban, Users, Activity, Settings, LogOut, Filter, Bell, User as UserIcon, Send, X, Check, Mail
  , BookOpen, FileText, CheckCircle2, Clock, AlertCircle, ChevronDown, Tag, Briefcase
} from 'lucide-react';
import { toast } from '@/lib/toast';
import { DashboardShell, useAuthUser } from '@/components/dashboards';

interface UserRole {
  id: string;
  name: string;
}

interface User {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  department?: string;
  status: string;
  created_at: string;
  last_login_at: string | null;
  roles: UserRole[];
}

interface Invite {
  id: string;
  email: string;
  role: string;
  department?: string;
  token_hash: string;
  invited_by: string;
  inviter_first_name: string;
  inviter_last_name: string;
  expires_at: string;
  accepted_at: string | null;
  created_at: string;
}

interface Role {
  id: string;
  name: string;
}

interface OnboardingProfile {
  id: string;
  name: string;
}

interface UserPolicy {
  id: string;
  title: string;
  category: string;
  requires_signature: boolean;
  read_time_minutes: number;
  is_signed: boolean;
  signed_at: string | null;
  signature_text: string | null;
}

interface UserCompliance {
  user_id: string;
  total_assigned: number;
  total_signed: number;
  compliance_rate: number;
  policies: UserPolicy[];
}

interface ComplianceDrawerProps {
  user: User | null;
  compliance?: UserCompliance;
  onClose: () => void;
}

function ComplianceDrawer({ user, compliance, onClose }: ComplianceDrawerProps) {
  if (!user) return null;
  const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ') || 'Unnamed User';
  const initials = (user.first_name?.[0] || '') + (user.last_name?.[0] || '');
  const policies = compliance?.policies || [];
  const pending = policies.filter(p => !p.is_signed);
  const signed = policies.filter(p => p.is_signed);

  return (
    <>
      <div
        className="fixed inset-0 z-[80] bg-ink/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <div className="fixed top-0 right-0 h-full w-full max-w-lg bg-white dark:bg-[#1A1F22] border-l border-stone/60 dark:border-stone/20 shadow-2xl z-[90] flex flex-col pointer-events-auto overflow-hidden animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="px-6 py-5 border-b border-stone/60 dark:border-stone/20 bg-fog/30 dark:bg-[#22282C] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-light/20 flex items-center justify-center text-slate-dark dark:text-off-white font-mono text-sm font-semibold">
              {initials || '?'}
            </div>
            <div>
              <h3 className="font-body font-semibold text-ink dark:text-off-white text-base">{fullName}</h3>
              <p className="font-mono text-xs text-ink-4">{user.email}{user.department ? ` · ${user.department}` : ''}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-ink-4 hover:text-ink dark:hover:text-off-white rounded-lg hover:bg-fog dark:hover:bg-slate-dark/40 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stats Bar */}
        <div className="px-6 py-4 bg-fog/50 dark:bg-ink border-b border-stone/60 dark:border-stone/20 grid grid-cols-3 gap-4 shrink-0 font-mono">
          <div className="bg-white dark:bg-[#1A1F22] px-4 py-2.5 rounded-xl border border-stone/60 dark:border-stone/20 shadow-2xs text-center">
            <p className="text-[10px] uppercase text-ink-4 tracking-wider mb-0.5">Assigned</p>
            <p className="text-xl font-bold text-ink dark:text-off-white">{compliance?.total_assigned || 0}</p>
          </div>
          <div className="bg-white dark:bg-[#1A1F22] px-4 py-2.5 rounded-xl border border-stone/60 dark:border-stone/20 shadow-2xs text-center">
            <p className="text-[10px] uppercase text-ink-4 tracking-wider mb-0.5">Signed</p>
            <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{compliance?.total_signed || 0}</p>
          </div>
          <div className="bg-white dark:bg-[#1A1F22] px-4 py-2.5 rounded-xl border border-stone/60 dark:border-stone/20 shadow-2xs text-center">
            <p className="text-[10px] uppercase text-ink-4 tracking-wider mb-0.5">Compliance</p>
            <p className={`text-xl font-bold ${!compliance || compliance.total_assigned === 0 ? 'text-ink-4' :
              compliance.compliance_rate === 100 ? 'text-emerald-600' :
                compliance.compliance_rate >= 50 ? 'text-amber-600' : 'text-rose-600'
              }`}>
              {!compliance || compliance.total_assigned === 0 ? '100%' : `${compliance.compliance_rate}%`}
            </p>
          </div>
        </div>

        {/* Policies List (Body) */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {policies.length === 0 ? (
            <div className="py-12 text-center text-ink-4">
              <BookOpen className="w-10 h-10 mx-auto mb-3 text-stone" />
              <p className="font-mono text-xs uppercase tracking-wider">No policies currently assigned</p>
            </div>
          ) : (
            <>
              {/* Pending Action Section */}
              {pending.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-amber-700 font-mono text-xs uppercase tracking-wider font-semibold pb-1 border-b border-stone/40">
                    <Clock className="w-4 h-4 text-amber-600" />
                    <span>Pending Action ({pending.length})</span>
                  </div>
                  {pending.map(p => (
                    <div key={p.id} className="p-4 rounded-xl border border-amber-200/80 bg-amber-50/30 shadow-2xs flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] bg-white border border-amber-200 text-amber-800 px-2 py-0.5 rounded uppercase tracking-wider font-semibold">
                          {p.category}
                        </span>
                        <span className="font-mono text-[10px] text-amber-700 font-semibold bg-amber-100 px-2 py-0.5 rounded-full uppercase">
                          Awaiting Signature
                        </span>
                      </div>
                      <div className="font-body text-sm font-semibold text-ink">{p.title}</div>
                      <div className="flex items-center gap-3 font-mono text-[11px] text-ink-4 pt-1 border-t border-amber-200/50">
                        <span>Read time: ~{p.read_time_minutes} min</span>
                        <span>•</span>
                        <span>Requires signature: {p.requires_signature ? 'Yes' : 'No'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Signed & Acknowledged Section */}
              {signed.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-emerald-700 font-mono text-xs uppercase tracking-wider font-semibold pb-1 border-b border-stone/40">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Completed & Signed ({signed.length})</span>
                  </div>
                  {signed.map(p => (
                    <div key={p.id} className="p-4 rounded-xl border border-stone/60 bg-white hover:bg-fog/20 shadow-2xs flex flex-col gap-2 transition-colors">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] bg-fog text-ink-3 px-2 py-0.5 rounded uppercase tracking-wider font-medium">
                          {p.category}
                        </span>
                        <span className="font-mono text-[10px] text-emerald-700 font-semibold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full uppercase flex items-center gap-1">
                          <Check className="w-3 h-3" /> Signed
                        </span>
                      </div>
                      <div className="font-body text-sm font-semibold text-ink">{p.title}</div>
                      <div className="flex flex-col gap-1 font-mono text-[11px] text-ink-3 pt-2 border-t border-stone/40 bg-fog/30 px-2.5 py-1.5 rounded-lg">
                        <div className="flex items-center justify-between text-[10px] text-ink-4">
                          <span>Date Acknowledged:</span>
                          <span>{p.signed_at ? new Date(p.signed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}</span>
                        </div>
                        {p.signature_text && p.signature_text !== 'Acknowledged' && (
                          <div className="flex items-center justify-between text-xs pt-0.5 border-t border-stone/30">
                            <span className="text-ink-4 text-[10px]">Electronic Signature:</span>
                            <span className="italic text-ink font-mono font-medium">&ldquo;{p.signature_text}&rdquo;</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-stone/60 bg-fog/30 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl border border-stone/60 font-mono text-xs uppercase tracking-wider text-ink-3 hover:text-ink hover:bg-white transition-all shadow-2xs font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </>
  );
}

const PAGE_SIZE = 8;
const apiBase = (typeof window !== 'undefined' ? '/api' : (process.env.NEXT_PRIVATE_API_URL || 'http://localhost:3002/api')).replace(/\/$/, '');

// ── Time helpers for Working Hours dropdowns ────────────────────────────────
/** Format "HH:MM" (24-hr) → "9:00 AM" / "12:00 PM" etc. */
function formatTime12(value: string): string {
  const [h, m] = value.split(':').map(Number);
  const period = h < 12 ? 'AM' : 'PM';
  const hour = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${hour}:${String(m).padStart(2, '0')} ${period}`;
}

/** Generate options every 30 minutes over 24 hours */
const TIME_OPTIONS: { value: string; label: string }[] = (() => {
  const opts = [];
  for (let h = 0; h < 24; h++) {
    for (const m of [0, 30]) {
      const value = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      opts.push({ value, label: formatTime12(value) });
    }
  }
  return opts;
})();


export function UsersContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const roleParam = searchParams?.get('role');
  const statusParam = searchParams?.get('status');

  const authUser = useAuthUser(undefined, 'view_users');
  const user = authUser;
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setToken(localStorage.getItem('kaizen_access_token'));
    }
  }, []);

  const [users, setUsers] = useState<User[]>([]);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingInvites, setLoadingInvites] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [forceDeletingId, setForceDeletingId] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'users' | 'invites'>('users');

  useEffect(() => {
    if (authUser && !authUser.permissions.includes('view_user') && activeTab === 'users') {
      setActiveTab('invites');
    }
  }, [authUser, activeTab]);

  const [availableRoles, setAvailableRoles] = useState<Role[]>([]);
  const [availableProfiles, setAvailableProfiles] = useState<OnboardingProfile[]>([]);
  const [availablePolicyCategories, setAvailablePolicyCategories] = useState<string[]>([]);
  const [availableDepartments, setAvailableDepartments] = useState<string[]>([]);

  // Department combobox state for Invite Modal
  const [inviteDeptDropOpen, setInviteDeptDropOpen] = useState(false);
  const [inviteDeptSearch, setInviteDeptSearch] = useState('');
  const [addingInviteDept, setAddingInviteDept] = useState(false);
  const [newInviteDeptName, setNewInviteDeptName] = useState('');
  const [creatingInviteDept, setCreatingInviteDept] = useState(false);
  const inviteDeptRef = useRef<HTMLDivElement>(null);

  // Department combobox state for New User Modal
  const [userDeptDropOpen, setUserDeptDropOpen] = useState(false);
  const [userDeptSearch, setUserDeptSearch] = useState('');
  const [addingUserDept, setAddingUserDept] = useState(false);
  const [newUserDeptName, setNewUserDeptName] = useState('');
  const [creatingUserDept, setCreatingUserDept] = useState(false);
  const userDeptRef = useRef<HTMLDivElement>(null);

  // Modals state
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailTargetUser, setEmailTargetUser] = useState<{ id: string, name: string, email: string } | null>(null);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailMessage, setEmailMessage] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('staff');
  const [inviteProfileId, setInviteProfileId] = useState('');
  const [inviteJobTitle, setInviteJobTitle] = useState('');
  const [inviteDepartment, setInviteDepartment] = useState('');
  const [inviteWorkHoursStart, setInviteWorkHoursStart] = useState('09:00');
  const [inviteWorkHoursEnd, setInviteWorkHoursEnd] = useState('17:00');
  const [invitePolicyCategories, setInvitePolicyCategories] = useState<Set<string>>(new Set());
  const [availableCalendars, setAvailableCalendars] = useState<{ id: string; name: string; color?: string }[]>([]);
  const [inviteCalendarIds, setInviteCalendarIds] = useState<Set<string>>(new Set());
  const [sendingInvite, setSendingInvite] = useState(false);

  const [showNewUserModal, setShowNewUserModal] = useState(false);
  const [newFirstName, setNewFirstName] = useState('');
  const [newLastName, setNewLastName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newStatus, setNewStatus] = useState('active');
  const [newJobTitle, setNewJobTitle] = useState('');
  const [newDepartment, setNewDepartment] = useState('');
  const [newWorkingHours, setNewWorkingHours] = useState('');
  const [newSelectedRoles, setNewSelectedRoles] = useState<Set<string>>(new Set());
  const [savingUser, setSavingUser] = useState(false);

  // Table controls
  const [search, setSearch] = useState('');
  const [statusFilters, setStatusFilters] = useState<Set<string>>(new Set());
  const [roleFilters, setRoleFilters] = useState<Set<string>>(new Set());
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [page, setPage] = useState(1);
  const [complianceMap, setComplianceMap] = useState<Record<string, UserCompliance>>({});
  const [complianceDrawerUser, setComplianceDrawerUser] = useState<User | null>(null);

  // Sync role and status filters from URL search params
  useEffect(() => {
    if (roleParam) {
      const parsed = roleParam.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
      if (parsed.length > 0) {
        setRoleFilters(new Set(parsed));
      }
    }
  }, [roleParam]);

  useEffect(() => {
    if (statusParam) {
      const parsed = statusParam.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
      if (parsed.length > 0) {
        setStatusFilters(new Set(parsed));
      }
    }
  }, [statusParam]);

  const toggleFilter = (setFn: React.Dispatch<React.SetStateAction<Set<string>>>, value: string) => {
    setFn(prev => {
      const next = new Set(prev);
      next.has(value) ? next.delete(value) : next.add(value);
      return next;
    });
  };


  // Fetch users and roles
  const fetchUsers = () => {
    if (!token) return;
    api.get('/users')
      .then(res => { if (res.data?.success) setUsers(res.data.data || []); })
      .catch(err => console.error('Failed to fetch users', err))
      .finally(() => setLoading(false));
  };

  const fetchInvites = () => {
    if (!token) return;
    setLoadingInvites(true);
    api.get('/users/invites')
      .then(res => { if (res.data?.success) setInvites(res.data.data || []); })
      .catch(err => console.error('Failed to fetch invites', err))
      .finally(() => setLoadingInvites(false));
  };

  useEffect(() => {
    fetchUsers();
    fetchInvites();
    if (token) {
      api.get('/roles')
        .then(res => { if (res.data?.success) setAvailableRoles(res.data.data || []); })
        .catch(err => console.error('Failed to fetch roles', err));

      api.get('/onboarding')
        .then(res => { if (res.data?.success) setAvailableProfiles(res.data.data || []); })
        .catch(err => console.error('Failed to fetch profiles', err));

      api.get('/policies/categories')
        .then(res => { if (res.data?.success) setAvailablePolicyCategories((res.data.data || []).map((c: any) => c.name || c)); })
        .catch(err => console.error('Failed to fetch policy categories', err));

      api.get('/policies/users-compliance')
        .then(res => { if (res.data?.success) setComplianceMap(res.data.data || {}); })
        .catch(err => console.error('Failed to fetch user compliance', err));

      api.get('/departments')
        .then(res => { if (res.data?.success) setAvailableDepartments((res.data.data || []).map((d: any) => d.name)); })
        .catch(err => console.error('Failed to fetch departments', err));

      api.get('/calendar/calendars')
        .then(res => { if (res.data?.success) setAvailableCalendars(res.data.data || []); })
        .catch(err => console.error('Failed to fetch calendars', err));
    }
  }, [token]);

  const allDepartmentsList = useMemo(() => {
    const set = new Set([
      ...availableDepartments,
      ...users.map(u => (u.department || '').trim()),
      ...invites.map(i => (i.department || '').trim())
    ].filter(Boolean));
    return Array.from(set).sort();
  }, [availableDepartments, users, invites]);

  const filteredInviteDepts = useMemo(() => {
    if (!inviteDeptSearch.trim()) return allDepartmentsList;
    const q = inviteDeptSearch.toLowerCase();
    return allDepartmentsList.filter(d => d.toLowerCase().includes(q));
  }, [allDepartmentsList, inviteDeptSearch]);

  const filteredUserDepts = useMemo(() => {
    if (!userDeptSearch.trim()) return allDepartmentsList;
    const q = userDeptSearch.toLowerCase();
    return allDepartmentsList.filter(d => d.toLowerCase().includes(q));
  }, [allDepartmentsList, userDeptSearch]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (inviteDeptRef.current && !inviteDeptRef.current.contains(e.target as Node)) setInviteDeptDropOpen(false);
      if (userDeptRef.current && !userDeptRef.current.contains(e.target as Node)) setUserDeptDropOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCreateDepartment = async (
    name: string,
    onSelect: (val: string) => void,
    setCreating: (v: boolean) => void,
    setAdding: (v: boolean) => void,
    setName: (v: string) => void
  ) => {
    if (!name.trim() || !token) return;
    setCreating(true);
    try {
      const res = await api.post('/departments', { name: name.trim() });
      if (res.data?.success && res.data.data) {
        const created = res.data.data.name;
        setAvailableDepartments(prev => Array.from(new Set([...prev, created])).sort());
        onSelect(created);
        setAdding(false);
        setName('');
        toast.success('Department Created', `"${created}" is now available and selected.`);
      } else {
        toast.error('Creation Failed', res.data?.message || 'Failed to create department.');
      }
    } catch (err: any) {
      toast.error('Creation Failed', err.response?.data?.message || 'Could not save department.');
    } finally {
      setCreating(false);
    }
  };

  const togglePolicyCategory = (category: string) => {
    setInvitePolicyCategories(prev => {
      const next = new Set(prev);
      next.has(category) ? next.delete(category) : next.add(category);
      return next;
    });
  };

  const toggleInviteCalendar = (calId: string) => {
    setInviteCalendarIds(prev => {
      const next = new Set(prev);
      next.has(calId) ? next.delete(calId) : next.add(calId);
      return next;
    });
  };

  const handleDelete = async (id: string, name: string) => {
    const { isConfirmed } = await toast.confirm('Suspend User?', `Are you sure you want to suspend "${name}"? They will lose access to the system.`);
    if (!isConfirmed) return;
    setDeletingId(id);
    try {
      await api.delete(`/users/${id}`);
      setUsers(prev => prev.map(u => u.id === id ? { ...u, status: 'suspended' } : u));
      toast.success('User Suspended', `The user ${name} has been suspended.`);
    } catch (err: any) {
      toast.error('Failed to suspend user', err.response?.data?.message || 'An error occurred.');
    } finally { setDeletingId(null); }
  };

  const handleForceDelete = async (id: string, name: string) => {
    const { isConfirmed } = await toast.confirm(
      'Force Delete User?',
      `WARNING: Are you sure you want to PERMANENTLY delete "${name}"? All their data will be wiped. This CANNOT be undone.`
    );
    if (!isConfirmed) return;
    setForceDeletingId(id);
    try {
      await api.delete(`/users/${id}?hard=true`);
      setUsers(prev => prev.filter(u => u.id !== id));
      toast.success('User Deleted', `The user ${name} has been permanently deleted.`);
    } catch (err: any) {
      toast.error('Failed to force delete user', err.response?.data?.message || 'An error occurred.');
    } finally { setForceDeletingId(null); }
  };

  const handleDeleteInvite = async (id: string, email: string) => {
    const { isConfirmed } = await toast.confirm('Revoke Invite?', `Are you sure you want to revoke the invite for "${email}"?`);
    if (!isConfirmed) return;
    try {
      await api.delete(`/users/invites/${id}`);
      setInvites(prev => prev.filter(i => i.id !== id));
      toast.success('Invite Revoked', `The invitation for ${email} has been revoked.`);
    } catch (err: any) {
      toast.error('Failed to revoke invite', err.response?.data?.message || 'An error occurred.');
    }
  };

  const handleSendInvite = async () => {
    if (!inviteEmail.trim()) return toast.warning('Email required', 'Please provide an email address.');
    setSendingInvite(true);
    try {
      await api.post('/auth/invite', {
        email: inviteEmail,
        role: inviteRole,
        onboarding_profile_id: inviteProfileId || undefined,
        job_title: inviteJobTitle,
        department: inviteDepartment,
        working_hours: inviteWorkHoursStart && inviteWorkHoursEnd
          ? `${formatTime12(inviteWorkHoursStart)} – ${formatTime12(inviteWorkHoursEnd)}`
          : '',
        policy_categories: Array.from(invitePolicyCategories),
        calendar_ids: Array.from(inviteCalendarIds)
      }, { headers: { Authorization: `Bearer ${token}` } });
      toast.success('Invitation Sent', 'The invitation was sent successfully!');
      fetchInvites(); // Refresh invites
      setShowInviteModal(false);
      setInviteEmail('');
      setInviteRole('staff');
      setInviteProfileId('');
      setInviteJobTitle('');
      setInviteDepartment('');
      setInviteWorkHoursStart('09:00');
      setInviteWorkHoursEnd('17:00');
      setInvitePolicyCategories(new Set());
      setInviteCalendarIds(new Set());
    } catch (err: any) {
      toast.error('Failed to send invite', err.response?.data?.message || 'An error occurred.');
    } finally {
      setSendingInvite(false);
    }
  };
  const handleSendCustomEmail = async () => {
    if (!emailSubject.trim() || !emailMessage.trim()) {
      return toast.warning('Missing fields', 'Subject and message are required.');
    }
    if (!emailTargetUser) return;

    setSendingEmail(true);
    try {
      await api.post(`/users/${emailTargetUser.id}/email`, {
        subject: emailSubject,
        message: emailMessage
      }, { headers: { Authorization: `Bearer ${token}` } });
      toast.success('Email Sent', `Message sent to ${emailTargetUser.name}.`);
      setShowEmailModal(false);
      setEmailSubject('');
      setEmailMessage('');
      setEmailTargetUser(null);
    } catch (err: any) {
      toast.error('Failed to send email', err.response?.data?.message || 'An error occurred.');
    } finally {
      setSendingEmail(false);
    }
  };

  const handleCreateUser = async () => {
    if (!newEmail.trim()) return toast.warning('Email required', 'Please provide an email address.');
    setSavingUser(true);
    try {
      const payload = {
        first_name: newFirstName,
        last_name: newLastName,
        email: newEmail,
        status: newStatus,
        job_title: newJobTitle,
        department: newDepartment,
        working_hours: newWorkingHours,
        roleIds: Array.from(newSelectedRoles)
      };
      await api.post('/users', payload);
      toast.success('User Created', 'The user has been successfully created.');
      setShowNewUserModal(false);
      setNewFirstName('');
      setNewLastName('');
      setNewEmail('');
      setNewStatus('active');
      setNewJobTitle('');
      setNewDepartment('');
      setNewWorkingHours('');
      setNewSelectedRoles(new Set());
      fetchUsers(); // Refresh the list
    } catch (err: any) {
      toast.error('Failed to create user', err.response?.data?.message || 'An error occurred.');
    } finally {
      setSavingUser(false);
    }
  };

  const toggleNewRole = (roleId: string) => {
    setNewSelectedRoles(prev => {
      const next = new Set(prev);
      next.has(roleId) ? next.delete(roleId) : next.add(roleId);
      return next;
    });
  };

  const filtered = useMemo(() => users.filter(u => {
    const term = search.toLowerCase();
    const matchSearch = search === '' ||
      (u.first_name || '').toLowerCase().includes(term) ||
      (u.last_name || '').toLowerCase().includes(term) ||
      u.email.toLowerCase().includes(term);
    const matchStatus = statusFilters.size === 0 || Array.from(statusFilters).some(sf => sf.toLowerCase() === (u.status || '').toLowerCase());
    const matchRole = roleFilters.size === 0 || u.roles?.some(r => {
      const rName = (r.name || '').toLowerCase();
      return Array.from(roleFilters).some(rf => rf.toLowerCase() === rName);
    });
    return matchSearch && matchStatus && matchRole;
  }), [users, search, statusFilters, roleFilters]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const filteredInvites = useMemo(() => invites.filter(i => {
    const term = search.toLowerCase();
    return search === '' || i.email.toLowerCase().includes(term);
  }), [invites, search]);

  const totalInvitePages = Math.max(1, Math.ceil(filteredInvites.length / PAGE_SIZE));
  const paginatedInvites = filteredInvites.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => { setPage(1); }, [search, statusFilters, roleFilters, activeTab]);

  if (!authUser) {
    return (
      <div className="min-h-screen bg-off-white flex items-center justify-center">
        <div className="font-mono text-xs uppercase tracking-widest text-ink-4 animate-pulse">Loading...</div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active': return <span className="badge badge-active">Active</span>;
      case 'suspended': return <span className="badge badge-suspended">Suspended</span>;
      case 'inactive': return <span className="badge badge-invited">Inactive</span>;
      case 'pending': return <span className="badge badge-invited">Pending</span>;
      default: return <span className="badge badge-invited">{status}</span>;
    }
  };

  return (
    <div className="max-w-5xl mx-auto">

      {/* Page heading */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-body text-2xl font-light text-ink">User Management</h1>
          <p className="font-mono text-xs text-ink-4 uppercase tracking-widest mt-1">Team · Directory</p>
        </div>
        <div className="flex gap-3">
          {authUser.permissions.includes('invite_user') && (
            <button
              onClick={() => setShowInviteModal(true)}
              className="btn-ghost text-xs gap-2 border border-stone/60"
            >
              <Send className="w-3.5 h-3.5" />
              Invite User
            </button>
          )}
          {authUser.permissions.includes('create_user') && (
            <button
              onClick={() => setShowNewUserModal(true)}
              className="btn-primary text-xs gap-2"
            >
              <Plus className="w-3.5 h-3.5" />
              New User
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-stone/30 mb-6 gap-6">
        {authUser?.permissions.includes('view_user') && (
          <button
            onClick={() => setActiveTab('users')}
            className={`pb-3 text-sm font-medium transition-colors relative ${activeTab === 'users' ? 'text-ink' : 'text-ink-4 hover:text-ink-3'}`}
          >
            Users
            {activeTab === 'users' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-olive rounded-t" />}
          </button>
        )}
        <button
          onClick={() => setActiveTab('invites')}
          className={`pb-3 text-sm font-medium transition-colors relative ${activeTab === 'invites' ? 'text-ink' : 'text-ink-4 hover:text-ink-3'}`}
        >
          Invitations
          {activeTab === 'invites' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-olive rounded-t" />}
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-end gap-3 mb-5">
        {/* Filter Dropdown */}
        {activeTab === 'users' && (
          <div className="relative">
            <button
              onClick={() => setShowFilterDropdown(!showFilterDropdown)}
              className={`btn-ghost h-10 px-4 text-sm font-medium ${showFilterDropdown || statusFilters.size > 0 || roleFilters.size > 0 ? 'bg-olive/10 text-olive' : 'text-ink-3 hover:bg-ink-4/5'}`}
            >
              <Filter className="w-4 h-4 mr-2" />
              Filters
              {(statusFilters.size > 0 || roleFilters.size > 0) && (
                <span className="ml-2 w-5 h-5 rounded-full bg-olive text-white text-[10px] flex items-center justify-center font-bold">
                  {statusFilters.size + roleFilters.size}
                </span>
              )}
            </button>

            {showFilterDropdown && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowFilterDropdown(false)} />
                <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-xl border border-ink/5 z-20 overflow-hidden animate-in fade-in slide-in-from-top-2">
                  <div className="p-4 border-b border-ink/5 flex items-center justify-between">
                    <h4 className="font-semibold text-sm text-ink">Filter Users</h4>
                    {(statusFilters.size > 0 || roleFilters.size > 0) && (
                      <button
                        onClick={() => { setStatusFilters(new Set()); setRoleFilters(new Set()); }}
                        className="text-xs text-ink-4 hover:text-ink transition-colors font-mono uppercase tracking-wider"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  <div className="p-4 space-y-5 max-h-[400px] overflow-y-auto">
                    {/* Status Section */}
                    <div>
                      <h5 className="text-xs font-mono uppercase tracking-widest text-ink-4 mb-3">Status</h5>
                      <div className="space-y-2.5">
                        {['active', 'pending', 'suspended', 'inactive'].map(status => (
                          <label key={status} className="flex items-center gap-3 cursor-pointer group">
                            <input
                              type="checkbox"
                              className="hidden"
                              checked={statusFilters.has(status)}
                              onChange={() => toggleFilter(setStatusFilters, status)}
                            />
                            <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${statusFilters.has(status) ? 'bg-olive border-olive' : 'border-ink-4/30 group-hover:border-olive/50'}`}>
                              {statusFilters.has(status) && <Check className="w-3 h-3 text-white" />}
                            </div>
                            <span className="text-sm text-ink-3 capitalize">{status}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Roles Section */}
                    <div>
                      <h5 className="text-xs font-mono uppercase tracking-widest text-ink-4 mb-3">Roles</h5>
                      <div className="space-y-2.5">
                        {availableRoles.map(role => {
                          const isChecked = Array.from(roleFilters).some(rf => rf.toLowerCase() === role.name.toLowerCase());
                          return (
                            <label key={role.id} className="flex items-center gap-3 cursor-pointer group">
                              <input
                                type="checkbox"
                                className="hidden"
                                checked={isChecked}
                                onChange={() => toggleFilter(setRoleFilters, role.name.toLowerCase())}
                              />
                              <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${isChecked ? 'bg-olive border-olive' : 'border-ink-4/30 group-hover:border-olive/50'}`}>
                                {isChecked && <Check className="w-3 h-3 text-white" />}
                              </div>
                              <span className="text-sm text-ink-3 capitalize">{role.name.replace('_', ' ')}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
        {/* Search */}
        <div className="relative w-[280px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-4 pointer-events-none" />
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field w-full pl-9 text-sm"
          />
        </div>
      </div>

      {/* Active Filters Bar */}
      {(statusFilters.size > 0 || roleFilters.size > 0) && activeTab === 'users' && (
        <div className="flex items-center flex-wrap gap-2 mb-4 bg-olive/5 dark:bg-olive/10 border border-olive/20 rounded-xl px-3.5 py-2">
          <span className="text-[11px] font-mono text-ink-4 uppercase tracking-wider font-semibold">Active filters:</span>
          {Array.from(roleFilters).map(r => (
            <span key={r} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-medium bg-olive/15 text-olive dark:text-olive-light border border-olive/30">
              Role: <span className="font-semibold capitalize">{r}</span>
              <button
                onClick={() => {
                  const next = new Set(roleFilters);
                  next.delete(r);
                  setRoleFilters(next);
                  if (next.size === 0 && roleParam) {
                    router.replace('/dashboard/admin/users', { scroll: false });
                  }
                }}
                className="hover:text-rose-500 transition-colors ml-0.5 cursor-pointer"
                title="Remove filter"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
          {Array.from(statusFilters).map(s => (
            <span key={s} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-medium bg-stone/20 dark:bg-stone/10 text-ink dark:text-white border border-stone/30">
              Status: <span className="font-semibold capitalize">{s}</span>
              <button
                onClick={() => {
                  const next = new Set(statusFilters);
                  next.delete(s);
                  setStatusFilters(next);
                  if (next.size === 0 && statusParam) {
                    router.replace('/dashboard/admin/users', { scroll: false });
                  }
                }}
                className="hover:text-rose-500 transition-colors ml-0.5 cursor-pointer"
                title="Remove filter"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
          <button
            onClick={() => {
              setStatusFilters(new Set());
              setRoleFilters(new Set());
              router.replace('/dashboard/admin/users', { scroll: false });
            }}
            className="text-xs font-mono text-ink-4 hover:text-ink dark:hover:text-white underline ml-1 cursor-pointer"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Table */}
      <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 shadow-sm overflow-hidden">
        {activeTab === 'users' && (
          <>
            <div className="overflow-x-auto w-full">
              <table className="w-full min-w-[1100px] text-sm">
                <thead>
                  <tr className="border-b border-stone/60 dark:border-stone/20 bg-fog dark:bg-[#22282C]">
                    <th className="text-left px-5 py-3 font-mono text-[10px] uppercase tracking-wider text-ink-4">User</th>
                    <th className="text-left px-5 py-3 font-mono text-[10px] uppercase tracking-wider text-ink-4">Contact</th>
                    <th className="text-left px-5 py-3 font-mono text-[10px] uppercase tracking-wider text-ink-4">Department</th>
                    <th className="text-left px-5 py-3 font-mono text-[10px] uppercase tracking-wider text-ink-4">Roles</th>
                    <th className="text-left px-5 py-3 font-mono text-[10px] uppercase tracking-wider text-ink-4">Status</th>
                    <th className="text-left px-5 py-3 font-mono text-[10px] uppercase tracking-wider text-ink-4">Compliance</th>
                    <th className="px-5 py-3 text-right font-mono text-[10px] uppercase tracking-wider text-ink-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                      <tr key={i} className="border-b border-stone/30">
                        <td className="px-5 py-4"><div className="h-4 bg-stone/40 rounded animate-pulse w-32" /></td>
                        <td className="px-5 py-4"><div className="h-4 bg-stone/40 rounded animate-pulse w-40" /></td>
                        <td className="px-5 py-4"><div className="h-4 bg-stone/40 rounded animate-pulse w-24" /></td>
                        <td className="px-5 py-4"><div className="h-4 bg-stone/40 rounded animate-pulse w-24" /></td>
                        <td className="px-5 py-4"><div className="h-4 bg-stone/40 rounded animate-pulse w-16" /></td>
                        <td className="px-5 py-4"><div className="h-4 bg-stone/40 rounded animate-pulse w-24" /></td>
                        <td className="px-5 py-4" />
                      </tr>
                    ))
                  ) : paginated.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-16 text-center">
                        <UserIcon className="w-8 h-8 text-stone mx-auto mb-3" />
                        <p className="font-mono text-xs uppercase tracking-wider text-ink-4">
                          {search || statusFilters.size > 0 || roleFilters.size > 0 ? 'No users match your search' : 'No users found'}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    paginated.map((u, idx) => {
                      const fullName = [u.first_name, u.last_name].filter(Boolean).join(' ') || 'Unnamed User';
                      const initials = (u.first_name?.[0] || '') + (u.last_name?.[0] || '');
                      return (
                        <tr key={u.id}
                          className={`border-b border-stone/30 last:border-0 hover:bg-fog/50 transition-colors ${idx % 2 === 0 ? '' : 'bg-fog/20'}`}
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-slate-light/20 flex items-center justify-center text-slate-dark font-mono text-xs font-medium shrink-0">
                                {initials || '?'}
                              </div>
                              <div>
                                <div className="font-body font-medium text-ink truncate max-w-[150px]">{fullName}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-ink-4 text-xs font-mono max-w-[220px] truncate">
                            {u.email}
                          </td>
                          <td className="px-5 py-4">
                            {u.department ? (
                              <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-medium bg-purple-50 text-purple-700 border border-purple-200/80 uppercase tracking-wider inline-block truncate max-w-[160px]">
                                {u.department}
                              </span>
                            ) : (
                              <span className="text-ink-4 text-xs font-mono italic">—</span>
                            )}
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex flex-wrap gap-1">
                              {u.roles?.length > 0 ? (
                                u.roles.map(r => (
                                  <span key={r.id} className="badge badge-invited capitalize">{r.name}</span>
                                ))
                              ) : (
                                <span className="badge badge-invited text-stone">None</span>
                              )}
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            {getStatusBadge(u.status)}
                          </td>
                          <td className="px-5 py-4">
                            {(() => {
                              const comp = complianceMap[u.id];
                              if (!comp || comp.total_assigned === 0) {
                                return (
                                  <button
                                    onClick={() => setComplianceDrawerUser(u)}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono bg-fog/80 hover:bg-fog text-ink-4 border border-stone/60 transition-all"
                                    title="View compliance details"
                                  >
                                    <FileText className="w-3 h-3 text-ink-4" />
                                    <span>0 Assigned</span>
                                  </button>
                                );
                              }
                              const isFull = comp.compliance_rate === 100;
                              const isMedium = comp.compliance_rate >= 60 && comp.compliance_rate < 100;
                              const colorStyle = isFull
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80 hover:bg-emerald-100/70'
                                : isMedium
                                  ? 'bg-amber-50 text-amber-700 border-amber-200/80 hover:bg-amber-100/70'
                                  : 'bg-rose-50 text-rose-700 border-rose-200/80 hover:bg-rose-100/70';
                              return (
                                <button
                                  onClick={() => setComplianceDrawerUser(u)}
                                  className={`group inline-flex items-center gap-2 px-2.5 py-1 rounded-full border text-[11px] font-mono font-medium transition-all shadow-2xs ${colorStyle}`}
                                  title="Click to view policy compliance details"
                                >
                                  <div className="flex items-center gap-1">
                                    {isFull ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <Clock className="w-3 h-3" />}
                                    <span className="font-semibold">{comp.compliance_rate}%</span>
                                  </div>
                                  <span className="opacity-75 text-[10px]">({comp.total_signed}/{comp.total_assigned})</span>
                                </button>
                              );
                            })()}
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-1">
                              <button onClick={() => setComplianceDrawerUser(u)}
                                className="btn-ghost h-8 w-8 px-0 rounded-lg flex items-center justify-center text-ink-4 hover:text-ink"
                                title="View policy compliance"
                              >
                                <FileText className="w-3.5 h-3.5" />
                              </button>
                              {authUser.permissions.includes('edit_user') && (
                                <Link href={`/dashboard/admin/users/${u.id}`}
                                  className="btn-ghost h-8 w-8 px-0 rounded-lg flex items-center justify-center text-ink-4 hover:text-ink"
                                  title="Edit user"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </Link>
                              )}
                              {authUser.permissions.includes('edit_user') && (
                                <button onClick={() => {
                                  setEmailTargetUser({ id: u.id, name: fullName, email: u.email });
                                  setShowEmailModal(true);
                                }}
                                  className="btn-ghost h-8 w-8 px-0 rounded-lg flex items-center justify-center text-ink-4 hover:text-ink"
                                  title="Send email"
                                >
                                  <Mail className="w-3.5 h-3.5" />
                                </button>
                              )}
                              {authUser.permissions.includes('suspend_user') && u.email !== authUser.email && u.status !== 'suspended' && (
                                <button onClick={() => handleDelete(u.id, fullName)}
                                  disabled={deletingId === u.id}
                                  className="btn-destructive h-8 w-8 px-0 rounded-lg flex items-center justify-center disabled:opacity-40"
                                  title="Suspend user"
                                >
                                  {deletingId === u.id
                                    ? <span className="w-3.5 h-3.5 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                                    : <Trash2 className="w-3.5 h-3.5" />}
                                </button>
                              )}
                              {authUser.permissions.includes('force_delete_user') && u.email !== authUser.email && u.status === 'suspended' && (
                                <button onClick={() => handleForceDelete(u.id, fullName)}
                                  disabled={forceDeletingId === u.id}
                                  className="btn-destructive h-8 px-2 rounded-lg flex items-center justify-center disabled:opacity-40 bg-red-600 hover:bg-red-700 text-white gap-2"
                                  title="Permanently delete user"
                                >
                                  {forceDeletingId === u.id
                                    ? <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    : <Trash2 className="w-3.5 h-3.5" />}
                                  <span className="text-xs font-medium">Force Delete</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination footer */}
            {!loading && filtered.length > 0 && (
              <div className="px-5 py-3 border-t border-stone/40 flex items-center justify-between bg-fog/30">
                <span className="font-mono text-[10px] uppercase tracking-wider text-ink-4">
                  {filtered.length} user{filtered.length !== 1 ? 's' : ''}
                  {(search || statusFilters.size > 0 || roleFilters.size > 0) && ' · filtered'}
                </span>
                <div className="flex items-center gap-1">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                    className="btn-ghost h-7 w-7 px-0 rounded flex items-center justify-center disabled:opacity-30"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                    <button key={p} onClick={() => setPage(p)}
                      className={`h-7 w-7 rounded font-mono text-[11px] flex items-center justify-center transition-colors ${p === page ? 'bg-slate-dark text-white' : 'text-ink-4 hover:bg-fog hover:text-ink'
                        }`}
                    >{p}</button>
                  ))}
                  <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                    className="btn-ghost h-7 w-7 px-0 rounded flex items-center justify-center disabled:opacity-30"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
        {/* End of Users Table */}

        {activeTab === 'invites' && (
          <>
            <div className="overflow-x-auto w-full">
              <table className="w-full min-w-[900px] text-sm">
                <thead>
                  <tr className="border-b border-stone/60 bg-fog">
                    <th className="text-left px-5 py-3 font-mono text-[10px] uppercase tracking-wider text-ink-4">Email</th>
                    <th className="text-left px-5 py-3 font-mono text-[10px] uppercase tracking-wider text-ink-4">Role</th>
                    <th className="text-left px-5 py-3 font-mono text-[10px] uppercase tracking-wider text-ink-4">Department</th>
                    <th className="text-left px-5 py-3 font-mono text-[10px] uppercase tracking-wider text-ink-4">Invited By</th>
                    <th className="text-left px-5 py-3 font-mono text-[10px] uppercase tracking-wider text-ink-4">Expires At</th>
                    <th className="px-5 py-3 text-right font-mono text-[10px] uppercase tracking-wider text-ink-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingInvites ? (
                    Array.from({ length: 4 }).map((_, i) => (
                      <tr key={i} className="border-b border-stone/30">
                        <td className="px-5 py-4"><div className="h-4 bg-stone/40 rounded animate-pulse w-32" /></td>
                        <td className="px-5 py-4"><div className="h-4 bg-stone/40 rounded animate-pulse w-24" /></td>
                        <td className="px-5 py-4"><div className="h-4 bg-stone/40 rounded animate-pulse w-24" /></td>
                        <td className="px-5 py-4"><div className="h-4 bg-stone/40 rounded animate-pulse w-24" /></td>
                        <td className="px-5 py-4"><div className="h-4 bg-stone/40 rounded animate-pulse w-16" /></td>
                        <td className="px-5 py-4" />
                      </tr>
                    ))
                  ) : paginatedInvites.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-16 text-center">
                        <Mail className="w-8 h-8 text-stone mx-auto mb-3" />
                        <p className="font-mono text-xs uppercase tracking-wider text-ink-4">
                          {search ? 'No invites match your search' : 'No pending invites found'}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    paginatedInvites.map(i => (
                      <tr key={i.id} className="border-b border-stone/30 hover:bg-fog/30 transition-colors group">
                        <td className="px-5 py-4">
                          <div className="font-medium text-ink flex items-center gap-2">
                            {i.email}
                            {i.accepted_at && <span className="badge badge-active text-[10px] py-0.5 px-1.5">Accepted</span>}
                          </div>
                          <div className="text-xs text-ink-4 mt-0.5">
                            Created: {new Date(i.created_at).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className="font-mono text-xs text-ink-3 uppercase tracking-wider bg-stone/30 px-2 py-1 rounded">
                            {i.role}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          {i.department ? (
                            <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-medium bg-purple-50 text-purple-700 border border-purple-200/80 uppercase tracking-wider inline-block truncate max-w-[160px]">
                              {i.department}
                            </span>
                          ) : (
                            <span className="text-ink-4 text-xs font-mono italic">—</span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-xs text-ink-3">
                          {i.inviter_first_name} {i.inviter_last_name}
                        </td>
                        <td className="px-5 py-4">
                          <span className={`text-xs ${new Date(i.expires_at) < new Date() ? 'text-red-500 font-medium' : 'text-ink-4'}`}>
                            {new Date(i.expires_at).toLocaleDateString()}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            {!i.accepted_at && authUser.permissions.includes('revoke_invitation') && (
                              <button onClick={() => handleDeleteInvite(i.id, i.email)}
                                className="btn-ghost h-8 w-8 px-0 rounded-lg flex items-center justify-center text-red-600 hover:bg-red-50"
                                title="Revoke Invite"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination footer */}
            {!loadingInvites && filteredInvites.length > 0 && (
              <div className="px-5 py-3 border-t border-stone/40 flex items-center justify-between bg-fog/30">
                <span className="font-mono text-[10px] uppercase tracking-wider text-ink-4">
                  {filteredInvites.length} invite{filteredInvites.length !== 1 ? 's' : ''}
                  {search && ' · filtered'}
                </span>
                <div className="flex items-center gap-1">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                    className="btn-ghost h-7 w-7 px-0 rounded flex items-center justify-center disabled:opacity-30"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  {Array.from({ length: totalInvitePages }, (_, i) => i + 1).map(p => (
                    <button key={p} onClick={() => setPage(p)}
                      className={`h-7 w-7 rounded font-mono text-[11px] flex items-center justify-center transition-colors ${p === page ? 'bg-slate-dark text-white' : 'text-ink-4 hover:bg-fog hover:text-ink'
                        }`}
                    >{p}</button>
                  ))}
                  <button onClick={() => setPage(p => Math.min(totalInvitePages, p + 1))} disabled={page === totalInvitePages}
                    className="btn-ghost h-7 w-7 px-0 rounded flex items-center justify-center disabled:opacity-30"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Invite Modal Overlay */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-dark/40 backdrop-blur-[2px] transition-opacity"
            onClick={() => !sendingInvite && setShowInviteModal(false)}
          />
          <div className="relative bg-white dark:bg-ink-2 rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col border border-stone/30">
            <div className="px-6 py-4 border-b border-stone/30 flex items-center justify-between bg-off-white dark:bg-ink shrink-0">
              <div>
                <h2 className="font-body text-lg font-medium text-ink dark:text-off-white">Invite New User</h2>
                <p className="font-mono text-[11px] text-ink-4 mt-0.5">Send a secure registration link with pre-assigned roles and policies</p>
              </div>
              <button
                onClick={() => setShowInviteModal(false)}
                disabled={sendingInvite}
                className="text-ink-4 hover:text-ink transition-colors disabled:opacity-50 p-1 rounded-md hover:bg-fog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column: Profile & Contact */}
              <div className="space-y-5">
                <div className="border-b border-stone/30 pb-2">
                  <h3 className="font-mono text-xs font-semibold text-slate-dark uppercase tracking-wider">1. Employee &amp; Position</h3>
                </div>
                <div>
                  <label className="input-label">Email Address <span className="text-red-500">*</span></label>
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={e => setInviteEmail(e.target.value)}
                    placeholder="colleague@example.com"
                    className="input-field w-full text-sm"
                    disabled={sendingInvite}
                  />
                </div>
                <div>
                  <label className="input-label">Job Title</label>
                  <input
                    type="text"
                    value={inviteJobTitle}
                    onChange={e => setInviteJobTitle(e.target.value)}
                    placeholder="e.g. Senior Product Manager"
                    className="input-field w-full text-sm"
                    disabled={sendingInvite}
                  />
                </div>

                <div>
                  <label className="input-label">Department</label>
                  <div className="relative" ref={inviteDeptRef}>
                    <div className="flex">
                      <div
                        onClick={() => !sendingInvite && setInviteDeptDropOpen(o => !o)}
                        className="flex-1 min-w-0 flex items-center justify-between bg-white border border-r-0 border-stone/60 rounded-l-lg px-3 py-2 text-sm text-ink cursor-pointer hover:border-slate-dark transition-all"
                      >
                        <span className="truncate font-mono text-xs">{inviteDepartment || '— Select Department —'}</span>
                        <ChevronDown className="w-3.5 h-3.5 text-ink-4 shrink-0 ml-1" />
                      </div>
                      <button
                        type="button"
                        disabled={sendingInvite}
                        onClick={() => { setAddingInviteDept(true); setInviteDeptDropOpen(false); }}
                        className="shrink-0 w-9 bg-slate-dark hover:bg-ink text-white border border-slate-dark rounded-r-lg flex items-center justify-center transition-colors disabled:opacity-50"
                        title="Create new department on the fly"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    {inviteDeptDropOpen && (
                      <div className="absolute top-full left-0 right-0 z-50 bg-white border border-stone/60 rounded-lg shadow-xl mt-1 overflow-hidden">
                        <div className="p-2 border-b border-stone/30">
                          <div className="relative">
                            <Search className="w-3.5 h-3.5 text-ink-4 absolute left-2.5 top-1/2 -translate-y-1/2" />
                            <input
                              autoFocus
                              type="text"
                              value={inviteDeptSearch}
                              onChange={e => setInviteDeptSearch(e.target.value)}
                              placeholder="Search departments..."
                              className="w-full pl-7 pr-3 py-1.5 text-xs font-mono outline-none bg-fog/50 rounded border border-stone/40"
                            />
                          </div>
                        </div>
                        <div className="max-h-44 overflow-y-auto py-1">
                          {filteredInviteDepts.length === 0 ? (
                            <div className="px-3 py-4 text-center">
                              <p className="font-mono text-[10px] text-ink-4">No matching departments</p>
                              <button
                                type="button"
                                onClick={() => { setAddingInviteDept(true); setInviteDeptDropOpen(false); setNewInviteDeptName(inviteDeptSearch); }}
                                className="mt-1.5 text-[10px] font-mono text-slate-dark hover:underline flex items-center gap-1 mx-auto"
                              >
                                <Plus className="w-3 h-3" /> Create "{inviteDeptSearch}"
                              </button>
                            </div>
                          ) : (
                            filteredInviteDepts.map(d => (
                              <button
                                key={d}
                                type="button"
                                onClick={() => { setInviteDepartment(d); setInviteDeptDropOpen(false); setInviteDeptSearch(''); }}
                                className={`w-full text-left px-3 py-2 text-xs font-mono hover:bg-fog transition-colors flex items-center gap-2 ${inviteDepartment === d ? 'text-slate-dark font-semibold bg-slate-dark/5' : 'text-ink'
                                  }`}
                              >
                                <Tag className="w-3 h-3 text-ink-4" />{d}
                                {inviteDepartment === d && <CheckCircle2 className="w-3 h-3 text-slate-dark ml-auto" />}
                              </button>
                            ))
                          )}
                        </div>
                        <div className="border-t border-stone/30 p-2">
                          <button
                            type="button"
                            onClick={() => { setAddingInviteDept(true); setInviteDeptDropOpen(false); }}
                            className="w-full flex items-center gap-2 px-2 py-1.5 text-[10px] font-mono text-slate-dark hover:bg-fog rounded transition-colors uppercase tracking-wider"
                          >
                            <Plus className="w-3.5 h-3.5" /> Create New Department
                          </button>
                        </div>
                      </div>
                    )}

                    {addingInviteDept && (
                      <div className="absolute top-full left-0 right-0 z-50 bg-white border border-slate-dark/30 rounded-lg shadow-xl mt-1 p-3 space-y-2">
                        <p className="font-mono text-[10px] uppercase tracking-wider text-ink-4">New Department Name</p>
                        <input
                          autoFocus
                          type="text"
                          value={newInviteDeptName}
                          onChange={e => setNewInviteDeptName(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleCreateDepartment(newInviteDeptName, setInviteDepartment, setCreatingInviteDept, setAddingInviteDept, setNewInviteDeptName);
                            } else if (e.key === 'Escape') {
                              setAddingInviteDept(false);
                              setNewInviteDeptName('');
                            }
                          }}
                          placeholder="e.g. Finance & Accounting"
                          disabled={creatingInviteDept}
                          className="w-full bg-fog/40 border border-stone/60 rounded px-2.5 py-1.5 text-xs font-mono outline-none focus:border-slate-dark"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={creatingInviteDept || !newInviteDeptName.trim()}
                            onClick={() => handleCreateDepartment(newInviteDeptName, setInviteDepartment, setCreatingInviteDept, setAddingInviteDept, setNewInviteDeptName)}
                            className="flex-1 bg-slate-dark text-white text-[10px] font-mono py-1.5 rounded uppercase tracking-wider hover:bg-ink transition-colors disabled:opacity-50"
                          >
                            {creatingInviteDept ? 'Saving...' : 'Add Department'}
                          </button>
                          <button
                            type="button"
                            disabled={creatingInviteDept}
                            onClick={() => { setAddingInviteDept(false); setNewInviteDeptName(''); }}
                            className="px-3 py-1.5 bg-fog text-ink-4 hover:text-ink text-[10px] font-mono rounded transition-colors uppercase"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="input-label">Working Hours</label>
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                    <select
                      value={inviteWorkHoursStart}
                      onChange={e => setInviteWorkHoursStart(e.target.value)}
                      disabled={sendingInvite}
                      className="input-field w-full text-sm cursor-pointer"
                    >
                      {TIME_OPTIONS.map(t => (
                        <option key={t.value} value={t.value}>{t.label}</option>
                      ))}
                    </select>
                    <span className="text-xs font-mono text-ink-4 shrink-0 select-none">&mdash;</span>
                    <select
                      value={inviteWorkHoursEnd}
                      onChange={e => setInviteWorkHoursEnd(e.target.value)}
                      disabled={sendingInvite}
                      className="input-field w-full text-sm cursor-pointer"
                    >
                      {TIME_OPTIONS.map(t => (
                        <option key={t.value} value={t.value}>{t.label}</option>
                      ))}
                    </select>
                  </div>
                  <p className="mt-1 text-[11px] font-mono text-ink-4">Select start and end times for the daily schedule</p>
                </div>
              </div>

              {/* Right Column: Role & Policies */}
              <div className="space-y-5 lg:border-l lg:border-stone/30 lg:pl-6">
                <div className="border-b border-stone/30 pb-2">
                  <h3 className="font-mono text-xs font-semibold text-slate-dark uppercase tracking-wider">2. Access &amp; Compliance</h3>
                </div>
                <div>
                  <label className="input-label">Initial Role</label>
                  <select
                    value={inviteRole}
                    onChange={e => setInviteRole(e.target.value)}
                    className="input-field w-full text-sm cursor-pointer capitalize"
                    disabled={sendingInvite}
                  >
                    {availableRoles.map(role => (
                      <option key={role.id} value={role.name}>{role.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="input-label">Onboarding Profile</label>
                  <select
                    value={inviteProfileId}
                    onChange={e => setInviteProfileId(e.target.value)}
                    className="input-field w-full text-sm cursor-pointer"
                    disabled={sendingInvite}
                  >
                    <option value="">Default Onboarding</option>
                    {availableProfiles.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="input-label">Policy Groups</label>
                  <p className="mb-2.5 text-[11px] font-mono text-ink-4 leading-normal">Select the mandatory policy groups this user will need to sign and acknowledge during onboarding:</p>
                  <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-2 bg-fog/30 rounded-xl border border-stone/40">
                    {availablePolicyCategories.map(category => {
                      const checked = invitePolicyCategories.has(category);
                      return (
                        <button
                          type="button"
                          key={category}
                          onClick={() => togglePolicyCategory(category)}
                          disabled={sendingInvite}
                          className={`font-mono text-[11px] uppercase tracking-wider px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 disabled:opacity-50 ${checked
                            ? 'bg-slate-dark text-white border-slate-dark shadow-xs font-medium'
                            : 'bg-white text-ink-3 border-stone/60 hover:text-ink hover:border-slate'
                            }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5" />}
                          {category}
                        </button>
                      );
                    })}
                    {availablePolicyCategories.length === 0 && (
                      <p className="text-xs font-mono text-ink-4 italic py-2 px-1">No policy groups defined yet.</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="input-label">Assigned Calendars</label>
                  <p className="mb-2.5 text-[11px] font-mono text-ink-4 leading-normal">Select the team calendars to automatically subscribe this user to upon registration:</p>
                  <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-2 bg-fog/30 dark:bg-ink/30 rounded-xl border border-stone/40">
                    {availableCalendars.map(cal => {
                      const checked = inviteCalendarIds.has(cal.id);
                      return (
                        <button
                          type="button"
                          key={cal.id}
                          onClick={() => toggleInviteCalendar(cal.id)}
                          disabled={sendingInvite}
                          className={`font-mono text-[11px] uppercase tracking-wider px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 disabled:opacity-50 ${checked
                            ? 'bg-slate-dark dark:bg-slate-dark/80 text-white border-slate-dark shadow-xs font-medium'
                            : 'bg-white dark:bg-ink-2 text-ink-3 dark:text-ink-4 border-stone/60 dark:border-stone/20 hover:text-ink hover:border-slate'
                            }`}
                        >
                          <span className="w-2 h-2 rounded-full mr-1" style={{ backgroundColor: cal.color || '#10b981' }} />
                          {checked && <Check className="w-3.5 h-3.5" />}
                          {cal.name}
                        </button>
                      );
                    })}
                    {availableCalendars.length === 0 && (
                      <p className="text-xs font-mono text-ink-4 italic py-2 px-1">No team calendars available yet.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-stone/30 bg-off-white dark:bg-ink flex justify-end gap-3 shrink-0">
              <button
                onClick={() => setShowInviteModal(false)}
                disabled={sendingInvite}
                className="btn-ghost text-sm disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSendInvite}
                disabled={sendingInvite || !inviteEmail.trim()}
                className="btn-primary text-sm gap-2 disabled:opacity-50 px-6"
              >
                {sendingInvite ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Send className="w-4 h-4" />}
                {sendingInvite ? 'Sending Invitation...' : 'Send Invitation'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create New User Modal Overlay */}
      {showNewUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-dark/40 backdrop-blur-[2px] transition-opacity"
            onClick={() => !savingUser && setShowNewUserModal(false)}
          />
          <div className="relative bg-white dark:bg-ink-2 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col border border-stone/30">
            <div className="px-6 py-4 border-b border-stone/30 flex items-center justify-between bg-off-white dark:bg-ink shrink-0">
              <h2 className="font-body text-lg font-medium text-ink dark:text-off-white">Create New User</h2>
              <button
                onClick={() => setShowNewUserModal(false)}
                disabled={savingUser}
                className="text-ink-4 hover:text-ink transition-colors disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-6">
              <div>
                <h3 className="input-label mb-4">User Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="input-label text-xs">First Name</label>
                    <input
                      type="text"
                      value={newFirstName}
                      onChange={e => setNewFirstName(e.target.value)}
                      placeholder="John"
                      className="input-field w-full text-sm"
                      disabled={savingUser}
                    />
                  </div>
                  <div>
                    <label className="input-label text-xs">Last Name</label>
                    <input
                      type="text"
                      value={newLastName}
                      onChange={e => setNewLastName(e.target.value)}
                      placeholder="Doe"
                      className="input-field w-full text-sm"
                      disabled={savingUser}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="input-label text-xs">Email Address *</label>
                    <input
                      type="email"
                      value={newEmail}
                      onChange={e => setNewEmail(e.target.value)}
                      placeholder="john@example.com"
                      className="input-field w-full text-sm"
                      disabled={savingUser}
                    />
                  </div>
                  <div>
                    <label className="input-label text-xs">Job Title</label>
                    <input
                      type="text"
                      value={newJobTitle}
                      onChange={e => setNewJobTitle(e.target.value)}
                      placeholder="e.g. Designer"
                      className="input-field w-full text-sm"
                      disabled={savingUser}
                    />
                  </div>
                  <div>
                    <label className="input-label text-xs">Department</label>
                    <div className="relative" ref={userDeptRef}>
                      <div className="flex">
                        <div
                          onClick={() => !savingUser && setUserDeptDropOpen(o => !o)}
                          className="flex-1 min-w-0 flex items-center justify-between bg-white border border-r-0 border-stone/60 rounded-l-lg px-3 py-2 text-sm text-ink cursor-pointer hover:border-slate-dark transition-all"
                        >
                          <span className="truncate font-mono text-xs">{newDepartment || '— Select Department —'}</span>
                          <ChevronDown className="w-3.5 h-3.5 text-ink-4 shrink-0 ml-1" />
                        </div>
                        <button
                          type="button"
                          disabled={savingUser}
                          onClick={() => { setAddingUserDept(true); setUserDeptDropOpen(false); }}
                          className="shrink-0 w-9 bg-slate-dark hover:bg-ink text-white border border-slate-dark rounded-r-lg flex items-center justify-center transition-colors disabled:opacity-50"
                          title="Create new department on the fly"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      {userDeptDropOpen && (
                        <div className="absolute top-full left-0 right-0 z-50 bg-white border border-stone/60 rounded-lg shadow-xl mt-1 overflow-hidden">
                          <div className="p-2 border-b border-stone/30">
                            <div className="relative">
                              <Search className="w-3.5 h-3.5 text-ink-4 absolute left-2.5 top-1/2 -translate-y-1/2" />
                              <input
                                autoFocus
                                type="text"
                                value={userDeptSearch}
                                onChange={e => setUserDeptSearch(e.target.value)}
                                placeholder="Search departments..."
                                className="w-full pl-7 pr-3 py-1.5 text-xs font-mono outline-none bg-fog/50 rounded border border-stone/40"
                              />
                            </div>
                          </div>
                          <div className="max-h-44 overflow-y-auto py-1">
                            {filteredUserDepts.length === 0 ? (
                              <div className="px-3 py-4 text-center">
                                <p className="font-mono text-[10px] text-ink-4">No matching departments</p>
                                <button
                                  type="button"
                                  onClick={() => { setAddingUserDept(true); setUserDeptDropOpen(false); setNewUserDeptName(userDeptSearch); }}
                                  className="mt-1.5 text-[10px] font-mono text-slate-dark hover:underline flex items-center gap-1 mx-auto"
                                >
                                  <Plus className="w-3 h-3" /> Create "{userDeptSearch}"
                                </button>
                              </div>
                            ) : (
                              filteredUserDepts.map(d => (
                                <button
                                  key={d}
                                  type="button"
                                  onClick={() => { setNewDepartment(d); setUserDeptDropOpen(false); setUserDeptSearch(''); }}
                                  className={`w-full text-left px-3 py-2 text-xs font-mono hover:bg-fog transition-colors flex items-center gap-2 ${newDepartment === d ? 'text-slate-dark font-semibold bg-slate-dark/5' : 'text-ink'
                                    }`}
                                >
                                  <Tag className="w-3 h-3 text-ink-4" />{d}
                                  {newDepartment === d && <CheckCircle2 className="w-3 h-3 text-slate-dark ml-auto" />}
                                </button>
                              ))
                            )}
                          </div>
                          <div className="border-t border-stone/30 p-2">
                            <button
                              type="button"
                              onClick={() => { setAddingUserDept(true); setUserDeptDropOpen(false); }}
                              className="w-full flex items-center gap-2 px-2 py-1.5 text-[10px] font-mono text-slate-dark hover:bg-fog rounded transition-colors uppercase tracking-wider"
                            >
                              <Plus className="w-3.5 h-3.5" /> Create New Department
                            </button>
                          </div>
                        </div>
                      )}

                      {addingUserDept && (
                        <div className="absolute top-full left-0 right-0 z-50 bg-white border border-slate-dark/30 rounded-lg shadow-xl mt-1 p-3 space-y-2">
                          <p className="font-mono text-[10px] uppercase tracking-wider text-ink-4">New Department Name</p>
                          <input
                            autoFocus
                            type="text"
                            value={newUserDeptName}
                            onChange={e => setNewUserDeptName(e.target.value)}
                            onKeyDown={e => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleCreateDepartment(newUserDeptName, setNewDepartment, setCreatingUserDept, setAddingUserDept, setNewUserDeptName);
                              } else if (e.key === 'Escape') {
                                setAddingUserDept(false);
                                setNewUserDeptName('');
                              }
                            }}
                            placeholder="e.g. Operations"
                            disabled={creatingUserDept}
                            className="w-full bg-fog/40 border border-stone/60 rounded px-2.5 py-1.5 text-xs font-mono outline-none focus:border-slate-dark"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              disabled={creatingUserDept || !newUserDeptName.trim()}
                              onClick={() => handleCreateDepartment(newUserDeptName, setNewDepartment, setCreatingUserDept, setAddingUserDept, setNewUserDeptName)}
                              className="flex-1 bg-slate-dark text-white text-[10px] font-mono py-1.5 rounded uppercase tracking-wider hover:bg-ink transition-colors disabled:opacity-50"
                            >
                              {creatingUserDept ? 'Saving...' : 'Add Department'}
                            </button>
                            <button
                              type="button"
                              disabled={creatingUserDept}
                              onClick={() => { setAddingUserDept(false); setNewUserDeptName(''); }}
                              className="px-3 py-1.5 bg-fog text-ink-4 hover:text-ink text-[10px] font-mono rounded transition-colors uppercase"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="input-label text-xs">Working Hours</label>
                    <input
                      type="text"
                      value={newWorkingHours}
                      onChange={e => setNewWorkingHours(e.target.value)}
                      placeholder="e.g. 9:00 AM - 5:00 PM"
                      className="input-field w-full text-sm"
                      disabled={savingUser}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="input-label text-xs">Initial Status</label>
                    <select
                      value={newStatus}
                      onChange={e => setNewStatus(e.target.value)}
                      className="input-field w-full text-sm cursor-pointer capitalize"
                      disabled={savingUser}
                    >
                      <option value="active">Active</option>
                      <option value="pending">Pending</option>
                      <option value="suspended">Suspended</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="border-t border-stone/30 pt-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="input-label mb-0">Role Assignment</h3>
                  <p className="font-mono text-[10px] text-ink-4 uppercase tracking-wider">
                    {newSelectedRoles.size} selected
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {availableRoles.map(role => {
                    const checked = newSelectedRoles.has(role.id);
                    return (
                      <label
                        key={role.id}
                        className="flex items-center gap-3 cursor-pointer group px-3 py-2.5 rounded-lg hover:bg-fog transition-colors border border-stone/30 hover:border-stone/60"
                      >
                        <div
                          className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${checked ? 'bg-olive border-olive' : 'border-stone group-hover:border-slate-light'
                            }`}
                        >
                          {checked && <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />}
                        </div>
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={checked}
                          onChange={() => toggleNewRole(role.id)}
                          disabled={savingUser}
                        />
                        <div className="font-body text-sm font-medium text-ink capitalize truncate">
                          {role.name}
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-stone/30 bg-off-white dark:bg-ink flex justify-end gap-3 shrink-0">
              <button
                onClick={() => setShowNewUserModal(false)}
                disabled={savingUser}
                className="btn-ghost text-sm disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateUser}
                disabled={savingUser || !newEmail.trim()}
                className="btn-primary text-sm gap-2 disabled:opacity-50"
              >
                {savingUser ? <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                {savingUser ? 'Creating...' : 'Create User'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Send Email Modal Overlay */}
      {showEmailModal && emailTargetUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-dark/40 backdrop-blur-[2px] transition-opacity"
            onClick={() => !sendingEmail && setShowEmailModal(false)}
          />
          <div className="relative bg-white dark:bg-ink-2 rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col border border-stone/30">
            <div className="px-6 py-4 border-b border-stone/30 flex items-center justify-between bg-off-white dark:bg-ink shrink-0">
              <h2 className="font-body text-lg font-medium text-ink dark:text-off-white">Send Email</h2>
              <button
                onClick={() => setShowEmailModal(false)}
                disabled={sendingEmail}
                className="text-ink-4 hover:text-ink transition-colors disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="input-label text-xs">To</label>
                <div className="px-3 py-2 bg-fog/30 rounded border border-stone/40 text-sm font-medium text-ink-3">
                  {emailTargetUser.name} ({emailTargetUser.email})
                </div>
              </div>
              <div>
                <label className="input-label text-xs">Subject *</label>
                <input
                  type="text"
                  value={emailSubject}
                  onChange={e => setEmailSubject(e.target.value)}
                  placeholder="Enter email subject"
                  className="input-field w-full text-sm"
                  disabled={sendingEmail}
                />
              </div>
              <div>
                <label className="input-label text-xs">Message *</label>
                <textarea
                  value={emailMessage}
                  onChange={e => setEmailMessage(e.target.value)}
                  placeholder="Type your message here..."
                  className="input-field w-full text-sm min-h-[300px] resize-y"
                  disabled={sendingEmail}
                />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-stone/30 bg-off-white dark:bg-ink flex justify-end gap-3 shrink-0">
              <button
                onClick={() => setShowEmailModal(false)}
                disabled={sendingEmail}
                className="btn-ghost text-sm disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSendCustomEmail}
                disabled={sendingEmail || !emailSubject.trim() || !emailMessage.trim()}
                className="btn-primary text-sm gap-2 disabled:opacity-50 bg-olive hover:bg-olive-dark text-white"
              >
                {sendingEmail ? <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                {sendingEmail ? 'Sending...' : 'Send Message'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ComplianceDrawer
        user={complianceDrawerUser}
        compliance={complianceDrawerUser ? complianceMap[complianceDrawerUser.id] : undefined}
        onClose={() => setComplianceDrawerUser(null)}
      />
    </div>
  );
}

export default function UsersPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-off-white flex items-center justify-center">
          <div className="font-mono text-xs uppercase tracking-widest text-ink-4 animate-pulse">Loading users...</div>
        </div>
      }
    >
      <UsersContent />
    </Suspense>
  );
}
