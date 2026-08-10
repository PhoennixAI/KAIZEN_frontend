'use client';

import { useState, useEffect, use } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { DashboardShell, useAuthUser } from '@/components/dashboards';
import { toast } from '@/lib/toast';
import Link from 'next/link';
import { ArrowLeft, Save, Shield, Check, Layers, LayoutDashboard, FolderKanban, Users, Activity, Settings, LogOut, Bell, User as UserIcon , BookOpen } from 'lucide-react';

interface Role {
  id: string;
  name: string;
}

interface ActivityLog {
  id: string;
  action: string;
  details?: any;
  created_at: string;
}

const apiBase = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002/api').replace(/\/$/, '');



export default function UserFormPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;
  const isNew = id === 'new';
  const router = useRouter();

  const authUser = useAuthUser('admin', 'edit_user');
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setToken(localStorage.getItem('kaizen_access_token'));
    }
  }, []);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('active');
  const [selectedRoles, setSelectedRoles] = useState<Set<string>>(new Set());
  const [availableRoles, setAvailableRoles] = useState<any[]>([]);
  const [availablePolicyCategories, setAvailablePolicyCategories] = useState<string[]>([]);
  const [selectedPolicyGroups, setSelectedPolicyGroups] = useState<Set<string>>(new Set());
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Fetch roles + user data
  useEffect(() => {
    if (!token) return;
    const fetchData = async () => {
      try {
        const rolesRes = await axios.get(`${apiBase}/roles`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (rolesRes.data?.success) setAvailableRoles(rolesRes.data.data || []);

        const categoriesRes = await axios.get(`${apiBase}/policies/categories`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (categoriesRes.data?.success) setAvailablePolicyCategories(categoriesRes.data.data || []);

        if (!isNew) {
          const uRes = await axios.get(`${apiBase}/users/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          const u = uRes.data?.data;
          if (u) {
            setFirstName(u.first_name || '');
            setLastName(u.last_name || '');
            setEmail(u.email || '');
            setStatus(u.status || 'active');
            setSelectedRoles(new Set((u.roles || []).map((r: any) => r.id)));
            setSelectedPolicyGroups(new Set(u.policy_groups || []));
          } else {
            router.push('/dashboard/admin/users');
          }

          try {
            const logsRes = await axios.get(`${apiBase}/activity?userId=${id}`, {
              headers: { Authorization: `Bearer ${token}` }
            });
            if (logsRes.data?.success) setActivityLogs(logsRes.data.data.logs || []);
          } catch (err) {
            console.error('Failed to fetch activity logs', err);
          }
        }
      } catch (err) {
        console.error('Failed to fetch data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token, id, isNew, router]);

  const toggleRole = (roleId: string) => {
    setSelectedRoles(prev => {
      const next = new Set(prev);
      next.has(roleId) ? next.delete(roleId) : next.add(roleId);
      return next;
    });
  };

  const togglePolicyGroup = (category: string) => {
    setSelectedPolicyGroups(prev => {
      const next = new Set(prev);
      next.has(category) ? next.delete(category) : next.add(category);
      return next;
    });
  };

  const handleSave = async () => {
    if (!email.trim()) return toast.warning('Validation Error', 'Email is required');
    setSaving(true);
    try {
      const payload = {
        first_name: firstName,
        last_name: lastName,
        email,
        status,
        roleIds: Array.from(selectedRoles)
      };
      if (isNew) {
        await axios.post(`${apiBase}/users`, payload, { headers: { Authorization: `Bearer ${token}` } });
      } else {
        await axios.put(`${apiBase}/users/${id}`, payload, { headers: { Authorization: `Bearer ${token}` } });
        await axios.put(`${apiBase}/users/${id}/policy-groups`, { categories: Array.from(selectedPolicyGroups) }, { headers: { Authorization: `Bearer ${token}` } });
      }
      toast.success(isNew ? 'Created' : 'Updated', `User has been successfully ${isNew ? 'created' : 'updated'}.`);
      router.push('/dashboard/admin/users');
    } catch (err: any) {
      toast.error('Failed to save user', err.response?.data?.message || 'An error occurred while saving the user.');
    } finally {
      setSaving(false);
    }
  };

  if (!authUser) {
    if (!authUser) {
    return (
      <div className="min-h-screen bg-off-white flex items-center justify-center">
        <div className="font-mono text-xs uppercase tracking-widest text-ink-4 animate-pulse">Loading...</div>
      </div>
    );
  }

  return (
      <div className="min-h-screen bg-off-white flex items-center justify-center">
        <div className="font-mono text-xs uppercase tracking-widest text-ink-4 animate-pulse">Loading...</div>
      </div>
    );
  }

  return (
    <>


          {/* Page heading */}
          <div className="flex items-center gap-3 mb-6">
            <Link
              href="/dashboard/admin/users"
              className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-ink-4 hover:text-ink transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Users
            </Link>
            <span className="text-stone">/</span>
            <h1 className="font-body text-2xl font-light text-ink">
              {loading ? '...' : isNew ? 'New User' : `${firstName} ${lastName}`.trim() || email || 'Edit User'}
            </h1>
          </div>

          <div className="flex-1">
            {loading ? (
              <div className="space-y-5">
                {[150, 200].map(h => (
                  <div key={h} className="bg-white rounded-xl border border-stone/60 animate-pulse" style={{ height: h }} />
                ))}
              </div>
            ) : (
              <div className="space-y-5 flex flex-col h-full">
                {/* Basic info card */}
                <div className="bg-white rounded-xl border border-stone/60 p-5 shadow-sm w-full">
                  <h2 className="input-label mb-4">User Details</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="input-label">First Name</label>
                      <input
                        type="text"
                        value={firstName}
                        onChange={e => setFirstName(e.target.value)}
                        placeholder="e.g. John"
                        className="input-field w-full text-sm"
                      />
                    </div>
                    <div>
                      <label className="input-label">Last Name</label>
                      <input
                        type="text"
                        value={lastName}
                        onChange={e => setLastName(e.target.value)}
                        placeholder="e.g. Doe"
                        className="input-field w-full text-sm"
                      />
                    </div>
                    <div>
                      <label className="input-label">Email Address</label>
                      <input
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="john@example.com"
                        className="input-field w-full text-sm"
                      />
                    </div>
                    <div>
                      <label className="input-label">Status</label>
                      <select
                        value={status}
                        onChange={e => setStatus(e.target.value)}
                        className="input-field w-full text-sm cursor-pointer"
                      >
                        <option value="active">Active</option>
                        <option value="pending">Pending</option>
                        <option value="suspended">Suspended</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Role Assignment */}
                <div className="bg-white rounded-xl border border-stone/60 shadow-sm overflow-hidden w-full mb-6">
                  <div className="px-5 py-4 border-b border-stone/40 flex items-center justify-between">
                    <div>
                      <h2 className="input-label mb-0.5">Role Assignment</h2>
                      <p className="font-mono text-[10px] text-ink-4 uppercase tracking-wider">
                        {selectedRoles.size} of {availableRoles.length} selected
                      </p>
                    </div>
                  </div>

                  {availableRoles.length === 0 ? (
                    <div className="py-16 text-center">
                      <Shield className="w-8 h-8 text-stone mx-auto mb-3" />
                      <p className="font-mono text-xs uppercase tracking-wider text-ink-4">No roles in the system</p>
                    </div>
                  ) : (
                    <div className="p-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {availableRoles.map(role => {
                        const checked = selectedRoles.has(role.id);
                        return (
                          <label
                            key={role.id}
                            className="flex items-center gap-3 cursor-pointer group px-3 py-2.5 rounded-lg hover:bg-fog transition-colors border border-stone/30 hover:border-stone/60"
                          >
                            <div
                              className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                                checked ? 'bg-olive border-olive' : 'border-stone group-hover:border-slate-light'
                              }`}
                            >
                              {checked && <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />}
                            </div>
                            <input
                              type="checkbox"
                              className="sr-only"
                              checked={checked}
                              onChange={() => toggleRole(role.id)}
                            />
                            <div>
                              <div className="font-body text-sm font-medium text-ink capitalize">
                                {role.name}
                              </div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Policy Groups */}
                {!isNew && (
                  <div className="bg-white rounded-xl border border-stone/60 shadow-sm overflow-hidden w-full mb-6">
                    <div className="px-5 py-4 border-b border-stone/40 flex items-center justify-between">
                      <div>
                        <h2 className="input-label mb-0.5">Policy Groups</h2>
                        <p className="font-mono text-[10px] text-ink-4 uppercase tracking-wider">
                          {selectedPolicyGroups.size} of {availablePolicyCategories.length} selected &middot; controls which policy documents this user must sign
                        </p>
                      </div>
                    </div>

                    {availablePolicyCategories.length === 0 ? (
                      <div className="py-16 text-center">
                        <BookOpen className="w-8 h-8 text-stone mx-auto mb-3" />
                        <p className="font-mono text-xs uppercase tracking-wider text-ink-4">No policy groups in the system</p>
                      </div>
                    ) : (
                      <div className="p-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {availablePolicyCategories.map(category => {
                          const checked = selectedPolicyGroups.has(category);
                          return (
                            <label
                              key={category}
                              className="flex items-center gap-3 cursor-pointer group px-3 py-2.5 rounded-lg hover:bg-fog transition-colors border border-stone/30 hover:border-stone/60"
                            >
                              <div
                                className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                                  checked ? 'bg-olive border-olive' : 'border-stone group-hover:border-slate-light'
                                }`}
                              >
                                {checked && <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />}
                              </div>
                              <input
                                type="checkbox"
                                className="sr-only"
                                checked={checked}
                                onChange={() => togglePolicyGroup(category)}
                              />
                              <div className="font-body text-sm font-medium text-ink">
                                {category}
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* User Activity Logs */}
                {!isNew && (
                  <div className="bg-white rounded-xl border border-stone/60 shadow-sm overflow-hidden w-full mb-6">
                    <div className="px-5 py-4 border-b border-stone/40 flex items-center justify-between">
                      <div>
                        <h2 className="input-label mb-0.5">Activity Log</h2>
                        <p className="font-mono text-[10px] text-ink-4 uppercase tracking-wider">
                          Recent actions performed by this user
                        </p>
                      </div>
                    </div>
                    <div className="p-0">
                      {activityLogs.length === 0 ? (
                        <div className="py-12 text-center">
                          <Activity className="w-8 h-8 text-stone mx-auto mb-3" />
                          <p className="font-mono text-xs uppercase tracking-wider text-ink-4">No recent activity</p>
                        </div>
                      ) : (
                        <div className="divide-y divide-stone/40">
                          {activityLogs.map(log => (
                            <div key={log.id} className="p-4 hover:bg-fog transition-colors flex items-start gap-4">
                              <div className="w-8 h-8 rounded-full bg-olive/10 text-olive flex items-center justify-center shrink-0 mt-1">
                                <Activity className="w-4 h-4" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-4 mb-1">
                                  <p className="font-body text-sm font-medium text-ink truncate">
                                    {log.action}
                                  </p>
                                  <time className="font-mono text-[10px] text-ink-4 whitespace-nowrap">
                                    {new Date(log.created_at).toLocaleString()}
                                  </time>
                                </div>
                                {log.details && Object.keys(log.details).length > 0 && (
                                  <pre className="font-mono text-[10px] text-ink-4 bg-off-white p-2 rounded mt-2 overflow-x-auto border border-stone/40">
                                    {JSON.stringify(log.details, null, 2)}
                                  </pre>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Save Button Fixed at Bottom */}
                <div className="mt-auto sticky bottom-0 bg-off-white pb-4 pt-4 border-t border-stone/30 flex justify-end">
                   <button
                    onClick={handleSave}
                    disabled={saving || loading}
                    className="btn-primary text-sm gap-2 disabled:opacity-50 px-8"
                  >
                    {saving
                      ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      : <Save className="w-4 h-4" />}
                    {saving ? 'Saving...' : 'Save User'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
  );
}
