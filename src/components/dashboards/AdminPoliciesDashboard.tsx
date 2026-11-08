'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Shield, CheckCircle2, Trash2, Eye, EyeOff, Edit3 } from 'lucide-react';
import { Search02Icon, LegalDocument01Icon, UserGroup02Icon } from 'hugeicons-react';
import { useAuthUser } from './useAuthUser';
import { LoadingScreen } from './DashboardShell';
import { PolicyItem, PolicyAnalyticsItem, PolicyCategory } from './types';

export function AdminPoliciesDashboard() {
  const user = useAuthUser('admin', 'view_policies');
  const [policies, setPolicies] = useState<PolicyItem[]>([]);
  const [analytics, setAnalytics] = useState<PolicyAnalyticsItem[]>([]);
  const [categories, setCategories] = useState<PolicyCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingPolicy, setEditingPolicy] = useState<PolicyItem | null>(null);

  // Form State
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState('HANDBOOK');
  const [formSummary, setFormSummary] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formReadTime, setFormReadTime] = useState(5);
  const [formMandatory, setFormMandatory] = useState(false);
  const [formSignature, setFormSignature] = useState(true);
  const [formIsPublished, setFormIsPublished] = useState(false);

  const apiBase = (typeof window !== 'undefined' ? '/api' : (process.env.NEXT_PRIVATE_API_URL || 'http://localhost:3002/api')).replace(/\/$/, '');

  const reloadAdminPolicies = useCallback(async () => {
    try {
      const token = localStorage.getItem('kaizen_access_token');
      const res = await fetch(`${apiBase}/policies`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) setPolicies(data.data || []);

      const analyticsRes = await fetch(`${apiBase}/policies/analytics`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const analyticsData = await analyticsRes.json();
      if (analyticsData.success) setAnalytics(analyticsData.data || []);

      const catRes = await fetch(`${apiBase}/policies/categories`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const catData = await catRes.json();
      if (catData.success) setCategories(catData.data || []);
    } catch (e) {
      console.error('Failed to load policies:', e);
    }
  }, [apiBase]);

  useEffect(() => {
    let isMounted = true;
    const token = localStorage.getItem('kaizen_access_token');

    Promise.all([
      fetch(`${apiBase}/policies`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
      fetch(`${apiBase}/policies/analytics`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
      fetch(`${apiBase}/policies/categories`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json())
    ]).then(([polData, anaData, catData]) => {
      if (isMounted) {
        if (polData.success) setPolicies(polData.data || []);
        if (anaData.success) setAnalytics(anaData.data || []);
        if (catData.success) setCategories(catData.data || []);
      }
    }).catch(e => console.error('Failed to load admin policies:', e))
      .finally(() => { if (isMounted) setLoading(false); });

    return () => { isMounted = false; };
  }, [apiBase]);

  const handleCreateCategory = () => {
    setNewCategoryName('');
    setShowCategoryModal(true);
  };

  const submitCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    const token = localStorage.getItem('kaizen_access_token');
    try {
      const res = await fetch(`${apiBase}/policies/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: newCategoryName })
      });
      const data = await res.json();
      if (data.success && data.data) {
        setCategories(prev => [...prev, data.data]);
        setFormCategory(data.data.name);
      }
      setShowCategoryModal(false);
    } catch (e) {
      console.error('Failed to create category:', e);
    }
  };

  const handleOpenCreate = () => {
    setEditingPolicy(null);
    setFormTitle('');
    setFormCategory('HANDBOOK');
    setFormSummary('');
    setFormContent('');
    setFormReadTime(5);
    setFormMandatory(false);
    setFormSignature(true);
    setFormIsPublished(false);
    setShowModal(true);
  };

  const handleOpenEdit = (p: PolicyItem) => {
    setEditingPolicy(p);
    setFormTitle(p.title);
    setFormCategory(p.category);
    setFormSummary(p.summary || '');
    setFormContent(p.content_markdown || '');
    setFormReadTime(p.read_time_minutes || 5);
    setFormMandatory(p.is_mandatory);
    setFormSignature(p.requires_signature);
    setFormIsPublished(p.is_published || false);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('kaizen_access_token');
    const payload = {
      title: formTitle,
      category: formCategory,
      summary: formSummary,
      content_markdown: formContent,
      read_time_minutes: formReadTime,
      is_mandatory: formMandatory,
      requires_signature: formSignature,
      is_published: formIsPublished
    };

    try {
      if (editingPolicy) {
        await fetch(`${apiBase}/policies/${editingPolicy.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(payload)
        });
      } else {
        await fetch(`${apiBase}/policies`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(payload)
        });
      }
      setShowModal(false);
      reloadAdminPolicies();
    } catch (e) {
      console.error('Failed to save policy:', e);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this policy document?')) return;
    const token = localStorage.getItem('kaizen_access_token');
    try {
      await fetch(`${apiBase}/policies/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      reloadAdminPolicies();
    } catch (e) {
      console.error('Failed to delete policy:', e);
    }
  };

  if (!user) return <LoadingScreen />;

  const filtered = policies.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase()) || (p.category && p.category.toLowerCase().includes(search.toLowerCase()));
    const matchesCat = categoryFilter === 'ALL' || p.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  return (
    <>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-body text-2xl font-light text-ink dark:text-off-white">Policy &amp; Compliance Management</h1>
            <p className="font-mono text-xs text-ink-4 uppercase tracking-widest mt-1">Manage company handbooks, ethics, and e-signatures</p>
          </div>
          {user?.permissions.includes('create_policy') && (
            <button
              onClick={handleOpenCreate}
              className="bg-slate-dark hover:bg-ink dark:bg-olive dark:hover:bg-olive-dark text-white font-mono text-xs uppercase tracking-wider px-4 py-2.5 rounded-lg flex items-center gap-2 font-medium shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" /> ADD NEW POLICY
            </button>
          )}
        </div>

        {/* Analytics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-5 shadow-xs">
            <div className="text-slate-dark dark:text-off-white mb-2"><LegalDocument01Icon className="w-5 h-5" /></div>
            <div className="text-2xl font-body font-light text-ink dark:text-off-white">{policies.length}</div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-ink-4">Total Policies</div>
          </div>
          <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-5 shadow-xs">
            <div className="text-red-600 dark:text-red-400 mb-2"><Shield className="w-5 h-5" /></div>
            <div className="text-2xl font-body font-light text-ink dark:text-off-white">{policies.filter(p => p.requires_signature).length}</div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-ink-4">Require Signature</div>
          </div>
          <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-5 shadow-xs">
            <div className="text-emerald-600 dark:text-emerald-400 mb-2"><CheckCircle2 className="w-5 h-5" /></div>
            <div className="text-2xl font-body font-light text-ink dark:text-off-white">
              {analytics.length > 0 ? `${Math.round(analytics.reduce((acc, curr) => acc + (curr.total_signatures / (curr.total_users || 1)), 0) / analytics.length * 100)}%` : '100%'}
            </div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-ink-4">Avg Compliance Rate</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-72">
            <Search02Icon className="w-4 h-4 text-ink-4 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search policies..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-fog/50 dark:bg-ink border border-stone/60 dark:border-stone/20 rounded-lg pl-9 pr-4 py-2 text-xs font-mono text-ink dark:text-off-white outline-none focus:border-slate-dark dark:focus:border-olive"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
            <button
              onClick={handleCreateCategory}
              className="px-3 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-wider shrink-0 transition-colors bg-fog dark:bg-slate-dark text-ink dark:text-off-white hover:bg-stone/20 dark:hover:bg-stone/5 flex items-center gap-1 border border-stone/20"
              title="Add a new policy category"
            >
              <Plus className="w-3 h-3" /> CATEGORY
            </button>
            {['ALL', ...categories.map(c => c.name)].map(cat => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-wider shrink-0 transition-colors ${categoryFilter === cat ? 'bg-slate-dark dark:bg-olive text-white font-semibold' : 'bg-fog dark:bg-slate-dark text-ink-4 dark:text-off-white/70 hover:text-ink dark:hover:text-off-white'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Policy Table */}
        <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 overflow-hidden shadow-xs">
          <div className="overflow-x-auto w-full">
            {loading ? (
              <div className="p-8 text-center font-mono text-xs text-ink-4">Loading policy records...</div>
            ) : filtered.length === 0 ? (
              <div className="p-8 text-center font-mono text-xs text-ink-4">No policy documents found.</div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-fog/60 dark:bg-[#22282C] border-b border-stone/60 dark:border-stone/20 font-mono text-[10px] uppercase tracking-wider text-ink-4">
                    <th className="py-3 px-4">Document Title</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Read Time</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Signature Required</th>
                    <th className="py-3 px-4">Signatures</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone/40 dark:divide-stone/20 font-body text-xs">
                  {Object.entries(
                    filtered.reduce((acc, p) => {
                      const cat = p.category || 'UNCATEGORIZED';
                      if (!acc[cat]) acc[cat] = [];
                      acc[cat].push(p);
                      return acc;
                    }, {} as Record<string, PolicyItem[]>)
                  ).map(([cat, pols]) => (
                    <React.Fragment key={cat}>
                      <tr className="bg-stone/5 dark:bg-[#1E2327]">
                        <td colSpan={6} className="py-2 px-4 font-mono text-[10px] uppercase tracking-widest text-ink-4 dark:text-off-white/60 font-semibold border-b border-stone/20">
                          {cat}
                        </td>
                      </tr>
                      {pols.map(p => {
                        const stat = analytics.find(a => a.id === p.id);
                        return (
                          <tr key={p.id} className="hover:bg-fog/30 dark:hover:bg-slate-dark/30 transition-colors">
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-ink dark:text-off-white">{p.title}</div>
                              <div className="font-mono text-[10px] text-ink-4 truncate max-w-xs">{p.summary}</div>
                            </td>
                            <td className="py-3.5 px-4 font-mono text-[10px] text-ink-4 uppercase">{p.category}</td>
                            <td className="py-3.5 px-4 font-mono text-[10px] text-ink-4">{p.read_time_minutes} min</td>
                            <td className="py-3.5 px-4">
                              <span className={`font-mono text-[9px] uppercase px-2 py-0.5 rounded font-semibold ${p.is_published ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400' : 'bg-stone/20 text-ink-4'}`}>
                                {p.is_published ? 'PUBLISHED' : 'DRAFT'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              {p.requires_signature ? (
                                <span className="bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 font-mono text-[9px] uppercase px-2 py-0.5 rounded font-semibold">
                                  YES (REQUIRED)
                                </span>
                              ) : (
                                <span className="bg-fog dark:bg-slate-dark text-ink-4 dark:text-off-white font-mono text-[9px] uppercase px-2 py-0.5 rounded">
                                  NO
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 font-mono text-xs text-ink dark:text-off-white">
                              {stat ? `${Math.round((stat.total_signatures / (stat.total_users || 1)) * 100)}%` : '0%'}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                {user?.permissions.includes('edit_policy') && (
                                  <button
                                    onClick={async () => {
                                      const token = localStorage.getItem('kaizen_access_token');
                                      await fetch(`${apiBase}/policies/${p.id}`, {
                                        method: 'PUT',
                                        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                                        body: JSON.stringify({ ...p, is_published: !p.is_published })
                                      });
                                      reloadAdminPolicies();
                                    }}
                                    className="px-2 py-1 bg-stone/10 hover:bg-stone/20 dark:hover:bg-stone/5 text-[10px] font-mono rounded text-ink-4 uppercase"
                                  >
                                    {p.is_published ? 'Unpublish' : 'Publish'}
                                  </button>
                                )}
                                {user?.permissions.includes('edit_policy') && (
                                  <button
                                    onClick={() => handleOpenEdit(p)}
                                    className="p-1.5 text-ink-4 hover:text-slate-dark dark:hover:text-off-white transition-colors"
                                    title="Edit policy"
                                  >
                                    <Edit3 className="w-4 h-4" />
                                  </button>
                                )}
                                {user?.permissions.includes('delete_policy') && (
                                  <button
                                    onClick={() => handleDelete(p.id)}
                                    className="p-1.5 text-ink-4 hover:text-red-600 transition-colors"
                                    title="Delete policy"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 max-w-lg w-full p-6 shadow-xl space-y-4">
            <h2 className="font-body text-xl font-light text-ink dark:text-off-white">
              {editingPolicy ? 'Edit Policy Document' : 'Add New Policy Document'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
              <div>
                <label className="block text-ink-4 uppercase tracking-wider mb-1 text-[10px]">Title</label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={e => setFormTitle(e.target.value)}
                  className="w-full bg-fog/50 dark:bg-ink border border-stone/60 dark:border-stone/20 rounded-lg p-2.5 text-ink dark:text-off-white outline-none focus:border-slate-dark dark:focus:border-olive"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-ink-4 uppercase tracking-wider mb-1 text-[10px]">Category</label>
                  <div className="flex">
                    <input
                      type="text"
                      value={formCategory}
                      onChange={e => setFormCategory(e.target.value.toUpperCase())}
                      className="flex-1 bg-fog/50 dark:bg-ink border border-stone/60 dark:border-stone/20 border-r-0 rounded-l-lg p-2.5 text-ink dark:text-off-white outline-none focus:border-slate-dark dark:focus:border-olive"
                    />
                    <select
                      value={formCategory}
                      onChange={e => {
                        if (e.target.value === 'ADD_NEW') {
                          handleCreateCategory();
                        } else {
                          setFormCategory(e.target.value);
                        }
                      }}
                      className="w-8 bg-stone/10 dark:bg-stone/5 border border-stone/60 dark:border-stone/20 rounded-r-lg text-transparent outline-none cursor-pointer"
                      style={{ WebkitAppearance: 'none', MozAppearance: 'none', appearance: 'none', backgroundPosition: 'center', backgroundImage: 'url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'currentColor\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3e%3cpolyline points=\'6 9 12 15 18 9\'%3e%3c/polyline%3e%3c/svg%3e")', backgroundRepeat: 'no-repeat', backgroundSize: '16px' }}
                    >
                      {categories.map(c => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))}
                      <option value="ADD_NEW">+ Create New Category</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-ink-4 uppercase tracking-wider mb-1 text-[10px]">Read Time (Minutes)</label>
                  <input
                    type="number"
                    min="1"
                    value={formReadTime}
                    onChange={e => setFormReadTime(parseInt(e.target.value, 10) || 5)}
                    className="w-full bg-fog/50 dark:bg-ink border border-stone/60 dark:border-stone/20 rounded-lg p-2.5 text-ink dark:text-off-white outline-none focus:border-slate-dark dark:focus:border-olive"
                  />
                </div>
              </div>

              <div>
                <label className="block text-ink-4 uppercase tracking-wider mb-1 text-[10px]">Summary</label>
                <input
                  type="text"
                  value={formSummary}
                  onChange={e => setFormSummary(e.target.value)}
                  placeholder="Short description of the policy"
                  className="w-full bg-fog/50 dark:bg-ink border border-stone/60 dark:border-stone/20 rounded-lg p-2.5 text-ink dark:text-off-white outline-none focus:border-slate-dark dark:focus:border-olive"
                />
              </div>

              <div>
                <label className="block text-ink-4 uppercase tracking-wider mb-1 text-[10px]">Policy Document Content</label>
                <textarea
                  rows={4}
                  value={formContent}
                  onChange={e => setFormContent(e.target.value)}
                  placeholder="Full text / Markdown content..."
                  className="w-full bg-fog/50 dark:bg-ink border border-stone/60 dark:border-stone/20 rounded-lg p-2.5 text-ink dark:text-off-white outline-none focus:border-slate-dark dark:focus:border-olive"
                />
              </div>

              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formSignature}
                    onChange={e => setFormSignature(e.target.checked)}
                    className="rounded text-slate-dark dark:text-olive focus:ring-slate-dark dark:focus:ring-olive accent-olive"
                  />
                  <span className="text-ink dark:text-off-white">Requires E-Signature</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formIsPublished}
                    onChange={e => setFormIsPublished(e.target.checked)}
                    className="accent-slate-dark dark:accent-olive w-3.5 h-3.5"
                  />
                  <span className="text-ink dark:text-off-white">Publish immediately</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formMandatory}
                    onChange={e => setFormMandatory(e.target.checked)}
                    className="rounded text-slate-dark dark:text-olive focus:ring-slate-dark dark:focus:ring-olive accent-olive"
                  />
                  <span className="text-ink dark:text-off-white">Mandatory for New Joiners</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-stone/80 dark:border-stone/30 text-ink-4 hover:text-ink dark:hover:text-off-white rounded-lg uppercase tracking-wider"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-dark hover:bg-ink dark:bg-olive dark:hover:bg-olive-dark text-white rounded-lg uppercase tracking-wider font-semibold"
                >
                  SAVE POLICY
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Category Creation Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-[60] bg-ink/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 max-w-sm w-full p-6 shadow-xl space-y-4">
            <h2 className="font-body text-xl font-light text-ink dark:text-off-white">
              Create New Category
            </h2>
            <form onSubmit={submitCategory} className="space-y-4 font-mono text-xs">
              <div>
                <label className="block text-ink-4 uppercase tracking-wider mb-1 text-[10px]">Category Name</label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={newCategoryName}
                  onChange={e => setNewCategoryName(e.target.value)}
                  placeholder="e.g. DATA PRIVACY"
                  className="w-full bg-fog/50 dark:bg-ink border border-stone/60 dark:border-stone/20 rounded-lg p-2.5 text-ink dark:text-off-white outline-none focus:border-slate-dark dark:focus:border-olive"
                />
              </div>
              <div className="flex items-center justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(false)}
                  className="px-4 py-2 border border-stone/80 dark:border-stone/30 text-ink-4 hover:text-ink dark:hover:text-off-white rounded-lg uppercase tracking-wider"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-dark hover:bg-ink dark:bg-olive dark:hover:bg-olive-dark text-white rounded-lg uppercase tracking-wider font-semibold"
                >
                  CREATE
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
