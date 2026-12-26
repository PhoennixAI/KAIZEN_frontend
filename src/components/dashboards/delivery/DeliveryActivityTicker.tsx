'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { fetchDeliveryTeamStatus } from '@/lib/deliveryApi';
import { DeliveryTeamMember, DeliveryActivity } from './types';
import { Users, Activity } from 'lucide-react';
import { useStatusAnnouncements } from '@/lib/useStatusAnnouncements';

// AI agents in the team list, e.g. Kairos AI ("Autonomous Agent")
const isAgent = (m: DeliveryTeamMember) => /agent/i.test(m.role || '') || /\bAI\b/.test(m.name);

export function DeliveryActivityTicker() {
  const [teamMembers, setTeamMembers] = useState<DeliveryTeamMember[]>([]);
  const [activities, setActivities] = useState<DeliveryActivity[]>([]);

  // Screen Reader Live Regions: say when an agent's status changes between polls
  const agentStatuses = useMemo(
    () => teamMembers.filter(isAgent).map((m) => ({ id: m.id, name: m.name, status: m.status })),
    [teamMembers]
  );
  useStatusAnnouncements(agentStatuses);

  const loadStatus = async () => {
    try {
      const data = await fetchDeliveryTeamStatus();
      if (data) {
        if (data.team && data.team.length > 0) {
          setTeamMembers(data.team);
        }
        if (data.activities && data.activities.length > 0) {
          setActivities(data.activities);
        }
      }
    } catch (err) {
      console.error('Failed to load team status ticker', err);
    }
  };

  useEffect(() => {
    loadStatus();

    // Listen for custom delivery updates dispatched when tasks move or update
    const handleUpdate = () => {
      loadStatus();
    };

    window.addEventListener('delivery:activity_updated', handleUpdate);
    const interval = setInterval(loadStatus, 15000); // 15s poll

    return () => {
      window.removeEventListener('delivery:activity_updated', handleUpdate);
      clearInterval(interval);
    };
  }, []);

  // Filter core active team members to display compactly
  const visibleMembers = teamMembers.filter((m) =>
    ['Valerie Wilcox', 'Precious Onwukwe', 'Mayah Sinclair', 'George Stavros', 'Kairos AI'].includes(m.name)
  ).slice(0, 5);

  const displayMembers = visibleMembers.length > 0 ? visibleMembers : teamMembers.slice(0, 4);

  return (
    <footer className="h-9 bg-white dark:bg-[#1A1F22] border-t border-stone/30 dark:border-stone/20 px-4 sm:px-6 flex items-center justify-between shrink-0 select-none overflow-x-auto font-mono text-[11px] text-ink-4 scrollbar-none z-10 gap-6">
      {/* Team Member Live Statuses */}
      <div className="flex items-center gap-4 shrink-0 min-w-max">
        <div className="flex items-center gap-1.5 text-ink-3 dark:text-slate-light font-bold text-[10px] uppercase tracking-wider">
          <Users className="w-3 h-3 text-[#4A5D64]" />
          <span>Team Status:</span>
        </div>
        <div className="flex items-center gap-2.5">
          {displayMembers.map((m) => (
            <div
              key={m.id}
              className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-stone/15 dark:bg-white/5 border border-stone/20 dark:border-stone/10"
              title={`${m.name} (${m.role || 'Team Member'}): ${m.status}`}
            >
              <div className="w-3.5 h-3.5 rounded-full bg-[#3E4F55] text-white text-[8px] font-bold flex items-center justify-center shrink-0">
                {m.initials}
              </div>
              <span className="font-semibold text-ink-2 dark:text-slate-light">
                {m.name.split(' ')[0]}:
              </span>
              <span className={`w-1.5 h-1.5 rounded-full ${m.statusColor || 'bg-[#4E752D]'}`} />
              <span className="text-ink-3 dark:text-slate-light/80 text-[10px]">
                {m.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Activity Feed Ticker */}
      <div className="flex items-center gap-5 min-w-max border-l border-stone/20 dark:border-stone/10 pl-4">
        <div className="flex items-center gap-1 text-ink-4 text-[10px] uppercase font-bold tracking-wider">
          <Activity className="w-3 h-3 text-[#4E752D]" />
          <span>Live Activity:</span>
        </div>
        {activities.slice(0, 3).map((item) => (
          <div key={item.id} className="flex items-center gap-1.5 shrink-0">
            <span className={`w-1.5 h-1.5 rounded-full ${item.dotColor || 'bg-[#4E752D]'} shrink-0`} />
            <span className="text-ink-2 dark:text-slate-light font-medium">
              {item.text}
            </span>
            {item.time && <span className="text-ink-4">· {item.time}</span>}
          </div>
        ))}
      </div>
    </footer>
  );
}
