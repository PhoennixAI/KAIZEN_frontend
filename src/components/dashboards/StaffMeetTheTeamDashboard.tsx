'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search02Icon } from 'hugeicons-react';
import { useAuthUser } from './useAuthUser';
import { DashboardShell, LoadingScreen } from './DashboardShell';
import api from '@/lib/api';

const getAvatarUrl = (url?: string | null) => {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const baseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002/api').replace('/api', '');
  return `${baseUrl}${url.startsWith('/') ? '' : '/'}${url}`;
};

export function StaffMeetTheTeamDashboard() {
  const user = useAuthUser('staff', 'view_team_directory');
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    api.get('/users/team')
      .then(res => {
        if (res.data?.success && Array.isArray(res.data.data)) {
          const bgOptions = ['bg-slate-dark', 'bg-slate', 'bg-slate-light', 'bg-olive-dark', 'bg-stone'];
          const mapped = res.data.data.map((u: any, idx: number) => {
            const firstName = u.first_name || '';
            const lastName = u.last_name || '';
            const name = u.preferred_name?.trim() || `${firstName} ${lastName}`.trim() || u.email;
            const role = u.job_title || (Array.isArray(u.roles) && u.roles.length > 0 ? u.roles.join(', ') : 'Team Member');
            const rawDept = u.department?.trim() || 'General';
            const department = rawDept.toUpperCase();
            
            const initials = `${firstName[0] || ''}${lastName[0] || ''}`.toUpperCase() || name.slice(0, 2).toUpperCase() || 'U';
            const bg = bgOptions[idx % bgOptions.length];
            const quote = u.ask_me_about ? `Ask me about ${u.ask_me_about}` : u.bio || 'Happy to collaborate and help anytime!';

            return {
              id: u.id,
              name,
              firstName: firstName || name,
              lastName,
              role,
              category: department,
              initials,
              bg,
              avatarUrl: u.avatar_url,
              quote,
              email: u.email,
              buddyId: u.buddy_id,
              buddyName: u.buddy_first_name ? `${u.buddy_first_name} ${u.buddy_last_name || ''}`.trim() : null
            };
          });
          setTeamMembers(mapped);
        }
      })
      .catch(err => console.error('Failed to fetch team members:', err))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) return <LoadingScreen />;

  const filteredMembers = teamMembers.filter((member) => {
    const matchesCategory = activeCategory === 'ALL' || member.category === activeCategory;
    const matchesSearch = member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          member.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          member.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          member.email.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const dynamicCategories = Array.from(new Set(teamMembers.map(m => m.category))).sort();
  const categories = ['ALL', ...dynamicCategories];

  // Determine work buddy: first check if someone is assigned as current user's buddy, or find matching buddy
  const currentMember = teamMembers.find(m => m.id === user.id);
  const buddy = currentMember?.buddyId ? teamMembers.find(m => m.id === currentMember.buddyId) : (teamMembers.find(m => m.id !== user.id) || null);

  return (
    <DashboardShell user={user} accentColor="bg-olive/20 text-olive-dark" role="Staff" activeNav="team">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Highlight Banner / Card: YOUR WORK BUDDY */}
        {buddy ? (
          <div className="bg-gradient-to-r from-fog to-white dark:from-[#1A1F22] dark:to-[#22282C] rounded-xl border border-stone/60 dark:border-stone/20 p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-4 min-w-0">
              <div className="relative shrink-0">
                {buddy.avatarUrl ? (
                  <img
                    src={getAvatarUrl(buddy.avatarUrl)!}
                    alt={buddy.name}
                    className="w-12 h-12 rounded-full object-cover border border-stone/40"
                  />
                ) : (
                  <div className={`w-12 h-12 rounded-full ${buddy.bg || 'bg-olive-dark'} text-white flex items-center justify-center font-mono text-sm font-semibold`}>
                    {buddy.initials}
                  </div>
                )}
                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-ink-4 font-semibold mb-0.5">
                  YOUR WORK BUDDY
                </div>
                <div className="font-serif text-xl font-normal text-ink dark:text-off-white">{buddy.name}</div>
                <div className="font-mono text-xs text-ink-4 mb-2">{buddy.role}</div>
                <p className="font-body italic text-xs text-ink/80 dark:text-off-white/80">
                  &ldquo;{buddy.quote}&rdquo;
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
              <button 
                onClick={() => router.push('/dashboard/staff/messages')}
                className="bg-olive hover:bg-olive-dark text-white font-mono text-xs uppercase tracking-wider px-5 py-2.5 rounded-lg font-medium transition-colors shadow-xs"
              >
                MESSAGE
              </button>
              <button 
                onClick={() => router.push('/dashboard/staff/calendar')}
                className="border border-stone/80 dark:border-stone/30 text-ink/70 dark:text-off-white/70 hover:text-ink dark:hover:text-off-white font-mono text-xs uppercase tracking-wider px-4 py-2.5 rounded-lg font-medium transition-colors"
              >
                SCHEDULE COFFEE
              </button>
            </div>
          </div>
        ) : null}

        {/* Search & Filter bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <div className="relative flex-1">
            <Search02Icon className="w-4 h-4 text-ink-4 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, role, email or department"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white dark:bg-[#1A1F22] text-ink dark:text-off-white placeholder:text-ink-4 text-sm font-mono py-2.5 pl-10 pr-4 rounded-full border border-stone/60 dark:border-stone/20 outline-none focus:border-olive transition-colors shadow-2xs"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`font-mono text-[11px] uppercase tracking-wider px-4 py-2 rounded-full transition-all shrink-0 ${
                  activeCategory === cat
                    ? 'bg-slate-dark dark:bg-olive text-white font-semibold shadow-xs'
                    : 'bg-white dark:bg-[#1A1F22] text-ink-4 border border-stone/60 dark:border-stone/20 hover:text-ink dark:hover:text-off-white hover:border-slate'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Team Members grouped by category/department */}
        {loading ? (
          <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-8 text-center font-mono text-xs text-ink-4">
            Loading team members from directory...
          </div>
        ) : dynamicCategories.length === 0 ? (
          <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-8 text-center font-mono text-xs text-ink-4">
            No team members found in the directory.
          </div>
        ) : (
          dynamicCategories.map((cat) => {
            const categoryMembers = filteredMembers.filter((m) => m.category === cat);
            if (activeCategory !== 'ALL' && activeCategory !== cat) return null;
            if (categoryMembers.length === 0 && activeCategory !== 'ALL') return null;

            return (
              <div key={cat} className="space-y-3">
                <h2 className="font-mono text-[11px] uppercase tracking-widest text-ink-4 font-medium flex items-center gap-3 after:h-px after:bg-stone/30 dark:after:bg-stone/20 after:flex-1">
                  {cat} ({categoryMembers.length})
                </h2>

                {categoryMembers.length === 0 ? (
                  <div className="font-body italic text-xs text-ink-4 py-4">No team members matching your search in this department.</div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {categoryMembers.map((member, idx) => (
                      <div
                        key={member.id || `${member.name}-${idx}`}
                        className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-5 shadow-xs flex flex-col justify-between space-y-4 hover:border-olive/50 transition-colors"
                      >
                        <div>
                          <div className="flex items-center gap-3 mb-3">
                            {member.avatarUrl ? (
                              <img
                                src={getAvatarUrl(member.avatarUrl)!}
                                alt={member.name}
                                className="w-10 h-10 rounded-full object-cover border border-stone/30 shrink-0"
                              />
                            ) : (
                              <div className={`w-10 h-10 rounded-full ${member.bg} text-white flex items-center justify-center font-mono text-xs font-semibold shrink-0`}>
                                {member.initials}
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="font-body text-sm font-semibold text-ink dark:text-off-white truncate">{member.name}</div>
                              <div className="font-mono text-[10px] text-ink-4 uppercase tracking-wider truncate">{member.role}</div>
                            </div>
                          </div>

                          <p className="font-body italic text-xs text-ink/70 dark:text-off-white/70 leading-relaxed border-l-2 border-stone/40 dark:border-stone/30 pl-3 py-1 line-clamp-3">
                            &ldquo;{member.quote}&rdquo;
                          </p>
                        </div>

                        <button 
                          onClick={() => router.push('/dashboard/staff/messages')}
                          className="w-full border border-stone/80 dark:border-stone/30 text-ink-4 hover:text-ink dark:hover:text-off-white hover:border-slate transition-colors font-mono text-[10px] uppercase px-3 py-2 rounded-lg tracking-wider font-semibold cursor-pointer"
                        >
                          MESSAGE
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}

      </div>
    </DashboardShell>
  );
}
