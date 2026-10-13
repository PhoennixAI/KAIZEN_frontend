'use client';

import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import {
  Plus, Search, Trash2, Pencil, ChevronLeft, ChevronRight,
  Layers, Video, Save, X
} from 'lucide-react';
import { toast } from '@/lib/toast';
import { useAuthUser } from './useAuthUser';

interface OnboardingProfile {
  id: string;
  name: string;
  description: string | null;
  video_link: string | null;
  created_at: string;
}

const PAGE_SIZE = 8;
const apiBase = (typeof window !== 'undefined' ? '/api' : (process.env.NEXT_PRIVATE_API_URL || 'http://localhost:3002/api')).replace(/\/$/, '');

function OnboardingProfileModal({
  isOpen, onClose, profileId, token, onSave
}: {
  isOpen: boolean; onClose: () => void; profileId: string | null; token: string; onSave: () => void;
}) {
  const isNew = profileId === 'new';
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    video_link: '',
    handbook_link: '',
    meet_team_link: '',
    it_support_email: '',
    working_hours_start: '',
    working_hours_end: '',
    workspace_info_text: '',
    your_day_info_text: '',
    notifications_info_text: '',
    connect_info_text: ''
  });

  useEffect(() => {
    if (!isOpen) return;
    if (isNew) {
      setFormData({
        name: '', description: '', video_link: '', handbook_link: '',
        meet_team_link: '', it_support_email: '', working_hours_start: '', working_hours_end: '',
        workspace_info_text: '', your_day_info_text: '',
        notifications_info_text: '', connect_info_text: ''
      });
      return;
    }

    if (profileId && token) {
      setLoading(true);
      axios.get(`${apiBase}/onboarding/${profileId}`, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => {
          if (res.data?.success) {
            const data = res.data.data;
            const wh = data.working_hours || '';
            let start = '', end = '';
            if (wh.includes('-')) {
              [start, end] = wh.split('-').map((s: string) => s.trim());
            }
            setFormData({
              name: data.name || '',
              description: data.description || '',
              video_link: data.video_link || '',
              handbook_link: data.handbook_link || '',
              meet_team_link: data.meet_team_link || '',
              it_support_email: data.it_support_email || '',
              working_hours_start: start,
              working_hours_end: end,
              workspace_info_text: data.workspace_info_text || '',
              your_day_info_text: data.your_day_info_text || '',
              notifications_info_text: data.notifications_info_text || '',
              connect_info_text: data.connect_info_text || ''
            });
          }
        })
        .catch(err => toast.error('Error loading profile', err.response?.data?.message || 'Failed to fetch details.'))
        .finally(() => setLoading(false));
    }
  }, [isOpen, profileId, token, isNew]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('Validation Error', 'Profile Name is required.');
      return;
    }

    setSaving(true);

    const payload = {
      ...formData,
      working_hours: formData.working_hours_start && formData.working_hours_end
        ? `${formData.working_hours_start} - ${formData.working_hours_end}`
        : ''
    };

    try {
      if (isNew) {
        await axios.post(`${apiBase}/onboarding`, payload, { headers: { Authorization: `Bearer ${token}` } });
        toast.success('Profile Created', `Onboarding profile "${formData.name}" has been created.`);
      } else {
        await axios.put(`${apiBase}/onboarding/${profileId}`, payload, { headers: { Authorization: `Bearer ${token}` } });
        toast.success('Profile Updated', `Onboarding profile "${formData.name}" updated successfully.`);
      }
      onSave();
    } catch (err: any) {
      toast.error('Operation Failed', err.response?.data?.message || 'Failed to save onboarding profile.');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-dark/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white dark:bg-ink-2 border-l border-stone/60 dark:border-stone/20 shadow-xl w-full max-w-md h-full flex flex-col overflow-hidden animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone/30 dark:border-stone/20 flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-display text-lg uppercase tracking-tight text-ink dark:text-off-white">
              {isNew ? 'Create Onboarding Profile' : 'Edit Onboarding Profile'}
            </h3>
            <p className="font-mono text-[11px] text-ink-4 uppercase tracking-wider">Configure onboarding guide & documentation links</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone/20 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          {loading ? (
            <div className="py-12 text-center font-mono text-xs text-ink-4 animate-pulse uppercase tracking-wider">
              Loading profile parameters...
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="input-label">Profile Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Standard Staff Onboarding"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="input-field w-full text-sm"
                  />
                </div>
                <div>
                  <label className="input-label">Video Intro Link</label>
                  <input
                    type="url"
                    placeholder="https://youtube.com/watch?v=..."
                    value={formData.video_link}
                    onChange={e => setFormData({ ...formData, video_link: e.target.value })}
                    className="input-field w-full text-sm font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="input-label">Short Description</label>
                <textarea
                  rows={2}
                  placeholder="Overview of this onboarding profile..."
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="input-field w-full text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-stone/20">
                <div>
                  <label className="input-label">Handbook Link</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={formData.handbook_link}
                    onChange={e => setFormData({ ...formData, handbook_link: e.target.value })}
                    className="input-field w-full text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="input-label">Meet Team Link</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={formData.meet_team_link}
                    onChange={e => setFormData({ ...formData, meet_team_link: e.target.value })}
                    className="input-field w-full text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="input-label">IT Support Email</label>
                  <input
                    type="email"
                    placeholder="support@company.com"
                    value={formData.it_support_email}
                    onChange={e => setFormData({ ...formData, it_support_email: e.target.value })}
                    className="input-field w-full text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="input-label">Working Hours</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="time"
                      value={formData.working_hours_start}
                      onChange={e => setFormData({ ...formData, working_hours_start: e.target.value })}
                      className="input-field w-full text-xs font-mono"
                    />
                    <span className="text-ink-4">-</span>
                    <input
                      type="time"
                      value={formData.working_hours_end}
                      onChange={e => setFormData({ ...formData, working_hours_end: e.target.value })}
                      className="input-field w-full text-xs font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-stone/20">
                <span className="font-mono text-xs uppercase tracking-wider text-ink-4 font-semibold block">Onboarding Cards Copy</span>
                <div>
                  <label className="input-label">Workspace Info</label>
                  <textarea
                    rows={2}
                    value={formData.workspace_info_text}
                    onChange={e => setFormData({ ...formData, workspace_info_text: e.target.value })}
                    className="input-field w-full text-xs"
                  />
                </div>
                <div>
                  <label className="input-label">Your Day Info</label>
                  <textarea
                    rows={2}
                    value={formData.your_day_info_text}
                    onChange={e => setFormData({ ...formData, your_day_info_text: e.target.value })}
                    className="input-field w-full text-xs"
                  />
                </div>
                <div>
                  <label className="input-label">Notifications Info</label>
                  <textarea
                    rows={2}
                    value={formData.notifications_info_text}
                    onChange={e => setFormData({ ...formData, notifications_info_text: e.target.value })}
                    className="input-field w-full text-xs"
                  />
                </div>
                <div>
                  <label className="input-label">Connect Info</label>
                  <textarea
                    rows={2}
                    value={formData.connect_info_text}
                    onChange={e => setFormData({ ...formData, connect_info_text: e.target.value })}
                    className="input-field w-full text-xs"
                  />
                </div>
              </div>
            </>
          )}

          {/* Footer actions */}
          <div className="pt-4 border-t border-stone/30 dark:border-stone/20 flex items-center justify-end gap-3 shrink-0">
            <button type="button" onClick={onClose} className="btn-secondary text-xs">
              Cancel
            </button>
            <button type="submit" disabled={saving || loading} className="btn-primary text-xs gap-2">
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving Profile...' : isNew ? 'Create Profile' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AdminOnboardingDashboard() {
  const user = useAuthUser('admin', 'view_onboarding');
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setToken(localStorage.getItem('kaizen_access_token'));
    }
  }, []);

  const [profiles, setProfiles] = useState<OnboardingProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);

  const fetchProfiles = () => {
    if (!token) return;
    setLoading(true);
    axios.get(`${apiBase}/onboarding`, { headers: { Authorization: `Bearer ${token}` } })
      .then(res => { if (res.data?.success) setProfiles(res.data.data || []); })
      .catch(err => console.error('Failed to fetch profiles', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProfiles();
  }, [token]);

  const handleDelete = async (id: string, name: string) => {
    const { isConfirmed } = await toast.confirm('Delete Profile?', `Are you sure you want to delete the onboarding profile "${name}"? This cannot be undone.`);
    if (!isConfirmed) return;
    setDeletingId(id);
    try {
      await axios.delete(`${apiBase}/onboarding/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setProfiles(prev => prev.filter(r => r.id !== id));
      toast.success('Profile Deleted', `The onboarding profile ${name} has been deleted.`);
    } catch (err: any) {
      toast.error('Failed to delete profile', err.response?.data?.message || 'An error occurred.');
    } finally { setDeletingId(null); }
  };

  const filtered = useMemo(() => profiles.filter(p => {
    return search === '' ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.description || '').toLowerCase().includes(search.toLowerCase());
  }), [profiles, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  useEffect(() => { setPage(1); }, [search]);

  if (!user) {
    return (
      <div className="py-12 flex items-center justify-center">
        <div className="font-mono text-xs uppercase tracking-widest text-ink-4 animate-pulse">Loading onboarding data...</div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Page heading */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-tight text-ink dark:text-white">Onboarding Profiles</h2>
          <p className="font-mono text-xs text-ink-4 uppercase tracking-widest mt-1">Manage Onboarding Steps & Info</p>
        </div>
        {user.permissions?.includes('create_onboarding') && (
          <button
            onClick={() => { setSelectedProfileId('new'); setModalOpen(true); }}
            className="btn-primary text-xs gap-2"
          >
            <Plus className="w-3.5 h-3.5" />
            New Profile
          </button>
        )}
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-end gap-3 mb-5">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-4 pointer-events-none" />
          <input
            type="text"
            placeholder="Search profiles..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field w-full pl-9 text-sm"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 shadow-sm overflow-hidden flex flex-col min-h-0">
        <div className="overflow-x-auto w-full flex-1">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone/60 dark:border-stone/20 bg-fog dark:bg-[#22282C]">
                <th className="text-left px-5 py-3 font-mono text-[10px] uppercase tracking-wider text-ink-4">Name</th>
                <th className="text-left px-5 py-3 font-mono text-[10px] uppercase tracking-wider text-ink-4 hidden sm:table-cell">Description</th>
                <th className="text-left px-5 py-3 font-mono text-[10px] uppercase tracking-wider text-ink-4 hidden lg:table-cell">Video Link</th>
                <th className="text-left px-5 py-3 font-mono text-[10px] uppercase tracking-wider text-ink-4 hidden lg:table-cell">Created</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="border-b border-stone/30 dark:border-stone/20">
                    <td className="px-5 py-4"><div className="h-4 bg-stone/40 rounded animate-pulse w-24" /></td>
                    <td className="px-5 py-4 hidden sm:table-cell"><div className="h-4 bg-stone/40 rounded animate-pulse w-40" /></td>
                    <td className="px-5 py-4 hidden lg:table-cell"><div className="h-4 bg-stone/40 rounded animate-pulse w-32" /></td>
                    <td className="px-5 py-4 hidden lg:table-cell"><div className="h-4 bg-stone/40 rounded animate-pulse w-20" /></td>
                    <td className="px-5 py-4" />
                  </tr>
                ))
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center">
                    <Layers className="w-8 h-8 text-stone mx-auto mb-3" />
                    <p className="font-mono text-xs uppercase tracking-wider text-ink-4">
                      {search ? 'No profiles match your search' : 'No onboarding profiles created yet'}
                    </p>
                  </td>
                </tr>
              ) : (
                paginated.map((profile, idx) => (
                  <tr key={profile.id}
                    className={`border-b border-stone/30 dark:border-stone/20 last:border-0 hover:bg-fog/50 dark:hover:bg-slate-dark/30 transition-colors ${idx % 2 === 0 ? 'bg-white dark:bg-[#1A1F22]' : 'bg-fog/20 dark:bg-[#1E2327]'}`}
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-olive/10 flex items-center justify-center shrink-0">
                          <Layers className="w-3.5 h-3.5 text-olive" />
                        </div>
                        <div className="font-body font-medium text-ink dark:text-off-white capitalize">{profile.name}</div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-ink-4 text-xs font-mono hidden sm:table-cell max-w-[200px] truncate">
                      {profile.description || <span className="text-stone">—</span>}
                    </td>
                    <td className="px-5 py-4 text-ink-4 text-xs font-mono hidden lg:table-cell max-w-[150px] truncate">
                      {profile.video_link ? (
                        <a href={profile.video_link} target="_blank" rel="noreferrer" className="text-olive hover:underline flex items-center gap-1">
                          <Video className="w-3 h-3" /> Video
                        </a>
                      ) : <span className="text-stone">—</span>}
                    </td>
                    <td className="px-5 py-4 hidden lg:table-cell">
                      <span className="font-mono text-[11px] text-ink-4">
                        {new Date(profile.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        {user.permissions?.includes('edit_onboarding') && (
                          <button onClick={() => { setSelectedProfileId(profile.id); setModalOpen(true); }}
                            className="btn-ghost h-8 w-8 px-0 rounded-lg flex items-center justify-center text-ink-4 hover:text-ink dark:hover:text-off-white"
                            title="Edit profile"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {user.permissions?.includes('delete_onboarding') && (
                          <button onClick={() => handleDelete(profile.id, profile.name)}
                            disabled={deletingId === profile.id}
                            className="btn-destructive h-8 w-8 px-0 rounded-lg flex items-center justify-center disabled:opacity-40"
                            title="Delete profile"
                          >
                            {deletingId === profile.id
                              ? <span className="w-3.5 h-3.5 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                              : <Trash2 className="w-3.5 h-3.5" />}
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
        {!loading && filtered.length > 0 && (
          <div className="px-5 py-3 border-t border-stone/40 dark:border-stone/20 flex items-center justify-between bg-fog/30 dark:bg-[#1A1F22]">
            <span className="font-mono text-[10px] uppercase tracking-wider text-ink-4">
              {filtered.length} profile{filtered.length !== 1 ? 's' : ''}
              {search && ' · filtered'}
            </span>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="btn-ghost h-7 w-7 px-0 rounded flex items-center justify-center disabled:opacity-30"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)}
                  className={`h-7 w-7 rounded font-mono text-[11px] flex items-center justify-center transition-colors ${p === page ? 'bg-slate-dark dark:bg-olive text-white' : 'text-ink-4 hover:bg-fog dark:hover:bg-stone/20 hover:text-ink dark:hover:text-off-white'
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
      </div>

      <OnboardingProfileModal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setSelectedProfileId(null); }}
        profileId={selectedProfileId}
        token={token || ''}
        onSave={() => { setModalOpen(false); setSelectedProfileId(null); fetchProfiles(); }}
      />
    </div>
  );
}
