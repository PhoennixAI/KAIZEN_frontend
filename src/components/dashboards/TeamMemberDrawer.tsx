'use client';

import React, { useState } from 'react';
import { X, Video, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useVideoStore } from '@/store/videoStore';
import { useAuthUser } from './useAuthUser';
import { useSocket } from '@/hooks/useSocket';
import api from '@/lib/api';
import { toast } from '@/lib/toast';

export interface TeamMemberData {
  id?: string;
  email?: string;
  name: string;
  role: string;
  cap?: string;
  capClass?: string;
  initials?: string;
  bg?: string;
  avatarUrl?: string;
  status?: string;
  activeProjects?: number | string;
  meetingsToday?: number | string;
  activeTasks?: number | string;
  currentTasks?: { title: string; color: string }[];
}

interface TeamMemberDrawerProps {
  member: TeamMemberData | null;
  isOpen: boolean;
  onClose: () => void;
  onStartMeeting?: (member: TeamMemberData) => void;
  onSendMessage?: (member: TeamMemberData) => void;
}

export function TeamMemberDrawer({
  member,
  isOpen,
  onClose,
  onStartMeeting,
  onSendMessage,
}: TeamMemberDrawerProps) {
  const router = useRouter();
  const user = useAuthUser();
  const socket = useSocket(user?.id);
  const { setActiveCall } = useVideoStore();
  const [startingMeeting, setStartingMeeting] = useState(false);

  if (!isOpen || !member) return null;

  const currentTasks = member.currentTasks || [
    { title: 'Review KAIZEN OS build spec', color: 'bg-[#E05252]' },
    { title: 'Approve PAI-POL-001', color: 'bg-[#E05252]' },
    { title: 'Sign off NVIDIA eval', color: 'bg-[#A8A542]' },
  ];

  const handleSendMessage = () => {
    if (onSendMessage) {
      onSendMessage(member);
    } else {
      onClose();
      const dmTarget = member.id || member.email || member.name;
      router.push(`/dashboard/admin/messages?dm=${encodeURIComponent(dmTarget)}`);
    }
  };

  const handleStartMeeting = async () => {
    if (onStartMeeting) {
      onStartMeeting(member);
      return;
    }

    try {
      setStartingMeeting(true);
      const targetUserId = member.id || member.name;
      const callerId = user?.id || 'admin';
      const roomId = `dm_${[String(targetUserId), String(callerId)].sort().join('_')}`;
      const participantName = user ? `${user.first_name} ${user.last_name}` : 'KAIZEN Team Member';

      const { data } = await api.post('/video/token', {
        roomName: roomId,
        participantName
      });

      setActiveCall({
        roomId,
        roomTitle: `Call with ${member.name}`,
        token: data.token,
        serverUrl: data.serverUrl || process.env.NEXT_PUBLIC_LIVEKIT_URL || '',
        isMinimized: false,
        isAudioOnly: false,
        callType: 'dm'
      });

      if (member.id) {
        socket?.emit('call:invite', {
          targetUserId: member.id,
          roomId,
          callerId: user?.id,
          callerName: participantName,
          callerAvatar: user?.avatar_url,
          callType: 'dm'
        });
      }

      toast.success('Meeting Started', `Connecting to instant meeting with ${member.name}...`);
      onClose();
    } catch (err) {
      console.error('Failed to start instant meeting:', err);
      toast.error('Error', 'Failed to start instant meeting session.');
    } finally {
      setStartingMeeting(false);
    }
  };

  const avatarSrc = member.avatarUrl || (member.name === 'Valerie Wilcox' ? '/avatars/valerie.jpg' : member.name === 'Precious Onwukwe' ? '/avatars/precious.jpg' : null);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fadeIn">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-ink/40 dark:bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white dark:bg-[#1A1F22] shadow-2xl flex flex-col justify-between border-l border-stone/50 dark:border-stone/20 animate-slide-left">
          
          {/* Header */}
          <div className="px-6 py-4.5 border-b border-stone/40 dark:border-stone/20 flex items-center justify-between shrink-0">
            <h2 className="font-serif text-lg font-medium text-ink dark:text-off-white">
              Team Member
            </h2>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg border border-stone/40 dark:border-stone/20 flex items-center justify-center text-ink-4 hover:text-ink dark:hover:text-white hover:bg-stone/10 dark:hover:bg-stone/5 transition-colors"
              title="Close drawer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
            
            {/* Avatar & Profile Identity */}
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-slate-dark text-white flex items-center justify-center font-serif text-xl font-medium overflow-hidden shadow-sm border-2 border-white dark:border-ink mb-3 relative">
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt={member.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <span>{member.initials || member.name.charAt(0)}</span>
                )}
              </div>
              <h3 className="font-serif text-xl font-medium text-ink dark:text-off-white">
                {member.name}
              </h3>
              <p className="font-mono text-[10px] text-ink-4 uppercase tracking-widest mt-1">
                {member.role}
              </p>
              <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#EAF5EE] dark:bg-[#1C3325] text-[#47B881] font-mono text-xs font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-[#47B881]" />
                <span>{member.status || 'Available'}</span>
              </div>
            </div>

            {/* 4 Metric KPI Cards (2x2) */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#EFEFE8] dark:bg-[#252C30] rounded-xl p-3.5 text-center border border-stone/30 dark:border-stone/10">
                <div className="font-mono text-lg font-bold text-ink dark:text-off-white">
                  {member.cap || '100%'}
                </div>
                <div className="font-mono text-[10px] text-ink-4 uppercase tracking-wider mt-0.5">
                  Capacity
                </div>
              </div>

              <div className="bg-[#EFEFE8] dark:bg-[#252C30] rounded-xl p-3.5 text-center border border-stone/30 dark:border-stone/10">
                <div className="font-mono text-lg font-bold text-ink dark:text-off-white">
                  {member.activeProjects ?? '7'}
                </div>
                <div className="font-mono text-[10px] text-ink-4 uppercase tracking-wider mt-0.5">
                  Active projects
                </div>
              </div>

              <div className="bg-[#EFEFE8] dark:bg-[#252C30] rounded-xl p-3.5 text-center border border-stone/30 dark:border-stone/10">
                <div className="font-mono text-lg font-bold text-ink dark:text-off-white">
                  {member.meetingsToday ? `${member.meetingsToday} Today` : '4 Today'}
                </div>
                <div className="font-mono text-[10px] text-ink-4 uppercase tracking-wider mt-0.5">
                  Meetings
                </div>
              </div>

              <div className="bg-[#EFEFE8] dark:bg-[#252C30] rounded-xl p-3.5 text-center border border-stone/30 dark:border-stone/10">
                <div className="font-mono text-lg font-bold text-ink dark:text-off-white">
                  {member.activeTasks ?? '3'}
                </div>
                <div className="font-mono text-[10px] text-ink-4 uppercase tracking-wider mt-0.5">
                  Active tasks
                </div>
              </div>
            </div>

            {/* Current Tasks */}
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-ink-4 font-bold mb-3">
                CURRENT TASKS
              </div>
              <div className="divide-y divide-stone/30 dark:divide-stone/15">
                {currentTasks.map((task, idx) => (
                  <div key={idx} className="py-3 flex items-center gap-2.5">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${task.color}`} />
                    <span className="font-serif text-sm text-ink dark:text-off-white">
                      {task.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Footer Action Buttons */}
          <div className="p-6 border-t border-stone/40 dark:border-stone/20 flex items-center gap-3 shrink-0 bg-white dark:bg-[#1A1F22]">
            <button
              type="button"
              onClick={handleStartMeeting}
              className="flex-1 py-3 px-4 rounded-xl border border-[#556970] text-[#556970] dark:text-off-white hover:bg-[#556970]/10 font-serif text-sm font-medium transition-colors text-center"
            >
              Start Meeting
            </button>
            <button
              type="button"
              onClick={handleSendMessage}
              className="flex-1 py-3 px-4 rounded-xl bg-[#556970] hover:bg-[#46575D] text-white font-serif text-sm font-medium transition-colors shadow-xs text-center"
            >
              Send Message
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
