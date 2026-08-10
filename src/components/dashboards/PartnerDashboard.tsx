'use client';

import React from 'react';
import { FolderKanban, TrendingUp, Activity, ChevronRight } from 'lucide-react';
import { useAuthUser } from './useAuthUser';
import { DashboardShell, LoadingScreen } from './DashboardShell';

export function PartnerDashboard() {
  const user = useAuthUser('partner');
  if (!user) return <LoadingScreen />;

  return (
    <DashboardShell user={user} accentColor="bg-purple-50 text-purple-600" role="Partner">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="font-body text-2xl font-light text-ink dark:text-off-white">Partner Hub, {user.first_name}.</h1>
          <p className="font-mono text-xs text-ink-4 uppercase tracking-widest mt-1">Partner Collaboration Portal</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          {[
            { label: 'Shared Projects', value: '2', icon: <FolderKanban className="w-5 h-5" />, color: 'text-olive' },
            { label: 'Deliverables', value: '5', icon: <TrendingUp className="w-5 h-5" />, color: 'text-slate dark:text-slate-light' },
            { label: 'Messages', value: '3', icon: <Activity className="w-5 h-5" />, color: 'text-slate-light' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-5 shadow-sm">
              <div className={`${stat.color} mb-3`}>{stat.icon}</div>
              <div className="text-2xl font-body font-light text-ink dark:text-off-white mb-1">{stat.value}</div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-ink-4">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-5 shadow-sm">
            <h3 className="font-mono text-xs uppercase tracking-wider text-ink-4 mb-4">Collaboration Projects</h3>
            <div className="space-y-3">
              {[
                { name: 'Joint Go-to-Market Plan', role: 'Co-lead', status: 'Active' },
                { name: 'Technical Integration', role: 'Contributor', status: 'Review' },
              ].map((p) => (
                <div key={p.name} className="py-2.5 border-b border-stone/40 dark:border-stone/20 last:border-0 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-body text-ink dark:text-off-white">{p.name}</div>
                    <div className="text-[10px] font-mono text-ink-4">{p.role}</div>
                  </div>
                  <span className={`badge ${p.status === 'Active' ? 'badge-active' : 'badge-invited'}`}>{p.status}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-5 shadow-sm">
            <h3 className="font-mono text-xs uppercase tracking-wider text-ink-4 mb-4">Shared Resources</h3>
            <div className="space-y-2">
              {['Brand Guidelines v2.1', 'API Documentation', 'Integration Specs', 'Q3 Roadmap'].map((res) => (
                <button key={res} className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-mono text-ink-2 dark:text-off-white hover:bg-fog dark:hover:bg-slate-dark/50 transition-colors flex items-center justify-between">
                  {res}
                  <ChevronRight className="w-3.5 h-3.5 text-ink-4" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
