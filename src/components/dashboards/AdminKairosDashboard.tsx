'use client';

import React, { useState } from 'react';
import { useAuthUser } from './useAuthUser';
import { LoadingScreen } from './DashboardShell';
import { Sparkles, Plus, Copy, RotateCcw, ChevronLeft } from 'lucide-react';

const mockConversations = [
  { id: 1, title: 'Morning briefing', date: 'TODAY', active: true },
  { id: 2, title: 'Precious blockers', date: 'TODAY', active: false },
  { id: 3, title: 'NVIDIA debrief prep', date: 'TODAY', active: false },
  { id: 4, title: 'Sprint retro summary', date: 'YESTERDAY', active: false },
  { id: 5, title: 'Meridian contract review', date: 'YESTERDAY', active: false },
  { id: 6, title: 'Pipeline health check', date: 'THIS WEEK', active: false },
  { id: 7, title: 'Onboarding flow review', date: 'THIS WEEK', active: false },
];

export function AdminKairosDashboard() {
  const user = useAuthUser('admin');
  const [inputText, setInputText] = useState('');

  if (!user) return <LoadingScreen />;

  return (
    <div className="flex h-[calc(100vh-4rem)] -m-8 bg-fog/20 dark:bg-[#15191C]">
      {/* LEFT PANE: Conversations History */}
      <div className="w-64 border-r border-stone/30 dark:border-stone/20 bg-fog/50 dark:bg-[#1A1F22] flex flex-col shrink-0">
        <div className="p-4 border-b border-stone/30 dark:border-stone/20 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-widest text-ink-4 font-semibold">Conversations</span>
            <button className="p-1 hover:bg-stone/20 rounded text-ink-4">
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto py-2">
          {['TODAY', 'YESTERDAY', 'THIS WEEK'].map(group => (
            <div key={group} className="mb-4">
              <div className="px-4 py-2 font-mono text-[9px] uppercase tracking-widest text-ink-4/70 font-semibold">
                {group}
              </div>
              {mockConversations.filter(c => c.date === group).map(conv => (
                <button
                  key={conv.id}
                  className={`w-full text-left px-4 py-2 text-xs font-mono truncate transition-colors flex items-center gap-2 ${
                    conv.active 
                      ? 'bg-stone/20 dark:bg-stone/10 text-ink dark:text-off-white font-semibold border-l-2 border-olive' 
                      : 'text-ink-4 hover:bg-stone/10 hover:text-ink dark:hover:text-off-white border-l-2 border-transparent'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${conv.active ? 'bg-olive' : 'border border-ink-4'}`} />
                  {conv.title}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* MIDDLE PANE: Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-transparent relative">
        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          {/* AI Message */}
          <div className="bg-white dark:bg-[#1E2327] border border-stone/30 dark:border-stone/10 rounded-xl p-5 shadow-xs">
            <p className="font-body text-sm text-ink/90 dark:text-off-white/90">
              Morning, Valerie. Here's your operational briefing for Friday, 1 August 2026:
            </p>
            
            <div className="text-[10px] font-mono text-ink-4 uppercase tracking-widest mt-6 mb-3 font-semibold">
              PRIORITY ITEMS
            </div>
            <ol className="list-decimal list-inside space-y-1.5 font-body text-sm text-ink/90 dark:text-off-white/90">
              <li><span className="font-bold">PAI-POL-001</span> — Employee Handbook sign-off pending (Precious submitted final draft)</li>
              <li><span className="font-bold">NVIDIA NIM eval</span> — debrief at 14:00 (George has benchmarks ready)</li>
              <li><span className="font-bold">Meridian Corp</span> — Gate 2 invoice overdue by 3 days (pipeline blocked)</li>
            </ol>

            <div className="text-[10px] font-mono text-ink-4 uppercase tracking-widest mt-6 mb-3 font-semibold">
              TEAM STATUS
            </div>
            <ul className="space-y-1.5 font-body text-sm text-ink/90 dark:text-off-white/90">
              <li>Precious: 95% capacity (auth QA) — no blockers</li>
              <li>Mayah: 70% (design system tokens) — no blockers</li>
              <li>George: 60% (API layer) — waiting on NVIDIA API key</li>
              <li>Lena: Day 3 onboarding — on track, completing tool setup today</li>
            </ul>

            <div className="flex items-center gap-2 mt-4 text-ink-4">
              <span className="font-mono text-[9px]">08:02</span>
              <button className="hover:text-ink dark:hover:text-off-white"><Copy className="w-3.5 h-3.5" /></button>
            </div>
          </div>

          {/* User Message */}
          <div className="flex justify-end">
            <div className="bg-[#556970] text-white rounded-xl p-4 max-w-xl shadow-xs">
              <p className="font-body text-sm">Draft the 2pm NVIDIA debrief agenda based on what George shared in #delivery-build</p>
            </div>
          </div>

          {/* AI Message */}
          <div className="bg-white dark:bg-[#1E2327] border border-stone/30 dark:border-stone/10 rounded-xl p-5 shadow-xs">
            <div className="text-[10px] font-mono text-ink-4 uppercase tracking-widest font-semibold">
              NVIDIA NIM EVALUATION DEBRIEF
            </div>
            <div className="text-[10px] text-ink-4 font-mono mb-4">
              Friday 1 Aug · 14:00-15:00 · Google Meet
            </div>
            <ol className="list-decimal list-inside space-y-3 font-body text-sm text-ink/90 dark:text-off-white/90">
              <li>
                <span className="font-bold">Performance benchmarks</span> (George, 15 min)<br/>
                <span className="text-ink-4 ml-4">— Latency: p50, p95, p99 vs current Supabase edge functions</span>
              </li>
            </ol>
            <div className="flex items-center gap-2 mt-4 text-ink-4">
              <span className="font-mono text-[9px]">08:02</span>
              <button className="hover:text-ink dark:hover:text-off-white"><Copy className="w-3.5 h-3.5" /></button>
              <button className="hover:text-ink dark:hover:text-off-white"><RotateCcw className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        </div>

        {/* Input Area */}
        <div className="p-6 pt-2 shrink-0">
          <div className="relative flex items-center bg-white dark:bg-[#1A1F22] border border-stone/40 dark:border-stone/20 shadow-xs rounded-xl overflow-hidden">
            <div className="pl-4 text-ink-4">
              <Plus className="w-5 h-5" />
            </div>
            <input
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder="Ask Kairos anything..."
              className="flex-1 bg-transparent py-4 px-3 text-sm font-body text-ink dark:text-off-white outline-none placeholder:text-ink-4"
            />
            <button className="mr-3 p-1.5 bg-olive text-white rounded-lg hover:bg-olive-dark transition-colors">
              <ChevronLeft className="w-4 h-4 rotate-180" />
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT PANE: Context */}
      <div className="w-72 border-l border-stone/30 dark:border-stone/20 bg-white dark:bg-[#1A1F22] flex flex-col shrink-0">
        <div className="p-4 border-b border-stone/30 dark:border-stone/20 flex items-center gap-2 text-ink dark:text-off-white">
          <Sparkles className="w-4 h-4 text-olive" />
          <span className="font-mono text-xs uppercase tracking-widest font-semibold">Context</span>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          
          <div>
            <div className="font-mono text-[9px] uppercase tracking-widest text-ink-4 font-semibold mb-3">
              Referenced Data
            </div>
            <div className="space-y-2">
              <div className="px-2.5 py-1.5 bg-stone/10 dark:bg-stone/5 border border-stone/20 rounded text-xs font-mono text-ink dark:text-off-white inline-block w-full">
                Pipeline: 4 active
              </div>
              <div className="px-2.5 py-1.5 bg-stone/10 dark:bg-stone/5 border border-stone/20 rounded text-xs font-mono text-ink dark:text-off-white inline-block w-full">
                Delivery: Sprint 12
              </div>
              <div className="px-2.5 py-1.5 bg-stone/10 dark:bg-stone/5 border border-stone/20 rounded text-xs font-mono text-ink dark:text-off-white inline-block w-full">
                Team: 6 members
              </div>
              <div className="px-2.5 py-1.5 bg-stone/10 dark:bg-stone/5 border border-stone/20 rounded text-xs font-mono text-ink dark:text-off-white inline-block w-full">
                Calendar: 4 meetings
              </div>
            </div>
          </div>

          <div>
            <div className="font-mono text-[9px] uppercase tracking-widest text-ink-4 font-semibold mb-3">
              Sources Used
            </div>
            <div className="space-y-2">
              <div className="px-2.5 py-1.5 bg-stone/10 dark:bg-stone/5 border border-stone/20 rounded text-xs font-mono text-ink dark:text-off-white inline-block w-full">
                #delivery-build (6 msgs)
              </div>
              <div className="px-2.5 py-1.5 bg-stone/10 dark:bg-stone/5 border border-stone/20 rounded text-xs font-mono text-ink dark:text-off-white inline-block w-full">
                Task: NVIDIA eval
              </div>
              <div className="px-2.5 py-1.5 bg-stone/10 dark:bg-stone/5 border border-stone/20 rounded text-xs font-mono text-ink dark:text-off-white inline-block w-full">
                Calendar: 14:00 event
              </div>
              <div className="px-2.5 py-1.5 bg-stone/10 dark:bg-stone/5 border border-stone/20 rounded text-xs font-mono text-ink dark:text-off-white inline-block w-full">
                Team capacity API
              </div>
            </div>
          </div>

          <div>
            <div className="font-mono text-[9px] uppercase tracking-widest text-ink-4 font-semibold mb-3">
              Linked Items
            </div>
            <ul className="space-y-2">
              <li className="text-xs font-mono text-olive hover:underline cursor-pointer truncate">View PAI-POL-001 in Delivery</li>
              <li className="text-xs font-mono text-olive hover:underline cursor-pointer truncate">View Meridian Corp in Pipeline</li>
              <li className="text-xs font-mono text-olive hover:underline cursor-pointer truncate">View NVIDIA eval task</li>
              <li className="text-xs font-mono text-olive hover:underline cursor-pointer truncate">Open team capacity</li>
            </ul>
          </div>

        </div>
      </div>
    </div>
  );
}
