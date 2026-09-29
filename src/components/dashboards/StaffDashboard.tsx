'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LegalDocument01Icon, Location01Icon, HeadsetIcon, Calendar01Icon, ArrowRight01Icon } from 'hugeicons-react';
import { Check, ExternalLink } from 'lucide-react';
import { useAuthUser } from './useAuthUser';
import { DashboardShell, LoadingScreen } from './DashboardShell';
import { StaffOnboardingModal, OnboardingStepData } from './StaffOnboardingModal';
import { EventDetailModal } from './EventDetailModal';
import { useVideoStore } from '@/store/videoStore';
import { toast } from '@/lib/toast';
import api from '@/lib/api';

const ONBOARDING_STORAGE_KEY = 'kaizen_staff_onboarding_state';

const getAvatarUrl = (url?: string | null) => {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const baseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002/api').replace('/api', '');
  return `${baseUrl}${url.startsWith('/') ? '' : '/'}${url}`;
};

export function StaffDashboard() {
  const user = useAuthUser('staff');
  const router = useRouter();
  const [isOnboardingModalOpen, setIsOnboardingModalOpen] = useState(false);
  const [selectedOnboardingStep, setSelectedOnboardingStep] = useState(1);
  const [onboardingStepsState, setOnboardingStepsState] = useState<OnboardingStepData[] | null>(null);

  // Dynamic Data States
  const [teamMembers, setTeamMembers] = useState<any[]>([
    { id: '1', name: 'Valerie Wilcox', role: 'FOUNDER & MD', initials: 'VW', bg: 'bg-slate-800', avatar_url: '/avatars/valerie.jpg' },
    { id: '2', name: 'Precious Onwukwe', role: 'LEAD SOFTWARE ENG', initials: 'PO', bg: 'bg-[#556970]', avatar_url: '/avatars/precious.jpg' },
    { id: '3', name: 'Mayah Shobooye', role: 'JUNIOR PRODUCT DESIGNER', initials: 'MS', bg: 'bg-[#47B881]', avatar_url: null },
    { id: '4', name: 'Gbemsi', role: 'SALES & COMMS', initials: 'GB', bg: 'bg-[#ABA944]', avatar_url: null },
  ]);
  const [todaySchedule, setTodaySchedule] = useState<any[]>([]);
  const [isFutureSchedule, setIsFutureSchedule] = useState(false);
  const [onboardingProfile, setOnboardingProfile] = useState<any>(null);
  const [selectedScheduleEvent, setSelectedScheduleEvent] = useState<any | null>(null);
  const { setActiveCall } = useVideoStore();

  const handleJoinVideoCall = async (roomId: string, title: string) => {
    try {
      const { data } = await api.post('/video/token', {
        roomName: roomId,
        participantName: user ? `${user.first_name} ${user.last_name}` : 'Staff Member'
      });

      setActiveCall({
        roomId,
        roomTitle: `Meeting: ${title}`,
        token: data.token,
        serverUrl: data.serverUrl || process.env.NEXT_PUBLIC_LIVEKIT_URL || '',
        isMinimized: false,
        isAudioOnly: false,
        callType: 'channel'
      });
    } catch (error) {
      toast.error('Error', 'Failed to join video call');
      console.error(error);
    }
  };

  // Load saved onboarding state
  useEffect(() => {
    try {
      const saved = localStorage.getItem(ONBOARDING_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === 6) {
          setOnboardingStepsState(parsed);
        }
      }
    } catch (e) {
      console.error('Failed to load onboarding state:', e);
    }
  }, []);

  // Fetch Actual Team Members
  useEffect(() => {
    const fetchTeam = async () => {
      try {
        let usersData: any[] = [];
        try {
          const res = await api.get('/users/team');
          if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
            usersData = res.data.data;
          }
        } catch (e) {
          const res = await api.get('/users');
          if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
            usersData = res.data.data;
          }
        }

        if (usersData.length > 0) {
          const bgColors = ['bg-slate-800', 'bg-[#556970]', 'bg-[#47B881]', 'bg-[#ABA944]', 'bg-[#415C5A]', 'bg-emerald-700', 'bg-slate-700'];
          const mapped = usersData.map((u: any, idx: number) => {
            const first = u.first_name || '';
            const last = u.last_name || '';
            const fullName = u.preferred_name?.trim() || `${first} ${last}`.trim() || u.email || 'Team Member';
            const initials = `${first?.[0] || u.email?.[0] || 'U'}${last?.[0] || ''}`.toUpperCase();
            const role = u.job_title || (Array.isArray(u.roles) ? (typeof u.roles[0] === 'string' ? u.roles[0] : u.roles[0]?.name) : 'Team Member');

            let avatar = u.avatar_url;
            if (!avatar) {
              if (fullName.toLowerCase().includes('valerie')) avatar = '/avatars/valerie.jpg';
              else if (fullName.toLowerCase().includes('precious')) avatar = '/avatars/precious.jpg';
            }

            return {
              id: u.id,
              name: fullName,
              role: (role || 'Team Member').toUpperCase(),
              initials,
              bg: bgColors[idx % bgColors.length],
              avatar_url: avatar,
            };
          });
          setTeamMembers(mapped.slice(0, 4));
        }
      } catch (err) {
        console.error('Failed to fetch team members for dashboard:', err);
      }
    };

    fetchTeam();
  }, []);

  // Fetch Real Today's Schedule from Calendar
  useEffect(() => {
    const fetchCalendar = async () => {
      try {
        const res = await api.get('/calendar');
        if (res.data?.success && Array.isArray(res.data.data)) {
          const events = res.data.data;
          const now = new Date();
          const todayYear = now.getFullYear();
          const todayMonth = String(now.getMonth() + 1).padStart(2, '0');
          const todayDay = String(now.getDate()).padStart(2, '0');
          const todayStr = `${todayYear}-${todayMonth}-${todayDay}`;
          const currentHour = now.getHours();
          const currentMinute = now.getMinutes();

          const todayUpcomingEvents = events.filter((ev: any) => {
            if (ev.date_str !== todayStr) return false;

            let evHour = ev.hour;
            let evMinute = 0;
            if (ev.start_time) {
              const parts = ev.start_time.split(':');
              evHour = parseInt(parts[0], 10);
              evMinute = parseInt(parts[1], 10) || 0;
            }

            if (evHour !== undefined && evHour !== null && !isNaN(evHour)) {
              const evTotalMinutes = evHour * 60 + evMinute;
              const currentTotalMinutes = currentHour * 60 + currentMinute;
              if (evTotalMinutes + 30 < currentTotalMinutes) {
                return false;
              }
            }
            return true;
          });

          todayUpcomingEvents.sort((a: any, b: any) => {
            const timeA = a.start_time || `${String(a.hour || 0).padStart(2, '0')}:00`;
            const timeB = b.start_time || `${String(b.hour || 0).padStart(2, '0')}:00`;
            return timeA.localeCompare(timeB);
          });

          let targetEvents = todayUpcomingEvents;
          let showingFuture = false;

          if (targetEvents.length === 0) {
            const futureEvents = events.filter((ev: any) => ev.date_str && ev.date_str > todayStr);
            futureEvents.sort((a: any, b: any) => {
              if (a.date_str !== b.date_str) {
                return a.date_str.localeCompare(b.date_str);
              }
              const timeA = a.start_time || `${String(a.hour || 0).padStart(2, '0')}:00`;
              const timeB = b.start_time || `${String(b.hour || 0).padStart(2, '0')}:00`;
              return timeA.localeCompare(timeB);
            });

            targetEvents = futureEvents.slice(0, 3);
            if (targetEvents.length > 0) {
              showingFuture = true;
            }
          }

          setIsFutureSchedule(showingFuture);

          const formatDateLabel = (dateStr: string) => {
            if (!dateStr) return '';
            const [y, m, d] = dateStr.split('-').map(Number);
            const evDate = new Date(y, m - 1, d);
            const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
            if (evDate.toDateString() === tomorrow.toDateString()) {
              return 'Tomorrow';
            }
            return evDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
          };

          const mapped = targetEvents.map((ev: any) => {
            let timeStr = '10:00';
            if (ev.start_time) {
              timeStr = ev.start_time;
            } else if (ev.hour !== undefined && ev.hour !== null) {
              timeStr = `${String(ev.hour).padStart(2, '0')}:00`;
            }

            let sub = ev.category || 'Meeting';
            if (showingFuture && ev.date_str) {
              sub = `${formatDateLabel(ev.date_str)} · ${sub}`;
            } else if (ev.location) {
              sub += ` · ${ev.location}`;
            } else if (ev.description) {
              sub += ` · ${ev.description}`;
            }

            return {
              id: ev.id,
              time: timeStr,
              timeStr,
              dateStr: ev.date_str || todayStr,
              title: ev.title,
              sub,
              category: ev.category || 'Meeting',
              description: ev.description || '',
              colorBadge: 'bg-olive text-white'
            };
          });

          setTodaySchedule(mapped);
        }
      } catch (err) {
        console.error('Failed to fetch today schedule:', err);
      }
    };

    fetchCalendar();
  }, []);

  // Fetch User's Onboarding Profile for Quick Links
  useEffect(() => {
    const fetchOnboardingProfile = async () => {
      try {
        const res = await api.get('/onboarding/me');
        if (res.data?.success && res.data.data) {
          setOnboardingProfile(res.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch onboarding profile:', err);
      }
    };

    fetchOnboardingProfile();
  }, []);

  if (!user) return <LoadingScreen />;

  const firstName = user.first_name || 'Lena';

  // Base tasks definitions
  const baseTasks = [
    {
      step: 1,
      title: 'Read the welcome brief',
      subtitle: 'Company overview, values, and how we work',
    },
    {
      step: 2,
      title: 'Complete your profile',
      subtitle: 'Company overview, values, and how we work',
    },
    {
      step: 3,
      title: 'Sign company policies',
      subtitle: 'Employee handbook, data protection, NDA',
    },
    {
      step: 4,
      title: 'Set up your tools',
      subtitle: 'GitHub, Bitwarden, Supabase, Vercel, Render',
    },
    {
      step: 5,
      title: 'Review your Week 1 plan',
      subtitle: 'Day-by-day schedule and first assignments',
    },
    {
      step: 6,
      title: 'Mark yourself ready',
      subtitle: 'Confirm setup complete and join the team',
    },
  ];

  // Determine completion and active status per step
  let firstIncompleteFound = false;
  let activeStepNumber = 1;

  const onboardingTasks = baseTasks.map((t) => {
    let isCompleted = false;
    if (onboardingStepsState) {
      const stepData = onboardingStepsState.find(s => s.step === t.step);
      if (stepData) {
        isCompleted = stepData.subTasks.every(st => st.completed) && stepData.subTasks.length > 0;
      }
    } else {
      // Default initial state: Step 1 completed, Step 2 active
      if (t.step === 1) isCompleted = true;
    }

    let status: 'completed' | 'active' | 'pending' = 'pending';
    if (isCompleted) {
      status = 'completed';
    } else if (!firstIncompleteFound) {
      status = 'active';
      activeStepNumber = t.step;
      firstIncompleteFound = true;
    }

    return {
      ...t,
      status,
    };
  });

  if (!firstIncompleteFound) {
    activeStepNumber = 6;
  }

  const activeTaskObj = baseTasks.find(t => t.step === activeStepNumber) || baseTasks[0];

  const handleOpenOnboarding = (stepNumber: number) => {
    setSelectedOnboardingStep(stepNumber);
    setIsOnboardingModalOpen(true);
  };

  const handleOnboardingStateChange = (newSteps: OnboardingStepData[], activeStep: number) => {
    setOnboardingStepsState(newSteps);
    setSelectedOnboardingStep(activeStep);
  };

  // Dynamic Quick Links derived from Onboarding Profile
  const supportEmail = onboardingProfile?.it_support_email || 'it-support@phoennixai.com';
  const handbookUrl = onboardingProfile?.handbook_link || '/dashboard/staff/policies';
  const isHandbookExternal = handbookUrl.startsWith('http://') || handbookUrl.startsWith('https://');

  const quickLinks = [
    {
      title: 'Employee handbook',
      sub: isHandbookExternal ? 'View company handbook' : 'Company handbook & code of conduct',
      icon: <LegalDocument01Icon className="w-4 h-4 text-[#6B7477] dark:text-ink-4 shrink-0" />,
      href: handbookUrl,
      isExternal: isHandbookExternal
    },
    {
      title: 'Office guide & floor plan',
      sub: 'Workspace info & directory',
      icon: <Location01Icon className="w-4 h-4 text-[#6B7477] dark:text-ink-4 shrink-0" />,
      href: onboardingProfile?.workspace_info?.guide_url || '#',
      isExternal: !!(onboardingProfile?.workspace_info?.guide_url?.startsWith('http'))
    },
    {
      title: 'Get support',
      sub: supportEmail,
      icon: <HeadsetIcon className="w-4 h-4 text-[#6B7477] dark:text-ink-4 shrink-0" />,
      href: `mailto:${supportEmail}`,
      isExternal: false
    },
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
                <h1 className="font-display text-2xl sm:text-[28px] font-bold text-white mb-1.5 leading-[1.3] tracking-wide">
                  Welcome to PhoennixAI, {firstName}.
                </h1>
                <p className="font-body italic text-xs sm:text-[13px] text-[#E5E7E6] dark:text-stone-200/90 leading-[1.5]">
                  We&apos;re glad you&apos;re here. This is your onboarding workspace follow the steps below to get set up. Each step takes a few minutes, and you can come back to any of them at any time.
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
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-display text-lg tracking-wide uppercase text-[#1F2426] dark:text-off-white font-semibold">
                  Your onboarding progress
                </span>
                <span className="font-mono text-xs text-[#6B7477] dark:text-ink-4">
                  Step {activeStepNumber} of 6 &middot; {activeTaskObj.title}
                </span>
              </div>

              {/* Steps Progress Segment Bars */}
              <div className="grid grid-cols-6 gap-2 cursor-pointer" onClick={() => handleOpenOnboarding(activeStepNumber)}>
                {onboardingTasks.map((t) => (
                  <div
                    key={t.step}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      t.status === 'completed'
                        ? 'bg-[#47B881]'
                        : t.status === 'active'
                        ? 'bg-[#ABA944]'
                        : 'bg-stone/50 dark:bg-slate-700/60'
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
                let titleStyles = 'font-display text-[16px] font-semibold tracking-wide text-[#1F2426] dark:text-off-white';
                let subStyles = 'font-body text-xs text-[#6B7477] dark:text-ink-4';

                if (task.status === 'completed') {
                  badgeContent = (
                    <div className="w-6 h-6 rounded-full bg-[#47B881] text-white flex items-center justify-center shrink-0 shadow-2xs">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  );
                  cardStyles += ' opacity-65 dark:opacity-55';
                  titleStyles = 'font-display text-[16px] font-normal tracking-wide text-[#1F2426]/70 dark:text-off-white/70';
                  subStyles = 'font-body text-xs text-[#6B7477]/70 dark:text-ink-4/70';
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
                    onClick={() => handleOpenOnboarding(task.step)}
                    className={`rounded-lg border px-4 py-3 sm:py-3.5 transition-all flex items-center gap-3.5 cursor-pointer ${cardStyles}`}
                  >
                    {badgeContent}
                    <div className="min-w-0 flex-1">
                      <h3 className={`truncate ${titleStyles} leading-tight`}>{task.title}</h3>
                      <p className={`truncate mt-0.5 ${subStyles} leading-tight`}>{task.subtitle}</p>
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
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-mono text-xs uppercase tracking-widest text-[#1F2426] dark:text-off-white font-medium">
                  Meet the team
                </h2>
                <button
                  onClick={() => router.push('/dashboard/staff/team')}
                  className="font-mono text-[11px] text-olive hover:text-olive-dark font-medium transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <span>See all</span>
                  <ArrowRight01Icon className="w-3 h-3" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {teamMembers.map((member, idx) => (
                  <div
                    key={member.id || `${member.name}-${idx}`}
                    onClick={() => router.push('/dashboard/staff/team')}
                    className="bg-white dark:bg-[#1A1F22] rounded-lg border border-stone/60 dark:border-stone/20 p-3 flex items-center gap-3 shadow-2xs hover:border-olive/50 hover:shadow-xs transition-all cursor-pointer group"
                    title={`View ${member.name} in team directory`}
                  >
                    <div className={`w-8 h-8 rounded-lg ${member.bg} text-white font-serif text-xs font-semibold flex items-center justify-center shrink-0 shadow-2xs overflow-hidden relative`}>
                      <span>{member.initials}</span>
                      {member.avatar_url && (
                        <img
                          src={getAvatarUrl(member.avatar_url)!}
                          alt={member.name}
                          className="absolute inset-0 w-full h-full object-cover"
                          onError={(e) => { e.currentTarget.style.display = 'none'; }}
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-serif text-[13px] font-medium text-[#1F2426] dark:text-off-white truncate leading-tight group-hover:text-olive transition-colors">
                        {member.name}
                      </div>
                      <div className="font-mono text-[10px] text-[#6B7477] dark:text-ink-4 truncate mt-1 leading-tight">
                        {member.role}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* TODAY'S / UPCOMING SCHEDULE */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-mono text-xs uppercase tracking-widest text-[#1F2426] dark:text-off-white font-medium">
                  {isFutureSchedule ? 'Upcoming Schedule' : "Today's Schedule"}
                </h2>
                <button
                  onClick={() => router.push('/dashboard/staff/calendar')}
                  className="font-mono text-[11px] text-olive hover:text-olive-dark font-medium transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <span>Calendar</span>
                  <ArrowRight01Icon className="w-3 h-3" />
                </button>
              </div>

              <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 px-5 py-2 shadow-2xs divide-y divide-stone/30 dark:divide-stone/20">
                {todaySchedule.length === 0 ? (
                  <div className="py-6 text-center">
                    <div className="font-serif text-sm text-[#1F2426] dark:text-off-white mb-1">No upcoming scheduled events</div>
                    <p className="font-mono text-[11px] text-[#6B7477] dark:text-ink-4 mb-3">Your schedule is clear. Check the calendar for upcoming team rituals.</p>
                    <button
                      onClick={() => router.push('/dashboard/staff/calendar')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone/60 dark:border-stone/30 text-xs font-mono font-medium text-[#1F2426] dark:text-off-white hover:bg-stone/10 transition-colors cursor-pointer"
                    >
                      <Calendar01Icon className="w-3.5 h-3.5 text-olive" />
                      <span>Open Calendar</span>
                    </button>
                  </div>
                ) : (
                  todaySchedule.map((item, idx) => (
                    <div
                      key={item.id || idx}
                      onClick={() => setSelectedScheduleEvent(item)}
                      className="flex items-start gap-3.5 py-3.5 cursor-pointer hover:bg-stone/10 dark:hover:bg-stone/5 -mx-2 px-2 rounded-lg transition-colors group"
                      title="View Event Details & Video Link"
                    >
                      <div className="font-mono text-xs font-semibold text-[#6B7477] dark:text-ink-4 w-12 pt-0.5 shrink-0">
                        {item.time}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-serif text-[14px] text-[#1F2426] dark:text-off-white font-normal truncate leading-tight group-hover:text-olive transition-colors">
                          {item.title}
                        </div>
                        <div className="font-mono text-[11px] text-[#6B7477] dark:text-ink-4 mt-1 leading-tight truncate">
                          {item.sub}
                        </div>
                      </div>
                    </div>
                  ))
                )}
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
                    target={link.isExternal ? '_blank' : undefined}
                    rel={link.isExternal ? 'noopener noreferrer' : undefined}
                    className="flex items-center justify-between gap-3 px-3.5 py-3 rounded-lg text-[#1F2426] dark:text-off-white hover:bg-fog/50 dark:hover:bg-slate-dark/40 transition-colors group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="p-1.5 rounded-md bg-stone/20 dark:bg-stone/10 shrink-0 group-hover:bg-olive/20 group-hover:text-olive transition-colors">
                        {link.icon}
                      </span>
                      <div className="min-w-0">
                        <div className="font-serif text-[14px] font-normal truncate leading-tight group-hover:text-olive transition-colors">
                          {link.title}
                        </div>
                        {link.sub && (
                          <div className="font-mono text-[10px] text-[#6B7477] dark:text-ink-4 truncate mt-0.5">
                            {link.sub}
                          </div>
                        )}
                      </div>
                    </div>
                    {link.isExternal && (
                      <ExternalLink className="w-3.5 h-3.5 text-stone/60 group-hover:text-olive shrink-0 transition-colors" />
                    )}
                  </a>
                ))}
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* Staff Onboarding Large Modal */}
      <StaffOnboardingModal
        isOpen={isOnboardingModalOpen}
        initialStep={selectedOnboardingStep}
        userName={user?.first_name || 'Lena'}
        onClose={() => setIsOnboardingModalOpen(false)}
        onStateChange={handleOnboardingStateChange}
      />

      {/* Event Detail & Video Link Modal */}
      <EventDetailModal
        event={selectedScheduleEvent}
        isOpen={!!selectedScheduleEvent}
        onClose={() => setSelectedScheduleEvent(null)}
        onJoinVideo={handleJoinVideoCall}
      />
    </DashboardShell>
  );
}
