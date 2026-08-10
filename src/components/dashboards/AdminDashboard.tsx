'use client';

import React, { useState } from 'react';
import { Users, Shield, UserPlus, BarChart3, Check } from 'lucide-react';
import { useAuthUser } from './useAuthUser';
import { LoadingScreen } from './DashboardShell';

export function AdminDashboard() {
  const user = useAuthUser('admin');
  
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Review KAIZEN OS build spec with Precious', badge: 'High', badgeColor: 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300', done: false },
    { id: 2, title: 'Weekly directors call', badge: 'Done', badgeColor: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300', done: true },
    { id: 3, title: 'Approve PAI-POL-001 Employee Handbook', badge: 'High', badgeColor: 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300', done: false },
    { id: 4, title: 'Sign off NVIDIA NIM eval report', badge: 'Med', badgeColor: 'bg-stone-100 text-stone-700 dark:bg-stone/20 dark:text-ink-3', done: false },
    { id: 5, title: 'Review Grow London Local registration', badge: 'Med', badgeColor: 'bg-stone-100 text-stone-700 dark:bg-stone/20 dark:text-ink-3', done: false },
  ]);

  const toggleTask = (id: number) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  if (!user) return <LoadingScreen />;

  const firstName = user.first_name || 'Valerie';

  const scheduleItems = [
    { time: '09:30', title: 'Morning ritual — all hands', sub: 'KAIZEN OS · Ritual' },
    { time: '11:00', title: 'KAIZEN OS build review with Precious', sub: 'Google Meet' },
    { time: '14:00', title: 'NVIDIA NIM eval debrief — Blaine Lewis-Shallow', sub: 'Zoom' },
    { time: '16:30', title: '1:1 Mayah — weekly check-in', sub: 'In Person' },
  ];

  const agents = [
    { name: 'KairoS', status: 'LIVE', border: 'border-[#8EA362]/80 dark:border-[#8EA362]/60 ring-1 ring-[#8EA362]/20', badge: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400' },
    { name: 'Scout', status: 'LIVE', border: 'border-[#8EA362]/80 dark:border-[#8EA362]/60 ring-1 ring-[#8EA362]/20', badge: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400' },
    { name: 'Scribe', status: 'IDLE', border: 'border-stone/60 dark:border-stone/20 opacity-80', badge: 'bg-stone-100 dark:bg-stone/20 text-ink-4' },
    { name: 'Pulse', status: 'IDLE', border: 'border-stone/60 dark:border-stone/20 opacity-80', badge: 'bg-stone-100 dark:bg-stone/20 text-ink-4' },
    { name: 'Radar', status: 'Q3', border: 'border-stone/40 dark:border-stone/20 opacity-60', badge: 'bg-stone-100 dark:bg-stone/20 text-ink-4' },
    { name: 'Atlas', status: 'Q3', border: 'border-stone/40 dark:border-stone/20 opacity-60', badge: 'bg-stone-100 dark:bg-stone/20 text-ink-4' },
  ];

  const teamCapacities = [
    { name: 'Valerie Wilcox', role: 'Founder & MD', cap: '100%', capClass: 'text-[#6BB580] dark:text-[#8EA362] font-semibold', initials: 'VW', bg: 'bg-slate-800' },
    { name: 'Mayah Shobooye', role: 'Junior Product Designer', cap: '85%', capClass: 'text-[#6BB580] dark:text-[#8EA362] font-semibold', initials: 'MS', bg: 'bg-[#2C3E4E]' },
    { name: 'Precious Onwukwe', role: 'Lead Software Engineer', cap: '70%', capClass: 'text-ink/80 dark:text-off-white/80 font-medium', initials: 'PO', bg: 'bg-[#4B6B5C]' },
    { name: 'Gbemsi', role: 'Sales & Comms', cap: '65%', capClass: 'text-ink/80 dark:text-off-white/80 font-medium', initials: 'GB', bg: 'bg-[#5C5541]' },
    { name: 'Jayden', role: 'Junior Developer', cap: '45%', capClass: 'text-amber-600 dark:text-amber-400 font-medium', initials: 'JA', bg: 'bg-[#415C5A]' },
  ];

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
                  &ldquo;{firstName}. Seven active workstreams this week. Your highest-leverage action today: review the KAIZEN OS build brief with Precious at 11am — that decision gates the next two weeks.&rdquo;
                </p>

                <div className="border-t border-stone/30 dark:border-stone/20 pt-5">
                  <h3 className="font-mono text-[10px] uppercase tracking-widest text-ink-4 font-bold mb-4">
                    TODAY&apos;S FOCUS
                  </h3>
                  <div className="space-y-3 font-body text-sm text-ink dark:text-off-white">
                    <div className="flex items-center gap-3 pb-2 border-b border-stone/20 dark:border-stone/10">
                      <span className="w-5 h-5 rounded-full bg-slate-700 dark:bg-slate-800 text-white flex items-center justify-center font-mono text-[10px] font-bold shrink-0">1</span>
                      <span className="truncate">KAIZEN OS brief review — Precious &middot; 11am</span>
                    </div>
                    <div className="flex items-center gap-3 pb-2 border-b border-stone/20 dark:border-stone/10">
                      <span className="w-5 h-5 rounded-full bg-slate-700 dark:bg-slate-800 text-white flex items-center justify-center font-mono text-[10px] font-bold shrink-0">2</span>
                      <span className="truncate">Approve PAI-POL-001 Employee Handbook</span>
                    </div>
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
            <div className="grid grid-cols-2 gap-3.5">
              <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-4 shadow-xs">
                <div className="font-mono text-[10px] uppercase text-ink-4 font-bold tracking-wider">ACTIVE PROJECTS</div>
                <div className="font-serif text-3xl font-normal text-olive-dark dark:text-olive my-1">7</div>
                <div className="font-mono text-[11px] text-ink-4">2 in review</div>
              </div>
              <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-4 shadow-xs">
                <div className="font-mono text-[10px] uppercase text-ink-4 font-bold tracking-wider">TEAM CAPACITY</div>
                <div className="font-serif text-3xl font-normal text-ink dark:text-off-white my-1">68%</div>
                <div className="font-mono text-[11px] text-ink-4">Precious at 90%</div>
              </div>
              <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-4 shadow-xs">
                <div className="font-mono text-[10px] uppercase text-ink-4 font-bold tracking-wider">PIPELINE</div>
                <div className="font-serif text-3xl font-normal text-ink dark:text-off-white my-1">&pound;84k</div>
                <div className="font-mono text-[11px] text-ink-4">3 open deals</div>
              </div>
              <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-4 shadow-xs">
                <div className="font-mono text-[10px] uppercase text-ink-4 font-bold tracking-wider">AGENTS LIVE</div>
                <div className="font-serif text-3xl font-normal text-olive-dark dark:text-olive my-1">2</div>
                <div className="font-mono text-[11px] text-ink-4">Kairos &middot; Scout</div>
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
                  onClick={() => toggleTask(task.id)}
                  className={`flex items-center justify-between gap-3 cursor-pointer hover:bg-fog/30 dark:hover:bg-slate-dark/20 px-1 transition-colors ${
                    idx === 0 ? 'pb-3.5' : idx === tasks.length - 1 ? 'pt-3.5' : 'py-3.5'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all shrink-0 ${
                      task.done ? 'bg-[#3C4B3F] dark:bg-olive border-[#3C4B3F] text-white' : 'border-stone dark:border-stone/40 bg-transparent'
                    }`}>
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

          {/* TODAY'S SCHEDULE */}
          <div>
            <h2 className="font-mono text-xs uppercase tracking-widest text-ink dark:text-off-white font-bold mb-2.5">
              TODAY&apos;S SCHEDULE
            </h2>
            <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-5 shadow-xs divide-y divide-stone/30 dark:divide-stone/20">
              {scheduleItems.map((item, idx) => (
                <div
                  key={idx}
                  className={`flex items-start gap-4 ${idx === 0 ? 'pb-3.5' : idx === scheduleItems.length - 1 ? 'pt-3.5' : 'py-3.5'}`}
                >
                  <div className="font-mono text-xs font-semibold text-ink-4 w-12 pt-0.5 shrink-0">
                    {item.time}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-serif text-sm text-ink dark:text-off-white font-medium truncate">{item.title}</div>
                    <div className="font-mono text-xs text-ink-4 mt-0.5">{item.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AGENTS */}
          <div>
            <h2 className="font-mono text-xs uppercase tracking-widest text-ink dark:text-off-white font-bold mb-2.5">
              AGENTS
            </h2>
            <div className="grid grid-cols-3 gap-3">
              {agents.map((agent) => (
                <div
                  key={agent.name}
                  className={`bg-white dark:bg-[#1A1F22] rounded-xl border p-3.5 flex flex-col items-center justify-center text-center shadow-xs transition-transform hover:-translate-y-0.5 cursor-pointer ${agent.border}`}
                >
                  <span className="font-serif text-base font-semibold text-ink dark:text-off-white">{agent.name}</span>
                  <span className={`font-mono text-[10px] uppercase px-2 py-0.5 rounded-md mt-2 font-bold tracking-wider ${agent.badge}`}>
                    {agent.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (lg:col-span-3) */}
        <div className="lg:col-span-3 space-y-6">
          {/* TEAM TODAY */}
          <div>
            <h2 className="font-mono text-xs uppercase tracking-widest text-ink dark:text-off-white font-bold mb-2.5">
              TEAM TODAY
            </h2>
            <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-5 shadow-xs space-y-4">
              {teamCapacities.map((member) => (
                <div key={member.name} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`w-8 h-8 rounded-full ${member.bg} text-white flex items-center justify-center font-serif text-xs font-semibold shrink-0 shadow-2xs`}>
                      {member.initials}
                    </div>
                    <div className="min-w-0">
                      <div className="font-serif text-xs font-semibold text-ink dark:text-off-white truncate">{member.name}</div>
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
              <button className="w-full bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-mono text-xs font-semibold py-3 rounded-xl uppercase tracking-wider transition-colors shadow-xs">
                OPEN RITUAL HUB
              </button>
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
                <a
                  href="/dashboard/admin/teams"
                  className="flex flex-col items-center justify-center p-2.5 rounded-lg border border-stone/40 dark:border-stone/20 hover:bg-fog/60 dark:hover:bg-slate-dark/40 hover:border-olive/50 transition-all group"
                  title="Teams"
                >
                  <Users className="w-5 h-5 text-ink-2 dark:text-off-white group-hover:text-olive-dark dark:group-hover:text-olive transition-colors mb-1.5" />
                  <span className="font-mono text-[10px] uppercase font-bold text-ink dark:text-off-white">TEAMS</span>
                </a>
                <a
                  href="/dashboard/admin/roles"
                  className="flex flex-col items-center justify-center p-2.5 rounded-lg border border-stone/40 dark:border-stone/20 hover:bg-fog/60 dark:hover:bg-slate-dark/40 hover:border-olive/50 transition-all group"
                  title="Roles"
                >
                  <Shield className="w-5 h-5 text-ink-2 dark:text-off-white group-hover:text-olive-dark dark:group-hover:text-olive transition-colors mb-1.5" />
                  <span className="font-mono text-[10px] uppercase font-bold text-ink dark:text-off-white">ROLES</span>
                </a>
                <a
                  href="/dashboard/admin/users"
                  className="flex flex-col items-center justify-center p-2.5 rounded-lg border border-stone/40 dark:border-stone/20 hover:bg-fog/60 dark:hover:bg-slate-dark/40 hover:border-olive/50 transition-all group"
                  title="Invites & Users"
                >
                  <UserPlus className="w-5 h-5 text-ink-2 dark:text-off-white group-hover:text-olive-dark dark:group-hover:text-olive transition-colors mb-1.5" />
                  <span className="font-mono text-[10px] uppercase font-bold text-ink dark:text-off-white">INVITES</span>
                </a>
                <a
                  href="#"
                  className="flex flex-col items-center justify-center p-2.5 rounded-lg border border-stone/40 dark:border-stone/20 hover:bg-fog/60 dark:hover:bg-slate-dark/40 hover:border-olive/50 transition-all group"
                  title="Reports"
                >
                  <BarChart3 className="w-5 h-5 text-ink-2 dark:text-off-white group-hover:text-olive-dark dark:group-hover:text-olive transition-colors mb-1.5" />
                  <span className="font-mono text-[10px] uppercase font-bold text-ink dark:text-off-white">REPORTS</span>
                </a>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
