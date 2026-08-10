'use client';

import { ReactNode } from 'react';
import { DashboardShell, useAuthUser } from '@/components/dashboards';

export default function AdminLayout({ children }: { children: ReactNode }) {
  const authUser = useAuthUser();
  
  if (!authUser) {
    return (
      <div className="min-h-screen bg-off-white flex items-center justify-center">
        <div className="font-mono text-xs uppercase tracking-widest text-ink-4 animate-pulse">Loading...</div>
      </div>
    );
  }

  return (
    <DashboardShell user={authUser} accentColor="bg-slate-dark/20 text-slate-dark" role="Admin">
      {children}
    </DashboardShell>
  );
}
