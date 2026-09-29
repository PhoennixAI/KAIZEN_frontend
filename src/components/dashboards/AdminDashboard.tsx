'use client';

import React, { useState, useEffect } from 'react';
import { Users, Shield, UserPlus, BarChart3, Check, Calendar } from 'lucide-react';
import { useAuthUser } from './useAuthUser';
import { LoadingScreen } from './DashboardShell';
import { TeamMemberDrawer, TeamMemberData } from './TeamMemberDrawer';
import { BriefReviewModal } from './BriefReviewModal';
import { ApprovalScreenModal } from './ApprovalScreenModal';
import { PreviewDocumentModal } from './PreviewDocumentModal';
import { RequestChangeModal } from './RequestChangeModal';
import { RolesModal } from './RolesModal';
import { ReportsModal } from './ReportsModal';
import { TeamPresenceModal, PresenceMember } from './TeamPresenceModal';
import { TeamMemberProfileModal } from './TeamMemberProfileModal';
import { EventDetailModal } from './EventDetailModal';
import { useVideoStore } from '@/store/videoStore';
import { toast } from '@/lib/toast';
import api from '@/lib/api';

const DEFAULT_TEAM_CAPACITIES: TeamMemberData[] = [
  { 
    id: 'valerie-1',
    email: 'valerie@phoennixai.com',
    name: 'Valerie Wilcox', 
    role: 'Founder & MD', 
    cap: '100%', 
    capClass: 'text-[#6BB580] dark:text-[#8EA362] font-semibold', 
    initials: 'VW', 
    bg: 'bg-slate-800',
    avatarUrl: '/avatars/valerie.jpg',
    status: 'Available',
    activeProjects: 7,
    meetingsToday: 4,
    activeTasks: 3,
    currentTasks: [
      { title: 'Review KAIZEN OS build spec', color: 'bg-[#E05252]' },
      { title: 'Approve PAI-POL-001', color: 'bg-[#E05252]' },
      { title: 'Sign off NVIDIA eval', color: 'bg-[#A8A542]' },
    ]
  },
  { 
    id: 'precious-2',
    email: 'precious@phoennixai.com',
    name: 'Precious Onwukwe', 
    role: 'Lead Software Engineer', 
    cap: '70%', 
    capClass: 'text-ink/80 dark:text-off-white/80 font-medium', 
    initials: 'PO', 
    bg: 'bg-[#4B6B5C]',
    avatarUrl: '/avatars/precious.jpg',
    status: 'Available',
    activeProjects: 6,
    meetingsToday: 3,
    activeTasks: 8,
    currentTasks: [
      { title: 'Submit PAI-POL-001 revisions', color: 'bg-[#E05252]' },
      { title: 'Auth & session token refresh refactor', color: 'bg-[#47B881]' },
      { title: 'ONB-002 stepper demo setup', color: 'bg-[#A8A542]' },
    ]
  },
  { 
    id: 'mayah-3',
    email: 'mayah@phoennixai.com',
    name: 'Mayah Shobooye', 
    role: 'Junior Product Designer', 
    cap: '85%', 
    capClass: 'text-[#6BB580] dark:text-[#8EA362] font-semibold', 
    initials: 'MS', 
    bg: 'bg-[#2C3E4E]',
    status: 'In Deep Work',
    activeProjects: 4,
    meetingsToday: 2,
    activeTasks: 5,
    currentTasks: [
      { title: 'Finalize Figma design system v2', color: 'bg-[#47B881]' },
      { title: 'Mobile responsive audit', color: 'bg-[#A8A542]' },
      { title: 'Brand color token palette updates', color: 'bg-[#E05252]' },
    ]
  },
  { 
    id: 'gbemsi-4',
    email: 'gbemsi@phoennixai.com',
    name: 'Gbemsi', 
    role: 'Sales & Comms', 
    cap: '65%', 
    capClass: 'text-ink/80 dark:text-off-white/80 font-medium', 
    initials: 'GB', 
    bg: 'bg-[#5C5541]',
    status: 'In Client Call',
    activeProjects: 5,
    meetingsToday: 5,
    activeTasks: 4,
    currentTasks: [
      { title: 'Outreach sprint Q3 enterprise leads', color: 'bg-[#A8A542]' },
      { title: 'Client pitch deck for PhoenixAI portal', color: 'bg-[#47B881]' },
    ]
  },
  { 
    id: 'jayden-5',
    email: 'jayden@phoennixai.com',
    name: 'Jayden', 
    role: 'Junior Developer', 
    cap: '45%', 
    capClass: 'text-amber-600 dark:text-amber-400 font-medium', 
    initials: 'JA', 
    bg: 'bg-[#415C5A]',
    status: 'Available',
    activeProjects: 2,
    meetingsToday: 1,
    activeTasks: 3,
    currentTasks: [
      { title: 'Frontend component tests', color: 'bg-[#47B881]' },
      { title: 'Fix notification badge socket sync', color: 'bg-[#E05252]' },
    ]
  },
];

const DEFAULT_SCHEDULE_ITEMS = [
  { id: 'ev-1', time: '09:30', title: 'Morning ritual — all hands', sub: 'KAIZEN OS · Ritual' },
  { id: 'ev-2', time: '11:00', title: 'KAIZEN OS build review with Precious', sub: 'Google Meet' },
  { id: 'ev-3', time: '14:00', title: 'NVIDIA NIM eval debrief — Blaine Lewis-Shallow', sub: 'Zoom' },
  { id: 'ev-4', time: '16:30', title: '1:1 Mayah — weekly check-in', sub: 'In Person' },
];

export function AdminDashboard() {
  const user = useAuthUser('admin');
  
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Review KAIZEN OS build spec with Precious', badge: 'High', badgeColor: 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300', done: false },
    { id: 2, title: 'Weekly directors call', badge: 'Done', badgeColor: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300', done: true },
    { id: 3, title: 'Approve PAI-POL-001 Employee Handbook', badge: 'High', badgeColor: 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300', done: false },
    { id: 4, title: 'Sign off NVIDIA NIM eval report', badge: 'Med', badgeColor: 'bg-stone-100 text-stone-700 dark:bg-stone/20 dark:text-ink-3', done: false },
    { id: 5, title: 'Review Grow London Local registration', badge: 'Med', badgeColor: 'bg-stone-100 text-stone-700 dark:bg-stone/20 dark:text-ink-3', done: false },
  ]);

  // Team Today State
  const [teamCapacities, setTeamCapacities] = useState<TeamMemberData[]>(DEFAULT_TEAM_CAPACITIES);
  
  // Today's / Upcoming Schedule State (populated from Calendar)
  const [scheduleItems, setScheduleItems] = useState<any[]>([]);
  const [isFutureSchedule, setIsFutureSchedule] = useState(false);
  const [selectedScheduleEvent, setSelectedScheduleEvent] = useState<any | null>(null);
  const { setActiveCall } = useVideoStore();

  const handleJoinVideoCall = async (roomId: string, title: string) => {
    try {
      const { data } = await api.post('/video/token', {
        roomName: roomId,
        participantName: user ? `${user.first_name} ${user.last_name}` : 'Admin'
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

  // Modal & Drawer State
  const [selectedMember, setSelectedMember] = useState<TeamMemberData | null>(null);
  const [showMemberDrawer, setShowMemberDrawer] = useState(false);
  const [showBriefModal, setShowBriefModal] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showRequestChangeModal, setShowRequestChangeModal] = useState(false);
  const [showRolesModal, setShowRolesModal] = useState(false);
  const [showReportsModal, setShowReportsModal] = useState(false);
  const [showPresenceModal, setShowPresenceModal] = useState(false);
  const [selectedPresenceMember, setSelectedPresenceMember] = useState<PresenceMember | null>(null);
  const [requestChangeTarget, setRequestChangeTarget] = useState({
    targetName: 'Precious Onwukwe',
    documentTitle: 'Approve PAI-POL-001 Employee Handbook'
  });

  // Fetch Actual Team Members and Real Calendar Events
  useEffect(() => {
    // 1. Fetch Real Team Members
    const fetchTeam = async () => {
      try {
        const res = await api.get('/users');
        if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
          const bgColors = ['bg-slate-800', 'bg-[#4B6B5C]', 'bg-[#2C3E4E]', 'bg-[#5C5541]', 'bg-[#415C5A]', 'bg-emerald-700', 'bg-slate-700'];
          const mappedTeam: TeamMemberData[] = res.data.data.map((u: any, idx: number) => {
            const first = u.first_name || '';
            const last = u.last_name || '';
            const fullName = `${first} ${last}`.trim() || u.email || 'Team Member';
            const initials = `${first?.[0] || u.email?.[0] || 'U'}${last?.[0] || ''}`.toUpperCase();
            const role = u.job_title || (u.roles?.[0]?.name ? u.roles[0].name.toUpperCase() : 'Team Member');
            
            let avatar = u.avatar_url;
            if (!avatar) {
              if (fullName.toLowerCase().includes('valerie')) avatar = '/avatars/valerie.jpg';
              else if (fullName.toLowerCase().includes('precious')) avatar = '/avatars/precious.jpg';
            }

            const capacities = ['100%', '85%', '70%', '65%', '45%'];
            const cap = capacities[idx % capacities.length];
            const capClass = idx === 0 || idx === 1 
              ? 'text-[#6BB580] dark:text-[#8EA362] font-semibold' 
              : idx === 4 
              ? 'text-amber-600 dark:text-amber-400 font-medium'
              : 'text-ink/80 dark:text-off-white/80 font-medium';

            const activeProj = [7, 4, 6, 5, 2][idx % 5];
            const meetToday = [4, 2, 3, 5, 1][idx % 5];
            const actTasks = [3, 5, 8, 4, 3][idx % 5];

            return {
              id: u.id || `member-${idx}-${u.email}`,
              email: u.email,
              name: fullName,
              role,
              cap,
              capClass,
              initials,
              bg: bgColors[idx % bgColors.length],
              avatarUrl: avatar,
              status: u.status === 'active' ? 'Available' : (u.status || 'Available'),
              activeProjects: activeProj,
              meetingsToday: meetToday,
              activeTasks: actTasks,
              currentTasks: [
                { title: `Review ${role} build spec`, color: 'bg-[#E05252]' },
                { title: 'Update design system tokens & test coverage', color: 'bg-[#47B881]' },
                { title: 'Client sprint sync & feedback review', color: 'bg-[#A8A542]' },
              ]
            };
          });
          setTeamCapacities(mappedTeam.slice(0, 6));
        }
      } catch (err) {
        console.error('Failed to fetch team members for dashboard:', err);
      }
    };

    // 2. Fetch User Calendar Events (Strictly Upcoming & Today)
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

          // 1) Filter events scheduled for today that haven't passed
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
              // If event ended > 30 mins ago, consider it passed
              if (evTotalMinutes + 30 < currentTotalMinutes) {
                return false;
              }
            }
            return true;
          });

          // Sort today's upcoming events chronologically by start time
          todayUpcomingEvents.sort((a: any, b: any) => {
            const timeA = a.start_time || `${String(a.hour || 0).padStart(2, '0')}:00`;
            const timeB = b.start_time || `${String(b.hour || 0).padStart(2, '0')}:00`;
            return timeA.localeCompare(timeB);
          });

          // 2) If no events remaining today, look for upcoming future events (date_str > todayStr)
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

            targetEvents = futureEvents.slice(0, 4);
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

          const mappedSchedule = targetEvents.map((ev: any) => {
            let timeStr = '09:30';
            if (ev.start_time) {
              timeStr = ev.start_time;
            } else if (ev.hour !== undefined && ev.hour !== null) {
              timeStr = `${String(ev.hour).padStart(2, '0')}:00`;
            }

            let sub = ev.location || ev.category || 'Meeting';
            if (showingFuture && ev.date_str) {
              sub = `${formatDateLabel(ev.date_str)} · ${sub}`;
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

          setScheduleItems(mappedSchedule);
        }
      } catch (err) {
        console.error('Failed to fetch calendar events for dashboard:', err);
      }
    };

    fetchTeam();
    fetchCalendar();
  }, []);

  const toggleTask = (id: number) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const handleApproveDocument = () => {
    setTasks(prev => prev.map(t => t.id === 3 ? { ...t, done: true, badge: 'Done', badgeColor: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300' } : t));
    setShowApprovalModal(false);
    setShowPreviewModal(false);
    toast.success('Document Approved', 'PAI-POL-001 Employee Handbook approved and recorded in audit ledger.');
  };

  const handleApproveBrief = () => {
    setTasks(prev => prev.map(t => t.id === 1 ? { ...t, done: true, badge: 'Done', badgeColor: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300' } : t));
    setShowBriefModal(false);
    toast.success('Brief Reviewed', 'Meeting agenda & brief review acknowledged.');
  };

  if (!user) return <LoadingScreen />;

  const firstName = user.first_name || 'Valerie';

  const agents = [
    { name: 'KairoS', status: 'LIVE', border: 'border-[#8EA362]/80 dark:border-[#8EA362]/60 ring-1 ring-[#8EA362]/20', badge: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400' },
    { name: 'Scout', status: 'LIVE', border: 'border-[#8EA362]/80 dark:border-[#8EA362]/60 ring-1 ring-[#8EA362]/20', badge: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400' },
    { name: 'Scribe', status: 'IDLE', border: 'border-stone/60 dark:border-stone/20 opacity-80', badge: 'bg-stone-100 dark:bg-stone/20 text-ink-4' },
    // { name: 'Pulse', status: 'IDLE', border: 'border-stone/60 dark:border-stone/20 opacity-80', badge: 'bg-stone-100 dark:bg-stone/20 text-ink-4' },
    // { name: 'Radar', status: 'Q3', border: 'border-stone/40 dark:border-stone/20 opacity-60', badge: 'bg-stone-100 dark:bg-stone/20 text-ink-4' },
    { name: 'Atlas', status: 'Q3', border: 'border-stone/40 dark:border-stone/20 opacity-60', badge: 'bg-stone-100 dark:bg-stone/20 text-ink-4' },
  ];

  const handleMemberClick = (member: TeamMemberData) => {
    setSelectedMember(member);
    setShowMemberDrawer(true);
  };

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN (lg:col-span-4) */}
        <div className="lg:col-span-4 space-y-6">
          {/* KAIROS BRIEF */}
          <div>
            <h2 className="font-mono text-xs uppercase tracking-widest text-ink dark:text-off-white font-bold mb-2.5">
              KAIROS BRIEF
            </h2>
            <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <span className="bg-[#F3F6EA] dark:bg-olive/20 text-olive-dark dark:text-olive font-mono text-[10px] font-semibold px-2.5 py-1 rounded flex items-center gap-1.5 uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-olive-dark dark:bg-olive" /> KAIROS
                  </span>
                  <span className="bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 font-mono text-[10px] font-bold px-2.5 py-1 rounded flex items-center gap-1.5 uppercase tracking-widest">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> LIVE
                  </span>
                </div>

                <p className="font-serif italic text-sm text-ink dark:text-off-white leading-relaxed mb-6">
                  &ldquo;{firstName}. Seven active workstreams this week. Your highest-leverage action today: review the KAIZEN OS build brief with Precious at 11am that decision gates the next two weeks.&rdquo;
                </p>

                <div className="border-t border-stone/30 dark:border-stone/20 pt-5">
                  <h3 className="font-mono text-[10px] uppercase tracking-widest text-ink-4 font-bold mb-4">
                    TODAY&apos;S FOCUS
                  </h3>
                  <div className="space-y-3 font-body text-sm text-ink dark:text-off-white">
                    {/* Item 1: Brief review */}
                    <div 
                      onClick={() => setShowBriefModal(true)}
                      className="flex items-center gap-3 pb-2 border-b border-stone/20 dark:border-stone/10 cursor-pointer hover:text-olive-dark dark:hover:text-white transition-colors group"
                    >
                      <span className="w-5 h-5 rounded-full bg-slate-700 dark:bg-slate-800 text-white flex items-center justify-center font-mono text-[10px] font-bold shrink-0 group-hover:bg-[#556970] transition-colors">1</span>
                      <span className="truncate">KAIZEN OS brief review — Precious &middot; 11am</span>
                    </div>

                    {/* Item 2: Approve Handbook */}
                    <div 
                      onClick={() => setShowApprovalModal(true)}
                      className="flex items-center gap-3 pb-2 border-b border-stone/20 dark:border-stone/10 cursor-pointer hover:text-olive-dark dark:hover:text-white transition-colors group"
                    >
                      <span className="w-5 h-5 rounded-full bg-slate-700 dark:bg-slate-800 text-white flex items-center justify-center font-mono text-[10px] font-bold shrink-0 group-hover:bg-[#556970] transition-colors">2</span>
                      <span className="truncate">Approve PAI-POL-001 Employee Handbook</span>
                    </div>

                    {/* Item 3: NVIDIA NIM evaluation */}
                    <div className="flex items-center gap-3 pb-1">
                      <span className="w-5 h-5 rounded-full bg-slate-700 dark:bg-slate-800 text-white flex items-center justify-center font-mono text-[10px] font-bold shrink-0">3</span>
                      <span className="truncate">Sign off NVIDIA NIM evaluation summary</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-stone/30 dark:border-stone/20 font-body text-xs italic text-ink-4">
                &ldquo;The infrastructure is already here. Make the one decision that moves everything else.&rdquo;
              </div>
            </div>
          </div>

          {/* BUSINESS TODAY */}
          <div>
            <h2 className="font-mono text-xs uppercase tracking-widest text-ink dark:text-off-white font-bold mb-2.5">
              BUSINESS TODAY
            </h2>
            <div className="grid grid-cols-2 gap-3.5 items-start">
              {/* Card 1: ACTIVE PROJECTS */}
              <div className="group bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-4 shadow-xs hover:border-olive/60 dark:hover:border-olive/60 hover:shadow-md transition-all duration-300 cursor-pointer overflow-hidden">
                <div className="font-mono text-[10px] uppercase text-ink-4 font-bold tracking-wider">ACTIVE PROJECTS</div>
                <div className="font-serif text-3xl font-normal text-olive-dark dark:text-olive my-1">7</div>
                <div className="font-mono text-[11px] text-ink-4">2 in review</div>

                {/* Smooth Downward Expansion */}
                <div className="grid grid-rows-[0fr] group-hover:grid-rows-[1fr] transition-[grid-template-rows] duration-300 ease-in-out">
                  <div className="overflow-hidden">
                    <div className="border-t border-stone/30 dark:border-stone/20 mt-3 pt-2.5 space-y-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-in-out delay-75">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-serif font-medium text-ink dark:text-off-white truncate pr-2">KAIZEN OS</span>
                        <span className="font-mono text-[10px] text-olive-dark dark:text-olive font-medium shrink-0">Active</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-serif font-medium text-ink dark:text-off-white truncate pr-2">Grow London local</span>
                        <span className="font-mono text-[10px] text-olive-dark dark:text-olive font-medium shrink-0">Active</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-serif font-medium text-ink dark:text-off-white truncate pr-2">NVIDIA NIM Pilot</span>
                        <span className="font-mono text-[10px] text-ink-4 shrink-0">In review</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-serif font-medium text-ink dark:text-off-white truncate pr-2">Client Portal v2</span>
                        <span className="font-mono text-[10px] text-olive-dark dark:text-olive font-medium shrink-0">Active</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-serif font-medium text-ink dark:text-off-white truncate pr-2">Brand System</span>
                        <span className="font-mono text-[10px] text-olive-dark dark:text-olive font-medium shrink-0">Active</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-serif font-medium text-ink dark:text-off-white truncate pr-2">Pipeline CRM</span>
                        <span className="font-mono text-[10px] text-ink-4 shrink-0">In review</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-serif font-medium text-ink dark:text-off-white truncate pr-2">Atlas Q3 Prep</span>
                        <span className="font-mono text-[10px] text-ink-4 shrink-0">Planning</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 2: TEAM CAPACITY */}
              <div className="group bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-4 shadow-xs hover:border-olive/60 dark:hover:border-olive/60 hover:shadow-md transition-all duration-300 cursor-pointer overflow-hidden">
                <div className="font-mono text-[10px] uppercase text-ink-4 font-bold tracking-wider">TEAM CAPACITY</div>
                <div className="font-serif text-3xl font-normal text-ink dark:text-off-white my-1">68%</div>
                <div className="font-mono text-[11px] text-ink-4">Precious at 90%</div>

                {/* Smooth Downward Expansion */}
                <div className="grid grid-rows-[0fr] group-hover:grid-rows-[1fr] transition-[grid-template-rows] duration-300 ease-in-out">
                  <div className="overflow-hidden">
                    <div className="border-t border-stone/30 dark:border-stone/20 mt-3 pt-2.5 space-y-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-in-out delay-75">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-serif font-medium text-ink dark:text-off-white truncate pr-2">Valerie Wilcox</span>
                        <span className="font-mono text-[11px] text-ink/80 dark:text-off-white/80 font-medium shrink-0">100%</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-serif font-medium text-ink dark:text-off-white truncate pr-2">Precious Onwukwe</span>
                        <span className="font-mono text-[11px] text-ink/80 dark:text-off-white/80 font-medium shrink-0">90%</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-serif font-medium text-ink dark:text-off-white truncate pr-2">Mayah Shobooye</span>
                        <span className="font-mono text-[11px] text-ink/80 dark:text-off-white/80 font-medium shrink-0">85%</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-serif font-medium text-ink dark:text-off-white truncate pr-2">Gbemsi</span>
                        <span className="font-mono text-[11px] text-ink/80 dark:text-off-white/80 font-medium shrink-0">60%</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-serif font-medium text-ink dark:text-off-white truncate pr-2">Jayden</span>
                        <span className="font-mono text-[11px] text-amber-600 dark:text-amber-400 font-medium shrink-0">45%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 3: PIPELINE */}
              <div className="group bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-4 shadow-xs hover:border-olive/60 dark:hover:border-olive/60 hover:shadow-md transition-all duration-300 cursor-pointer overflow-hidden">
                <div className="font-mono text-[10px] uppercase text-ink-4 font-bold tracking-wider">PIPELINE</div>
                <div className="font-serif text-3xl font-normal text-ink dark:text-off-white my-1">&pound;84k</div>
                <div className="font-mono text-[11px] text-ink-4">3 open deals</div>

                {/* Smooth Downward Expansion */}
                <div className="grid grid-rows-[0fr] group-hover:grid-rows-[1fr] transition-[grid-template-rows] duration-300 ease-in-out">
                  <div className="overflow-hidden">
                    <div className="border-t border-stone/30 dark:border-stone/20 mt-3 pt-2.5 space-y-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-in-out delay-75">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-serif font-medium text-ink dark:text-off-white truncate pr-2">Meridian Corp</span>
                        <span className="font-mono text-[11px] text-ink/80 dark:text-off-white/80 font-medium shrink-0">&pound;42K</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-serif font-medium text-ink dark:text-off-white truncate pr-2">Apex Industries</span>
                        <span className="font-mono text-[11px] text-ink/80 dark:text-off-white/80 font-medium shrink-0">&pound;28K</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-serif font-medium text-ink dark:text-off-white truncate pr-2">TechFlow Ltd</span>
                        <span className="font-mono text-[11px] text-ink/80 dark:text-off-white/80 font-medium shrink-0">&pound;14K</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 4: AGENTS LIVE */}
              <div className="group bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-4 shadow-xs hover:border-olive/60 dark:hover:border-olive/60 hover:shadow-md transition-all duration-300 cursor-pointer overflow-hidden">
                <div className="font-mono text-[10px] uppercase text-ink-4 font-bold tracking-wider">AGENTS LIVE</div>
                <div className="font-serif text-3xl font-normal text-olive-dark dark:text-olive my-1">2</div>
                <div className="font-mono text-[11px] text-ink-4">Kairos &middot; Scout</div>

                {/* Smooth Downward Expansion */}
                <div className="grid grid-rows-[0fr] group-hover:grid-rows-[1fr] transition-[grid-template-rows] duration-300 ease-in-out">
                  <div className="overflow-hidden">
                    <div className="border-t border-stone/30 dark:border-stone/20 mt-3 pt-2.5 space-y-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-in-out delay-75">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-serif font-medium text-ink dark:text-off-white truncate pr-2">Kairos</span>
                        <span className="font-mono text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 shrink-0">LIVE</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-serif font-medium text-ink dark:text-off-white truncate pr-2">Scout</span>
                        <span className="font-mono text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 shrink-0">LIVE</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-serif font-medium text-ink dark:text-off-white truncate pr-2">Scribe</span>
                        <span className="font-mono text-[10px] uppercase text-ink-4 shrink-0">IDLE</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-serif font-medium text-ink dark:text-off-white truncate pr-2">ATLAS</span>
                        <span className="font-mono text-[10px] uppercase text-ink-4 shrink-0">Q3</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* MIDDLE COLUMN (lg:col-span-5) */}
        <div className="lg:col-span-5 space-y-6">
          {/* MY TASKS */}
          <div>
            <h2 className="font-mono text-xs uppercase tracking-widest text-ink dark:text-off-white font-bold mb-2.5">
              MY TASKS
            </h2>
            <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-5 shadow-xs divide-y divide-stone/30 dark:divide-stone/20">
              {tasks.map((task, idx) => (
                <div
                  key={task.id}
                  onClick={() => {
                    if (task.id === 1) {
                      setShowBriefModal(true);
                    } else if (task.id === 3) {
                      setShowApprovalModal(true);
                    } else {
                      toggleTask(task.id);
                    }
                  }}
                  className={`flex items-center justify-between gap-3 cursor-pointer hover:bg-fog/30 dark:hover:bg-slate-dark/20 px-1 transition-colors ${
                    idx === 0 ? 'pb-3.5' : idx === tasks.length - 1 ? 'pt-3.5' : 'py-3.5'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div 
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleTask(task.id);
                      }}
                      className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all shrink-0 ${
                        task.done ? 'bg-[#3C4B3F] dark:bg-olive border-[#3C4B3F] text-white' : 'border-stone dark:border-stone/40 bg-transparent'
                      }`}
                    >
                      {task.done && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                    </div>
                    <span className={`font-serif text-sm truncate ${
                      task.done ? 'line-through text-ink-4 dark:text-off-white/40' : 'text-ink dark:text-off-white font-normal'
                    }`}>
                      {task.title}
                    </span>
                  </div>
                  <span className={`font-mono text-[10px] font-semibold uppercase px-2 py-0.5 rounded shrink-0 ${task.badgeColor}`}>
                    {task.badge}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* TODAY'S / UPCOMING SCHEDULE */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="font-mono text-xs uppercase tracking-widest text-ink dark:text-off-white font-bold">
                {isFutureSchedule ? 'UPCOMING SCHEDULE' : "TODAY'S SCHEDULE"}
              </h2>
              <a 
                href="/dashboard/admin/calendar" 
                className="font-mono text-[11px] text-olive hover:text-olive-dark flex items-center gap-1 transition-colors"
              >
                <Calendar className="w-3 h-3" />
                <span>Open Calendar</span>
              </a>
            </div>
            <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-5 shadow-xs divide-y divide-stone/30 dark:divide-stone/20">
              {scheduleItems.length === 0 ? (
                <div className="py-6 text-center text-ink-4">
                  <Calendar className="w-5 h-5 mx-auto mb-2 text-stone/50 dark:text-stone/40" />
                  <div className="font-serif text-sm text-ink dark:text-off-white mb-1">
                    No upcoming events scheduled
                  </div>
                  <p className="font-mono text-[11px] text-ink-4 mb-3">
                    Your schedule is clear. Check the calendar for upcoming team rituals.
                  </p>
                  <a
                    href="/dashboard/admin/calendar"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone/60 dark:border-stone/30 text-xs font-mono font-medium text-ink dark:text-off-white hover:bg-stone/10 transition-colors"
                  >
                    <Calendar className="w-3.5 h-3.5 text-olive" />
                    <span>Open Calendar</span>
                  </a>
                </div>
              ) : (
                scheduleItems.map((item, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      if (item.title.toLowerCase().includes('brief review')) {
                        setShowBriefModal(true);
                      } else if (item.title.toLowerCase().includes('handbook') || item.title.toLowerCase().includes('approve')) {
                        setShowApprovalModal(true);
                      } else {
                        setSelectedScheduleEvent(item);
                      }
                    }}
                    className={`flex items-start gap-4 cursor-pointer hover:bg-stone/10 dark:hover:bg-stone/5 p-1.5 rounded-lg transition-colors ${idx === 0 ? 'pb-3.5' : idx === scheduleItems.length - 1 ? 'pt-3.5' : 'py-3.5'}`}
                  >
                    <div className="font-mono text-xs font-semibold text-ink-4 w-12 pt-0.5 shrink-0">
                      {item.time}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-serif text-sm text-ink dark:text-off-white font-medium truncate">{item.title}</div>
                      <div className="font-mono text-xs text-ink-4 mt-0.5">{item.sub}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* AGENTS */}
          <div>
            <h2 className="font-mono text-xs uppercase tracking-widest text-ink dark:text-off-white font-bold mb-2.5">
              AGENTS
            </h2>
            <div className="grid grid-cols-3 gap-2.5">
              {agents.map((agent) => (
                <div
                  key={agent.name}
                  className={`bg-white dark:bg-[#1A1F22] rounded-xl border px-3 py-2 flex items-center justify-between shadow-2xs transition-all hover:border-olive/60 hover:-translate-y-0.5 cursor-pointer ${agent.border}`}
                >
                  <span className="font-serif text-sm font-semibold text-ink dark:text-off-white">{agent.name}</span>
                  <div className="flex items-center">
                    <span className={`font-mono text-[9px] uppercase px-1.5 py-0.5 rounded font-bold tracking-wider ${agent.badge}`}>
                      {agent.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (lg:col-span-3) */}
        <div className="lg:col-span-3 space-y-6">
          {/* TEAM TODAY */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="font-mono text-xs uppercase tracking-widest text-ink dark:text-off-white font-bold">
                TEAM TODAY
              </h2>
              <a 
                href="/dashboard/admin/users" 
                className="font-mono text-[11px] text-olive hover:text-olive-dark transition-colors"
              >
                Manage
              </a>
            </div>
            <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-5 shadow-xs space-y-3">
              {teamCapacities.slice(0, 5).map((member, idx) => (
                <div 
                  key={member.id || member.email || `${member.name}-${idx}`} 
                  onClick={() => handleMemberClick(member)}
                  className="flex items-center justify-between gap-2 p-2 -mx-2 rounded-xl hover:bg-stone/15 dark:hover:bg-stone/5 transition-all cursor-pointer group"
                  title="Click to view team member details"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`w-8 h-8 rounded-full ${member.bg} text-white flex items-center justify-center font-serif text-xs font-semibold shrink-0 shadow-2xs overflow-hidden relative`}>
                      {member.avatarUrl ? (
                        <img 
                          src={member.avatarUrl} 
                          alt={member.name} 
                          className="w-full h-full object-cover" 
                          onError={(e) => { e.currentTarget.style.display = 'none'; }}
                        />
                      ) : null}
                      <span>{member.initials}</span>
                    </div>
                    <div className="min-w-0">
                      <div className="font-serif text-xs font-semibold text-ink dark:text-off-white group-hover:text-[#556970] dark:group-hover:text-white transition-colors truncate">
                        {member.name}
                      </div>
                      <div className="font-mono text-[10px] text-ink-4 truncate">{member.role}</div>
                    </div>
                  </div>
                  <span className={`font-mono text-xs shrink-0 ${member.capClass}`}>
                    {member.cap}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* RITUAL HUB ACTION CARD */}
          <div>
            <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-mono text-ink-3 dark:text-ink-4 mb-4">
                <span className="flex items-center gap-2 font-bold text-ink dark:text-off-white">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> MORNING RITUAL
                </span>
                <span>09:30 today</span>
              </div>
              <a 
                href="/dashboard/admin/ritual"
                className="block text-center w-full bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-mono text-xs font-semibold py-3 rounded-xl uppercase tracking-wider transition-colors shadow-xs"
              >
                OPEN RITUAL HUB
              </a>
            </div>
          </div>

          {/* SUPER ADMIN QUICK ACTIONS */}
          <div>
            <h2 className="font-mono text-xs uppercase tracking-widest text-ink dark:text-off-white font-bold mb-2.5">
              ADMIN
            </h2>
            <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-5 shadow-xs">
              <div className="font-mono text-[10px] uppercase tracking-widest text-ink-4 font-bold mb-4">
                SUPER ADMIN &middot; QUICK ACTIONS
              </div>
              <div className="grid grid-cols-4 gap-2 text-center">
                <button
                  type="button"
                  onClick={() => setShowPresenceModal(true)}
                  className="flex flex-col items-center justify-center p-2.5 rounded-lg border border-stone/40 dark:border-stone/20 hover:bg-fog/60 dark:hover:bg-slate-dark/40 hover:border-olive/50 transition-all group cursor-pointer"
                  title="Team Presence"
                >
                  <Users className="w-5 h-5 text-ink-2 dark:text-off-white group-hover:text-olive-dark dark:group-hover:text-olive transition-colors mb-1.5" />
                  <span className="font-mono text-[10px] uppercase font-bold text-ink dark:text-off-white">TEAMS</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowRolesModal(true)}
                  className="flex flex-col items-center justify-center p-2.5 rounded-lg border border-stone/40 dark:border-stone/20 hover:bg-fog/60 dark:hover:bg-slate-dark/40 hover:border-olive/50 transition-all group cursor-pointer"
                  title="Roles"
                >
                  <Shield className="w-5 h-5 text-ink-2 dark:text-off-white group-hover:text-olive-dark dark:group-hover:text-olive transition-colors mb-1.5" />
                  <span className="font-mono text-[10px] uppercase font-bold text-ink dark:text-off-white">ROLES</span>
                </button>
                <a
                  href="/dashboard/admin/users"
                  className="flex flex-col items-center justify-center p-2.5 rounded-lg border border-stone/40 dark:border-stone/20 hover:bg-fog/60 dark:hover:bg-slate-dark/40 hover:border-olive/50 transition-all group cursor-pointer"
                  title="Invites & Users"
                >
                  <UserPlus className="w-5 h-5 text-ink-2 dark:text-off-white group-hover:text-olive-dark dark:group-hover:text-olive transition-colors mb-1.5" />
                  <span className="font-mono text-[10px] uppercase font-bold text-ink dark:text-off-white">INVITES</span>
                </a>
                <button
                  type="button"
                  onClick={() => setShowReportsModal(true)}
                  className="flex flex-col items-center justify-center p-2.5 rounded-lg border border-stone/40 dark:border-stone/20 hover:bg-fog/60 dark:hover:bg-slate-dark/40 hover:border-olive/50 transition-all group cursor-pointer"
                  title="Reports"
                >
                  <BarChart3 className="w-5 h-5 text-ink-2 dark:text-off-white group-hover:text-olive-dark dark:group-hover:text-olive transition-colors mb-1.5" />
                  <span className="font-mono text-[10px] uppercase font-bold text-ink dark:text-off-white">REPORTS</span>
                </button>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Team Member Slide-Over Drawer */}
      <TeamMemberDrawer
        member={selectedMember}
        isOpen={showMemberDrawer}
        onClose={() => setShowMemberDrawer(false)}
      />

      {/* Brief Review Modal */}
      <BriefReviewModal
        isOpen={showBriefModal}
        onClose={() => setShowBriefModal(false)}
        onApprove={handleApproveBrief}
        onRequestChanges={() => {
          setShowBriefModal(false);
          setRequestChangeTarget({
            targetName: 'Precious Onwukwe',
            documentTitle: 'KAIZEN OS brief review — Precious - 11am'
          });
          setShowRequestChangeModal(true);
        }}
      />

      {/* Approve PAI-POL-001 Employee Handbook Modal */}
      <ApprovalScreenModal
        isOpen={showApprovalModal}
        onClose={() => setShowApprovalModal(false)}
        onViewFullDocument={() => {
          setShowApprovalModal(false);
          setShowPreviewModal(true);
        }}
        onRequestChanges={() => {
          setShowApprovalModal(false);
          setRequestChangeTarget({
            targetName: 'Precious Onwukwe',
            documentTitle: 'Approve PAI-POL-001 Employee Handbook'
          });
          setShowRequestChangeModal(true);
        }}
        onApprove={handleApproveDocument}
      />

      {/* Large Fullscreen Document Preview Modal */}
      <PreviewDocumentModal
        isOpen={showPreviewModal}
        onClose={() => setShowPreviewModal(false)}
        onRequestChanges={() => {
          setShowPreviewModal(false);
          setRequestChangeTarget({
            targetName: 'Precious Onwukwe',
            documentTitle: 'Approve PAI-POL-001 Employee Handbook'
          });
          setShowRequestChangeModal(true);
        }}
        onApprove={handleApproveDocument}
      />

      {/* Request Change Modal */}
      <RequestChangeModal
        isOpen={showRequestChangeModal}
        onClose={() => setShowRequestChangeModal(false)}
        targetName={requestChangeTarget.targetName}
        documentTitle={requestChangeTarget.documentTitle}
        onSubmit={({ categories, comment }) => {
          toast.success('Feedback Dispatched', `Change request sent to ${requestChangeTarget.targetName}.`);
          setShowRequestChangeModal(false);
        }}
      />

      {/* Roles Modal */}
      <RolesModal
        isOpen={showRolesModal}
        onClose={() => setShowRolesModal(false)}
      />

      {/* Reports Modal */}
      <ReportsModal
        isOpen={showReportsModal}
        onClose={() => setShowReportsModal(false)}
      />

      {/* Team Presence Modal (team pop.png) */}
      <TeamPresenceModal
        isOpen={showPresenceModal}
        onClose={() => setShowPresenceModal(false)}
        onSelectMember={(member) => {
          setShowPresenceModal(false);
          setSelectedPresenceMember(member);
        }}
      />

      {/* Team Member Profile Modal (team.png) */}
      <TeamMemberProfileModal
        member={selectedPresenceMember}
        isOpen={!!selectedPresenceMember}
        onClose={() => setSelectedPresenceMember(null)}
      />

      {/* Event Detail & Video Link Modal */}
      <EventDetailModal
        event={selectedScheduleEvent}
        isOpen={!!selectedScheduleEvent}
        onClose={() => setSelectedScheduleEvent(null)}
        onJoinVideo={handleJoinVideoCall}
        isAdmin={true}
      />
    </div>
  );
}
