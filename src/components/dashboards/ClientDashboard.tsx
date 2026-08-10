'use client';

import React from 'react';
import { FolderKanban, Activity, Clock } from 'lucide-react';
import { useAuthUser } from './useAuthUser';
import { DashboardShell, LoadingScreen } from './DashboardShell';

export function ClientDashboard() {
  const user = useAuthUser('client');
  if (!user) return <LoadingScreen />;

  return (
    <DashboardShell user={user} accentColor="bg-blue-50 text-blue-600" role="Client">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="font-body text-2xl font-light text-ink dark:text-off-white">Good to see you, {user.first_name}.</h1>
          <p className="font-mono text-xs text-ink-4 uppercase tracking-widest mt-1">Client Portal</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          {[
            { label: 'Active Projects', value: '3', icon: <FolderKanban className="w-5 h-5" />, color: 'text-olive' },
            { label: 'Open Requests', value: '1', icon: <Activity className="w-5 h-5" />, color: 'text-slate dark:text-slate-light' },
            { label: 'Last Update', value: 'Today', icon: <Clock className="w-5 h-5" />, color: 'text-slate-light' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-5 shadow-sm">
              <div className={`${stat.color} mb-3`}>{stat.icon}</div>
              <div className="text-2xl font-body font-light text-ink dark:text-off-white mb-1">{stat.value}</div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-ink-4">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-5 shadow-sm mb-5">
          <h3 className="font-mono text-xs uppercase tracking-wider text-ink-4 mb-4">Your Projects</h3>
          <div className="space-y-3">
            {[
              { name: 'Brand Refresh Campaign', progress: 75, status: 'In Progress' },
              { name: 'Website Redesign Phase 2', progress: 40, status: 'In Progress' },
              { name: 'Q3 Marketing Strategy', progress: 100, status: 'Completed' },
            ].map((project) => (
              <div key={project.name} className="py-3 border-b border-stone/40 dark:border-stone/20 last:border-0">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-body text-ink dark:text-off-white">{project.name}</span>
                  <span className={`badge ${project.status === 'Completed' ? 'badge-active' : 'badge-invited'}`}>{project.status}</span>
                </div>
                <div className="w-full bg-fog dark:bg-slate-dark/50 rounded-full h-1.5">
                  <div className="bg-olive h-1.5 rounded-full transition-all" style={{ width: `${project.progress}%` }} />
                </div>
                <div className="text-[10px] font-mono text-ink-4 mt-1">{project.progress}% complete</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
