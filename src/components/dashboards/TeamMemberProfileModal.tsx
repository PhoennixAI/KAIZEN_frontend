'use client';

import React, { useState } from 'react';
import { X, Mail, MessageSquare, Video, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { PresenceMember } from './TeamPresenceModal';
import { useVideoStore } from '@/store/videoStore';
import { useAuthUser } from './useAuthUser';
import { useSocket } from '@/hooks/useSocket';
import api from '@/lib/api';
import { toast } from '@/lib/toast';

interface TeamMemberProfileModalProps {
  member: PresenceMember | null;
  isOpen: boolean;
  onClose: () => void;
  onStartMeeting?: (member: PresenceMember) => void;
  targetRole?: 'admin' | 'staff';
}

export function TeamMemberProfileModal({
  member,
  isOpen,
  onClose,
  onStartMeeting,
  targetRole = 'admin',
}: TeamMemberProfileModalProps) {
  const router = useRouter();
  const user = useAuthUser();
  const socket = useSocket(user?.id);
  const { setActiveCall } = useVideoStore();
  const [startingMeeting, setStartingMeeting] = useState(false);

  if (!isOpen || !member) return null;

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

  const handleSendMessage = () => {
    onClose();
    const basePath = targetRole === 'staff' ? '/dashboard/staff/messages' : '/dashboard/admin/messages';
    router.push(`${basePath}?dm=${member.id}`);
  };

  const activities = member.activities && member.activities.length > 0 ? member.activities : [
    'Approved PAI-POL-001 Employee Handbook draft - 2h ago',
    'Reviewed KAIZEN OS build spec with Precious - this morning',
    'Signed off NVIDIA NIM evaluation criteria - yesterday',
  ];

  const handleUsername = member.name.toLowerCase().replace(/\s+/g, '.');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 dark:bg-black/80 backdrop-blur-xs animate-fadeIn">
      <div 
        className="w-full max-w-md bg-white dark:bg-[#1A1F22] rounded-2xl border border-stone/50 dark:border-stone/20 shadow-2xl overflow-hidden flex flex-col animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Close button */}
        <div className="px-6 pt-5 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-stone/40 dark:border-stone/20 flex items-center justify-center text-ink-4 hover:text-ink dark:hover:text-white hover:bg-stone/10 dark:hover:bg-stone/5 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 pb-6 pt-1 space-y-5 overflow-y-auto max-h-[75vh]">
          {/* Avatar & Identity Header */}
          <div className="flex flex-col items-center text-center">
            <div className="relative mb-3">
              <div className={`w-16 h-16 rounded-full ${member.bg} text-white flex items-center justify-center font-serif text-xl font-medium overflow-hidden border-2 border-stone/20 shadow-md`}>
                {member.avatarUrl ? (
                  <img 
                    src={member.avatarUrl} 
                    alt={member.name} 
                    className="w-full h-full object-cover" 
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  />
                ) : (
                  <span>{member.initials}</span>
                )}
              </div>
              {/* Online Dot */}
              <span className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-[#47B881] border-2 border-white dark:border-[#1A1F22]" />
            </div>

            <h2 className="font-serif text-lg font-bold text-ink dark:text-off-white">
              {member.name}
            </h2>
            <div className="font-mono text-xs text-ink-3 dark:text-ink-4 uppercase tracking-wider mt-0.5">
              {member.role}
            </div>
            <div className="font-mono text-[10px] text-ink-4 uppercase tracking-widest mt-0.5">
              {member.department || 'LEADERSHIP'}
            </div>

            <div className="mt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#E3F5EC] dark:bg-[#163828] text-[#2C7A53] dark:text-[#5BD897] font-mono text-[11px] font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-[#47B881]" />
                Available
              </span>
            </div>
          </div>

          {/* 2 Metric Cards */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#EBE7DF]/50 dark:bg-stone/10 rounded-xl p-3.5 text-center border border-stone/30 dark:border-stone/15">
              <div className="font-serif text-2xl font-medium text-ink dark:text-off-white">
                {member.capacity || '100%'}
              </div>
              <div className="font-mono text-[11px] text-ink-4 mt-0.5">
                Capacity
              </div>
            </div>

            <div className="bg-[#EBE7DF]/50 dark:bg-stone/10 rounded-xl p-3.5 text-center border border-stone/30 dark:border-stone/15">
              <div className="font-serif text-2xl font-medium text-ink dark:text-off-white">
                {member.activeTasks || 3}
              </div>
              <div className="font-mono text-[11px] text-ink-4 mt-0.5">
                Active tasks
              </div>
            </div>
          </div>

          {/* Contacts Section */}
          <div className="space-y-2.5 pt-1">
            <div className="font-mono text-[10px] uppercase font-bold tracking-wider text-ink-4">
              CONTACTS
            </div>
            <div className="space-y-2 text-xs font-serif text-ink-2 dark:text-off-white/90">
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-ink-4 shrink-0" />
                <a href={`mailto:${member.email || 'team@phoennixai.com'}`} className="hover:text-olive-dark dark:hover:text-olive transition-colors truncate">
                  {member.email || `${member.name.toLowerCase().replace(/\s+/g, '')}@phoennixai.com`}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4 text-ink-4 shrink-0" />
                <span className="truncate font-serif">
                  @{handleUsername} on Kaizen OS
                </span>
              </div>
            </div>
          </div>

          {/* Recent Activity Section */}
          <div className="space-y-2.5 pt-2 border-t border-stone/20 dark:border-stone/10">
            <div className="font-mono text-[10px] uppercase font-bold tracking-wider text-ink-4">
              RECENT ACTIVITY
            </div>
            <div className="space-y-2.5">
              {activities.map((act, i) => (
                <div key={i} className="flex items-start gap-2.5 text-xs font-serif text-ink-2 dark:text-off-white/80 leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-stone-400 dark:bg-stone-500 shrink-0 mt-1.5" />
                  <span>{act}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4.5 border-t border-stone/30 dark:border-stone/15 bg-fog/20 dark:bg-stone/5 flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleStartMeeting}
            className="flex-1 py-2.5 px-4 rounded-xl border border-stone/50 dark:border-stone/30 font-serif text-sm font-semibold text-ink dark:text-off-white hover:bg-stone/10 dark:hover:bg-stone/10 transition-colors cursor-pointer"
          >
            Start Meeting
          </button>
          <button
            type="button"
            onClick={handleSendMessage}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#4D5F66] hover:bg-[#3D4D54] text-white font-serif text-sm font-semibold transition-colors shadow-xs cursor-pointer"
          >
            Send Message
          </button>
        </div>
      </div>
    </div>
  );
}
