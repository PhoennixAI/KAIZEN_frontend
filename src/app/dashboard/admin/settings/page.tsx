'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Shield, BookOpen, FileText, Sliders, Check, Lock, Palette, Accessibility, User as UserIcon } from 'lucide-react';
import {
  AdminRolesDashboard,
  AdminOnboardingDashboard,
  AdminPoliciesDashboard,
  AccountProfileSettings,
  SecuritySettings,
  AppearanceSettings,
  AccessibilitySettings,
  useAuthUser
} from '@/components/dashboards';

type SettingsTab = 'profile' | 'security' | 'appearance' | 'accessibility' | 'general' | 'roles' | 'onboarding' | 'policies';

function AdminSettingsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab');

  const user = useAuthUser('admin');
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');

  useEffect(() => {
    if (!user) return;
    let targetTab = tabParam || 'general';
    
    // Redirect if they don't have permission for the requested tab
    if (targetTab === 'roles' && !user.permissions.includes('view_roles')) targetTab = 'general';
    if (targetTab === 'onboarding' && !user.permissions.includes('view_onboarding')) targetTab = 'general';
    if (targetTab === 'policies' && !user.permissions.includes('view_policies')) targetTab = 'general';

    if (['profile', 'security', 'appearance', 'accessibility', 'roles', 'onboarding', 'policies', 'general'].includes(targetTab)) {
      setActiveTab(targetTab as any);
    }
  }, [tabParam, user]);

  const handleTabChange = (tab: SettingsTab) => {
    setActiveTab(tab);
    router.push(`/dashboard/admin/settings?tab=${tab}`, { scroll: false });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="font-display text-3xl uppercase tracking-tight text-ink dark:text-white">Settings & Governance</h1>
        <p className="font-mono text-xs text-ink-4 uppercase tracking-wider mt-1">
          Manage system configurations, user roles, onboarding profiles, and policy documents in one place.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-6 items-start">
        {/* Left Side Menu */}
        <div className="w-full md:w-64 bg-white dark:bg-ink-2 rounded-2xl border border-stone/60 dark:border-stone/20 p-3 space-y-1 shrink-0 shadow-xs">
          <div className="px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-ink-4">PERSONAL</div>

          <button
            type="button"
            onClick={() => handleTabChange('profile')}
            className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-mono text-sm transition-all duration-200 text-left ${
              activeTab === 'profile'
                ? 'bg-[#556970]/15 text-[#556970] dark:text-white font-medium border-l-4 border-[#556970] shadow-2xs'
                : 'text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone/20 dark:hover:bg-slate-dark/30'
            }`}
          >
            <span className="flex items-center gap-3">
              <UserIcon className="w-4 h-4" />
              <span>Account / Profile</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('security')}
            className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-mono text-sm transition-all duration-200 text-left ${
              activeTab === 'security'
                ? 'bg-[#556970]/15 text-[#556970] dark:text-white font-medium border-l-4 border-[#556970] shadow-2xs'
                : 'text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone/20 dark:hover:bg-slate-dark/30'
            }`}
          >
            <span className="flex items-center gap-3">
              <Lock className="w-4 h-4" />
              <span>Security</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('appearance')}
            className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-mono text-sm transition-all duration-200 text-left ${
              activeTab === 'appearance'
                ? 'bg-[#556970]/15 text-[#556970] dark:text-white font-medium border-l-4 border-[#556970] shadow-2xs'
                : 'text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone/20 dark:hover:bg-slate-dark/30'
            }`}
          >
            <span className="flex items-center gap-3">
              <Palette className="w-4 h-4" />
              <span>Appearance</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('accessibility')}
            className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-mono text-sm transition-all duration-200 text-left ${
              activeTab === 'accessibility'
                ? 'bg-[#556970]/15 text-[#556970] dark:text-white font-medium border-l-4 border-[#556970] shadow-2xs'
                : 'text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone/20 dark:hover:bg-slate-dark/30'
            }`}
          >
            <span className="flex items-center gap-3">
              <Accessibility className="w-4 h-4" />
              <span>Accessibility</span>
            </span>
          </button>

          <div className="px-3 pt-3 pb-1 font-mono text-[10px] uppercase tracking-widest text-ink-4">SYSTEM SETTINGS</div>

          <button
            type="button"
            onClick={() => handleTabChange('general')}
            className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-mono text-sm transition-all duration-200 text-left ${
              activeTab === 'general'
                ? 'bg-[#556970]/15 text-[#556970] dark:text-white font-medium border-l-4 border-[#556970] shadow-2xs'
                : 'text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone/20 dark:hover:bg-slate-dark/30'
            }`}
          >
            <span className="flex items-center gap-3">
              <Sliders className="w-4 h-4" />
              <span>General Settings</span>
            </span>
          </button>

          <div className="px-3 pt-3 pb-1 font-mono text-[10px] uppercase tracking-widest text-ink-4">GOVERNANCE</div>

          {user?.permissions.includes('view_roles') && (
            <button
              type="button"
              onClick={() => handleTabChange('roles')}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-mono text-sm transition-all duration-200 text-left ${
                activeTab === 'roles'
                  ? 'bg-[#556970]/15 text-[#556970] dark:text-white font-medium border-l-4 border-[#556970] shadow-2xs'
                  : 'text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone/20 dark:hover:bg-slate-dark/30'
              }`}
            >
              <span className="flex items-center gap-3">
                <Shield className="w-4 h-4" />
                <span>Roles & Permissions</span>
              </span>
            </button>
          )}

          {user?.permissions.includes('view_onboarding') && (
            <button
              type="button"
              onClick={() => handleTabChange('onboarding')}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-mono text-sm transition-all duration-200 text-left ${
                activeTab === 'onboarding'
                  ? 'bg-[#556970]/15 text-[#556970] dark:text-white font-medium border-l-4 border-[#556970] shadow-2xs'
                  : 'text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone/20 dark:hover:bg-slate-dark/30'
              }`}
            >
              <span className="flex items-center gap-3">
                <BookOpen className="w-4 h-4" />
                <span>Onboarding</span>
              </span>
            </button>
          )}

          {user?.permissions.includes('view_policies') && (
            <button
              type="button"
              onClick={() => handleTabChange('policies')}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-mono text-sm transition-all duration-200 text-left ${
                activeTab === 'policies'
                  ? 'bg-[#556970]/15 text-[#556970] dark:text-white font-medium border-l-4 border-[#556970] shadow-2xs'
                  : 'text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone/20 dark:hover:bg-slate-dark/30'
              }`}
            >
              <span className="flex items-center gap-3">
                <FileText className="w-4 h-4" />
                <span>Policies</span>
              </span>
            </button>
          )}
        </div>

        {/* Right Hand Side Display Panel */}
        <div className={`flex-1 w-full dark:bg-ink-2 rounded-2xl border border-stone/60 dark:border-stone/20 min-w-0 shadow-xs ${
          ['profile', 'security', 'appearance', 'accessibility'].includes(activeTab) ? 'bg-off-white' : 'bg-white p-6 sm:p-8'
        }`}>
          {activeTab === 'profile' && <AccountProfileSettings />}
          {activeTab === 'security' && <SecuritySettings />}
          {activeTab === 'appearance' && <AppearanceSettings />}
          {activeTab === 'accessibility' && <AccessibilitySettings />}

          {activeTab === 'general' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-stone/40 dark:border-stone/20 pb-4">
                <h2 className="font-display text-xl uppercase tracking-tight text-ink dark:text-white">Workspace Configuration</h2>
                <p className="font-mono text-xs text-ink-4 mt-1">General system parameters and theme configurations for KAIZEN OS.</p>
              </div>

              
            </div>
          )}

          {activeTab === 'roles' && (
            <div className="animate-in fade-in duration-200">
              <AdminRolesDashboard />
            </div>
          )}

          {activeTab === 'onboarding' && (
            <div className="animate-in fade-in duration-200">
              <AdminOnboardingDashboard />
            </div>
          )}

          {activeTab === 'policies' && (
            <div className="animate-in fade-in duration-200">
              <AdminPoliciesDashboard />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminSettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center font-mono text-xs uppercase tracking-widest text-ink-4 animate-pulse">
          Loading settings...
        </div>
      }
    >
      <AdminSettingsContent />
    </Suspense>
  );
}
