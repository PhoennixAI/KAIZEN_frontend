'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import axios from 'axios';
import {
  Shield, Plus, Search, Trash2, Pencil, ChevronLeft, ChevronRight,
  Filter, X, Check, Save
} from 'lucide-react';
import { toast } from '@/lib/toast';
import { useAuthUser } from './useAuthUser';

interface Permission {
  id: string;
  name: string;
  module: string;
}

interface Role {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  permissions: Permission[];
}

const PAGE_SIZE = 8;
const apiBase = (typeof window !== 'undefined' ? '/api' : (process.env.NEXT_PRIVATE_API_URL || 'http://localhost:3002/api')).replace(/\/$/, '');

function RoleEditor({
  roleId,
  token,
  onSave,
  onCancel,
}: {
  roleId: string | null;
  token: string;
  onSave: () => void;
  onCancel: () => void;
}) {
  const isNew = roleId === 'new';
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [allPermissions, setAllPermissions] = useState<Permission[]>([]);
  const [selectedPerms, setSelectedPerms] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) return;
    const fetchData = async () => {
      setLoading(true);
      try {
        const pRes = await axios.get(`${apiBase}/roles/permissions`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (pRes.data?.success) setAllPermissions(pRes.data.data || []);

        if (!isNew && roleId) {
          const rRes = await axios.get(`${apiBase}/roles`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          const role = rRes.data?.data?.find((r: any) => r.id === roleId);
          if (role) {
            setName(role.name);
            setDescription(role.description || '');
            setSelectedPerms(new Set((role.permissions || []).map((p: any) => p.id)));
          }
        } else {
          setName('');
          setDescription('');
          setSelectedPerms(new Set());
        }
      } catch (err) {
        console.error('Failed to fetch role permissions data', err);
        toast.error('Fetch Error', 'Failed to load permissions list.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [roleId, token, isNew]);

  const togglePermission = (permId: string) => {
    setSelectedPerms((prev) => {
      const next = new Set(prev);
      if (next.has(permId)) next.delete(permId);
      else next.add(permId);
      return next;
    });
  };

  const toggleModule = (modulePerms: Permission[]) => {
    const allSelected = modulePerms.every((p) => selectedPerms.has(p.id));
    setSelectedPerms((prev) => {
      const next = new Set(prev);
      if (allSelected) modulePerms.forEach((p) => next.delete(p.id));
      else modulePerms.forEach((p) => next.add(p.id));
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.warning('Validation Error', 'Role name is required.');
      return;
    }

    setSaving(true);
    try {
      const payload = { name, description, permissionIds: Array.from(selectedPerms) };
      if (isNew) {
        await axios.post(`${apiBase}/roles`, payload, { headers: { Authorization: `Bearer ${token}` } });
        toast.success('Role Created', `The role "${name}" has been created successfully.`);
        setTimeout(() => window.location.reload(), 1000);
      } else {
        await axios.put(`${apiBase}/roles/${roleId}`, payload, { headers: { Authorization: `Bearer ${token}` } });
        toast.success('Role Updated', `The role "${name}" has been updated successfully.`);
        setTimeout(() => window.location.reload(), 1000);
      }
      onSave();
    } catch (err: any) {
      toast.error('Save Failed', err.response?.data?.message || 'Failed to save role details.');
    } finally {
      setSaving(false);
    }
  };

  const groupedPerms = allPermissions.reduce((acc, perm) => {
    if (!acc[perm.module]) acc[perm.module] = [];
    acc[perm.module].push(perm);
    return acc;
  }, {} as Record<string, Permission[]>);

  return (
    <div className="w-full">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onCancel} className="btn-ghost p-2 rounded-lg text-ink-4 hover:text-ink dark:hover:text-off-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="font-display text-2xl uppercase tracking-tight text-ink dark:text-white">
            {isNew ? 'Create New Role' : `Edit Role: ${name}`}
          </h2>
          <p className="font-mono text-xs text-ink-4 uppercase tracking-widest mt-1">Configure role details & permissions</p>
        </div>
      </div>

      <div className="bg-white dark:bg-[#1A1F22] border border-stone/60 dark:border-stone/20 rounded-2xl shadow-sm p-6">
        <form onSubmit={handleSubmit} className="space-y-8">
          {loading ? (
            <div className="py-16 text-center font-mono text-xs text-ink-4 uppercase tracking-wider animate-pulse">
              Loading role configuration...
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="input-label">Role Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Operations Manager"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input-field w-full"
                  />
                </div>
                <div>
                  <label className="input-label">Description</label>
                  <input
                    type="text"
                    placeholder="Brief description of responsibilities..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="input-field w-full"
                  />
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-stone/30 dark:border-stone/20">
                <div className="flex items-center justify-between pb-2">
                  <span className="font-mono text-xs uppercase tracking-widest text-ink dark:text-off-white font-semibold">MODULE PERMISSIONS</span>
                  <span className="font-mono text-xs text-olive font-medium bg-olive/10 px-3 py-1 rounded-full">
                    {selectedPerms.size} selected
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(groupedPerms).map(([moduleName, perms]) => {
                    const allSelected = perms.every((p) => selectedPerms.has(p.id));

                    return (
                      <div key={moduleName} className="p-5 rounded-xl border border-stone/30 dark:border-stone/20 bg-fog/30 dark:bg-slate-dark/10 space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs uppercase tracking-wider text-ink dark:text-off-white font-semibold capitalize">
                            {moduleName}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleModule(perms)}
                            className="font-mono text-[10px] uppercase tracking-wider text-olive hover:underline"
                          >
                            {allSelected ? 'Deselect All' : 'Select All'}
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {perms.map((p) => {
                            const checked = selectedPerms.has(p.id);
                            return (
                              <label
                                key={p.id}
                                onClick={() => togglePermission(p.id)}
                                className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors text-xs font-mono select-none ${checked
                                    ? 'bg-olive/10 border-olive text-ink dark:text-off-white shadow-sm'
                                    : 'bg-white dark:bg-[#1E2327] border-stone/30 dark:border-stone/20 text-ink-4 hover:border-stone'
                                  }`}
                              >
                                <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${checked ? 'bg-olive border-olive text-white' : 'border-stone'
                                  }`}>
                                  {checked && <Check className="w-3 h-3 stroke-[3]" />}
                                </div>
                                <span className="capitalize">{p.name.replace(/_/g, ' ')}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-6 border-t border-stone/30 dark:border-stone/20 flex items-center justify-end gap-3">
                <button type="button" onClick={onCancel} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={saving || loading} className="btn-primary gap-2">
                  <Save className="w-4 h-4" />
                  {saving ? 'Saving Role...' : isNew ? 'Create Role' : 'Save Changes'}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}

export function AdminRolesDashboard() {
  const authUser = useAuthUser('admin', 'view_roles');
  const user = authUser;
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setToken(localStorage.getItem('kaizen_access_token'));
    }
  }, []);

  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);

  const fetchRoles = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await axios.get(`${apiBase}/roles`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.data?.success) setRoles(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch roles', err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  const handleDelete = async (id: string, name: string) => {
    const { isConfirmed } = await toast.confirm('Delete Role?', `Are you sure you want to delete the role "${name}"? This cannot be undone.`);
    if (!isConfirmed) return;
    setDeletingId(id);
    try {
      await axios.delete(`${apiBase}/roles/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setRoles(prev => prev.filter(r => r.id !== id));
      toast.success('Role Deleted', `The role ${name} has been deleted.`);
    } catch (err: any) {
      toast.error('Failed to delete role', err.response?.data?.message || 'An error occurred.');
    } finally { setDeletingId(null); }
  };

  const allModules = useMemo(() => {
    const mods = new Set<string>();
    roles.forEach(r => r.permissions?.forEach(p => mods.add(p.module)));
    return Array.from(mods).sort();
  }, [roles]);

  const filtered = useMemo(() => roles.filter(r => {
    const matchSearch = search === '' ||
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      (r.description || '').toLowerCase().includes(search.toLowerCase());
    const matchModule = moduleFilter === 'all' || r.permissions?.some(p => p.module === moduleFilter);
    return matchSearch && matchModule;
  }), [roles, search, moduleFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  useEffect(() => { setPage(1); }, [search, moduleFilter]);

  if (!user) {
    return (
      <div className="py-12 flex items-center justify-center">
        <div className="font-mono text-xs uppercase tracking-widest text-ink-4 animate-pulse">Loading roles data...</div>
      </div>
    );
  }

  if (selectedRoleId) {
    return (
      <RoleEditor
        roleId={selectedRoleId}
        token={token || ''}
        onSave={() => { setSelectedRoleId(null); fetchRoles(); }}
        onCancel={() => setSelectedRoleId(null)}
      />
    );
  }

  return (
    <div className="w-full animate-in fade-in duration-300">
      {/* Heading */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-tight text-ink dark:text-white">Role Management</h2>
          <p className="font-mono text-xs text-ink-4 uppercase tracking-widest mt-1">Access Control · Permissions</p>
        </div>
        {user.permissions?.includes('create_role') && (
          <button
            onClick={() => setSelectedRoleId('new')}
            className="btn-primary text-xs gap-2"
          >
            <Plus className="w-3.5 h-3.5" />
            New Role
          </button>
        )}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-end gap-3 mb-5">
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-ink-4 pointer-events-none" />
          <select
            value={moduleFilter}
            onChange={e => setModuleFilter(e.target.value)}
            className="input-field pl-9 pr-8 text-sm appearance-none cursor-pointer w-44 font-mono text-xs"
          >
            <option value="all">All Modules</option>
            {allModules.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-4 pointer-events-none" />
          <input
            type="text"
            placeholder="Search roles..."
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
                <th className="text-left px-5 py-3 font-mono text-[10px] uppercase tracking-wider text-ink-4">Role</th>
                <th className="text-left px-5 py-3 font-mono text-[10px] uppercase tracking-wider text-ink-4 hidden sm:table-cell">Description</th>
                <th className="text-left px-5 py-3 font-mono text-[10px] uppercase tracking-wider text-ink-4 hidden md:table-cell">Permissions</th>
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
                    <td className="px-5 py-4 hidden md:table-cell"><div className="h-4 bg-stone/40 rounded animate-pulse w-12" /></td>
                    <td className="px-5 py-4 hidden lg:table-cell"><div className="h-4 bg-stone/40 rounded animate-pulse w-20" /></td>
                    <td className="px-5 py-4" />
                  </tr>
                ))
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center">
                    <Shield className="w-8 h-8 text-stone mx-auto mb-3" />
                    <p className="font-mono text-xs uppercase tracking-wider text-ink-4">
                      {search || moduleFilter !== 'all' ? 'No roles match your search' : 'No roles created yet'}
                    </p>
                  </td>
                </tr>
              ) : (
                paginated.map((role, idx) => (
                  <tr key={role.id}
                    className={`border-b border-stone/30 dark:border-stone/20 last:border-0 hover:bg-fog/50 dark:hover:bg-slate-dark/30 transition-colors ${idx % 2 === 0 ? 'bg-white dark:bg-[#1A1F22]' : 'bg-fog/20 dark:bg-[#1E2327]'}`}
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-slate-dark/10 dark:bg-olive/10 flex items-center justify-center shrink-0">
                          <Shield className="w-3.5 h-3.5 text-slate dark:text-olive" />
                        </div>
                        <div>
                          <div className="font-body font-medium text-ink dark:text-off-white capitalize">{role.name}</div>
                          {role.name === 'admin' && (
                            <span className="badge badge-suspended text-[8px] dark:bg-[#C0392B]/25 dark:text-[#F08A80]">System</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-ink-4 text-xs font-mono hidden sm:table-cell max-w-[200px] truncate">
                      {role.description || <span className="text-stone">—</span>}
                    </td>
                    <td className="px-5 py-4 hidden md:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {role.permissions?.length > 0 ? (
                          <>
                            <span className="badge badge-active dark:bg-stone/15 dark:text-off-white">{role.permissions.length} perm{role.permissions.length !== 1 ? 's' : ''}</span>
                            {[...new Set(role.permissions.map(p => p.module))].slice(0, 2).map(mod => (
                              <span key={mod} className="badge badge-invited dark:bg-stone/15 dark:text-[#C9CFD1]">{mod}</span>
                            ))}
                            {[...new Set(role.permissions.map(p => p.module))].length > 2 && (
                              <span className="badge badge-invited dark:bg-stone/15 dark:text-[#C9CFD1]">+{[...new Set(role.permissions.map(p => p.module))].length - 2}</span>
                            )}
                          </>
                        ) : (
                          <span className="badge badge-invited dark:bg-stone/15 dark:text-[#C9CFD1]">None</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 hidden lg:table-cell">
                      <span className="font-mono text-[11px] text-ink-4">
                        {new Date(role.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        {user.permissions?.includes('edit_role') && (
                          <button
                            onClick={() => setSelectedRoleId(role.id)}
                            className="btn-ghost h-8 w-8 px-0 rounded-lg flex items-center justify-center text-ink-4 hover:text-ink dark:hover:text-off-white"
                            title="Edit role"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {user.permissions?.includes('delete_role') && role.name !== 'admin' && (
                          <button onClick={() => handleDelete(role.id, role.name)}
                            disabled={deletingId === role.id}
                            className="btn-destructive h-8 w-8 px-0 rounded-lg flex items-center justify-center disabled:opacity-40"
                            title="Delete role"
                          >
                            {deletingId === role.id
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
              {filtered.length} role{filtered.length !== 1 ? 's' : ''}
              {(search || moduleFilter !== 'all') && ' · filtered'}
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
    </div>
  );
}
