'use client';

import React from 'react';
import { LegalDocument01Icon, Location01Icon, HeadsetIcon } from 'hugeicons-react';
import { Check } from 'lucide-react';
import { useAuthUser } from './useAuthUser';
import { DashboardShell, LoadingScreen } from './DashboardShell';

export function StaffDashboard() {
  const user = useAuthUser('staff');
  if (!user) return <LoadingScreen />;

  const firstName = user.first_name || 'Lena';

  const onboardingTasks = [
    {
      step: 1,
      title: 'Read the welcome brief',
      subtitle: 'Company overview, values, and how we work',
      status: 'completed',
    },
    {
      step: 2,
      title: 'Complete your profile',
      subtitle: 'Company overview, values, and how we work',
      status: 'active',
    },
    {
      step: 3,
      title: 'Sign company policies',
      subtitle: 'Employee handbook, data protection, NDA',
      status: 'pending',
    },
    {
      step: 4,
      title: 'Set up your tools',
      subtitle: 'GitHub, Bitwarden, Supabase, Vercel, Render',
      status: 'pending',
    },
    {
      step: 5,
      title: 'Review your Week 1 plan',
      subtitle: 'Day-by-day schedule and first assignments',
      status: 'pending',
    },
    {
      step: 6,
      title: 'Mark yourself ready',
      subtitle: 'Confirm setup complete and join the team',
      status: 'pending',
    },
  ];

  const teamMembers = [
    { name: 'Valerie Wilcox', role: 'Founder & MD', initials: 'VW', bg: 'bg-slate-800' },
    { name: 'Precious Onwukwe', role: 'Lead Software Eng', initials: 'PO', bg: 'bg-[#556970]' },
    { name: 'Mayah Shobooye', role: 'Junior Product Designer', initials: 'MS', bg: 'bg-[#47B881]' },
    { name: 'Gbemsi', role: 'Sales & Comms', initials: 'GB', bg: 'bg-[#ABA944]' },
  ];

  const todaySchedule = [
    { time: '10:00', title: 'Welcome call with Valerie', sub: 'Google Meet · 30 min' },
    { time: '11:30', title: 'Tools walkthrough with Precious', sub: 'Google Meet · 45 min' },
    { time: '14:00', title: 'Team intro — coffee chat', sub: 'In person · Informal' },
  ];

  const quickLinks = [
    { title: 'Employee handbook', icon: <LegalDocument01Icon className="w-4 h-4 text-[#6B7477] dark:text-ink-4 shrink-0" />, href: '/dashboard/staff/policies' },
    { title: 'Office guide & floor plan', icon: <Location01Icon className="w-4 h-4 text-[#6B7477] dark:text-ink-4 shrink-0" />, href: '#' },
    { title: 'Get support', icon: <HeadsetIcon className="w-4 h-4 text-[#6B7477] dark:text-ink-4 shrink-0" />, href: '#' },
  ];

  return (
    <DashboardShell user={user} accentColor="bg-olive/20 text-olive-dark" role="Staff" activeNav="home">
      <div className="max-w-7xl mx-auto pb-12 pt-2">
        
        {/* 12-Column Grid Layout: 7 Columns Left, 5 Columns Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT COLUMN (lg:col-span-7) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Top Greeting Hero Card (Col Span 7) */}
            <div 
              className="p-6 sm:p-7 rounded-xl relative overflow-hidden shadow-xs text-white flex flex-col justify-center min-h-[155px] border border-stone/20"
              style={{ background: 'linear-gradient(80.6deg, #556970 47.88%, #aba944)' }}
            >
              <div className="relative z-10 max-w-[450px]">
                <h1 className="font-serif text-xl sm:text-[22px] font-semibold text-white mb-1.5 leading-[1.4] tracking-wide">
                  Welcome to PhoennixAI, {firstName}.
                </h1>
                <p className="font-body italic text-xs sm:text-[13px] text-[#E5E7E6] dark:text-stone-200/90 leading-[1.5]">
                  We&apos;re glad you&apos;re here. This is your onboarding workspace — follow the steps below to get set up. Each step takes a few minutes, and you can come back to any of them at any time.
                </p>
              </div>

              {/* Abstract Graphic Background on Right */}
              <div className="absolute right-0 top-0 bottom-0 pointer-events-none flex items-center justify-end z-0">
                <img src="/UI/abstract/abstract_logo.svg" alt="" className="h-full w-auto object-cover opacity-90 scale-105 origin-right" />
              </div>

              {/* Graphic Branding Unit */}
              <div className="absolute right-5 bottom-4 flex items-center gap-2 pointer-events-none opacity-95 select-none z-10">
                <span className="font-sans text-2xl font-black tracking-wider flex items-center">
                  <span className="text-white">KAIZEN </span>
                  <span className="text-[#aba944] ml-1">OS</span>
                </span>
              </div>
            </div>

            {/* Your Onboarding Progress Section */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2.5">
                <h2 className="font-mono text-xs uppercase tracking-widest text-[#1F2426] dark:text-off-white font-medium">
                  Your onboarding progress
                </h2>
                <span className="font-mono text-xs text-[#6B7477] dark:text-ink-4">
                  Step 2 of 6 &middot; Profile setup
                </span>
              </div>
              
              {/* 6-Segment Progress Indicator */}
              <div className="grid grid-cols-6 gap-2">
                {[1, 2, 3, 4, 5, 6].map((step) => (
                  <div
                    key={step}
                    className={`h-[4px] rounded-full transition-all duration-300 ${
                      step === 1
                        ? 'bg-[#47B881]' // Completed
                        : step === 2
                        ? 'bg-[#ABA944]' // Active
                        : 'bg-[#D6D5C8]/60 dark:bg-stone/20' // Pending
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Stacked Onboarding Checklist Cards */}
            <div className="space-y-3">
              {onboardingTasks.map((task) => {
                let badgeContent;
                let cardStyles = 'bg-white dark:bg-[#1A1F22] border-stone/60 dark:border-stone/20 hover:border-slate/40 text-[#1F2426] dark:text-off-white shadow-2xs';
                let titleStyles = 'font-serif text-[14px] font-normal text-[#1F2426] dark:text-off-white';
                let subStyles = 'font-mono text-[11px] text-[#6B7477] dark:text-ink-4';

                if (task.status === 'completed') {
                  badgeContent = (
                    <div className="w-6 h-6 rounded-full bg-[#47B881] text-white flex items-center justify-center shrink-0 shadow-2xs">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  );
                  cardStyles += ' opacity-65 dark:opacity-55';
                  titleStyles = 'font-serif text-[14px] font-light text-[#1F2426]/70 dark:text-off-white/70';
                  subStyles = 'font-mono text-[11px] text-[#6B7477]/70 dark:text-ink-4/70';
                } else if (task.status === 'active') {
                  badgeContent = (
                    <div className="w-6 h-6 rounded-full bg-[#ABA944] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 shadow-2xs">
                      {task.step}
                    </div>
                  );
                  cardStyles = 'bg-white dark:bg-[#1A1F22] border-[#ABA944] dark:border-[#ABA944]/70 ring-1 ring-[#ABA944]/20 text-[#1F2426] dark:text-off-white shadow-xs';
                } else {
                  badgeContent = (
                    <div className="w-6 h-6 rounded-full bg-[#607379] dark:bg-slate-700 text-white font-mono text-xs font-medium flex items-center justify-center shrink-0 shadow-2xs">
                      {task.step}
                    </div>
                  );
                }

                return (
                  <div
                    key={task.step}
                    className={`rounded-lg border px-4 py-3 sm:py-3.5 transition-all flex items-center gap-3.5 cursor-pointer ${cardStyles}`}
                  >
                    {badgeContent}
                    <div className="min-w-0 flex-1">
                      <h3 className={`truncate ${titleStyles} leading-tight`}>{task.title}</h3>
                      <p className={`truncate mt-1 ${subStyles} leading-tight`}>{task.subtitle}</p>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>

          {/* RIGHT COLUMN (lg:col-span-5) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* MEET THE TEAM */}
            <div>
              <h2 className="font-mono text-xs uppercase tracking-widest text-[#1F2426] dark:text-off-white font-medium mb-3">
                Meet the team
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {teamMembers.map((member) => (
                  <div
                    key={member.name}
                    className="bg-white dark:bg-[#1A1F22] rounded-lg border border-stone/60 dark:border-stone/20 p-3 flex items-center gap-3 shadow-2xs hover:border-slate/40 transition-colors"
                  >
                    <div className={`w-8 h-8 rounded-lg ${member.bg} text-white font-serif text-xs font-semibold flex items-center justify-center shrink-0 shadow-2xs`}>
                      {member.initials}
                    </div>
                    <div className="min-w-0">
                      <div className="font-serif text-[13px] font-medium text-[#1F2426] dark:text-off-white truncate leading-tight">{member.name}</div>
                      <div className="font-mono text-[10px] text-[#6B7477] dark:text-ink-4 truncate mt-1 leading-tight">{member.role}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* TODAY'S SCHEDULE */}
            <div>
              <h2 className="font-mono text-xs uppercase tracking-widest text-[#1F2426] dark:text-off-white font-medium mb-3">
                Today&apos;s Schedule
              </h2>
              <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 px-5 py-2 shadow-2xs divide-y divide-stone/30 dark:divide-stone/20">
                {todaySchedule.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3.5 py-3.5"
                  >
                    <div className="font-mono text-xs font-semibold text-[#6B7477] dark:text-ink-4 w-12 pt-0.5 shrink-0">
                      {item.time}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-serif text-[14px] text-[#1F2426] dark:text-off-white font-normal truncate leading-tight">{item.title}</div>
                      <div className="font-mono text-[11px] text-[#6B7477] dark:text-ink-4 mt-1 leading-tight">{item.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* QUICK LINKS */}
            <div>
              <h2 className="font-mono text-xs uppercase tracking-widest text-[#1F2426] dark:text-off-white font-medium mb-3">
                Quick links
              </h2>
              <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-1.5 shadow-2xs divide-y divide-stone/30 dark:divide-stone/20">
                {quickLinks.map((link) => (
                  <a
                    key={link.title}
                    href={link.href}
                    className="flex items-center gap-3 px-3.5 py-3 rounded-lg text-[#1F2426] dark:text-off-white hover:bg-fog/50 dark:hover:bg-slate-dark/40 transition-colors font-serif text-[14px] font-normal"
                  >
                    <span className="p-1.5 rounded-md bg-stone/20 dark:bg-stone/10 shrink-0">
                      {link.icon}
                    </span>
                    <span className="truncate">{link.title}</span>
                  </a>
                ))}
              </div>
            </div>

          </div>

        </div>
      </div>
    </DashboardShell>
  );
}
