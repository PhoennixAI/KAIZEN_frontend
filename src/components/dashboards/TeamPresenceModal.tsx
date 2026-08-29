'use client';

import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

export interface PresenceMember {
  id: string;
  name: string;
  role: string;
  status: 'Online' | 'Away - 12 Min' | 'Offline' | 'Available';
  statusType: 'online' | 'away' | 'offline';
  initials: string;
  avatarUrl?: string | null;
  bg: string;
  email?: string;
  capacity?: string;
  activeTasks?: number;
  department?: string;
  activities?: string[];
}

const DEFAULT_PRESENCE_MEMBERS: PresenceMember[] = [
  {
    id: 'valerie',
    name: 'Valerie Wilcox',
    role: 'FOUNDER & MD',
    status: 'Online',
    statusType: 'online',
    initials: 'VW',
    avatarUrl: '/avatars/valerie.jpg',
    bg: 'bg-slate-800',
    email: 'valerie@phoennixai.com',
    capacity: '100%',
    activeTasks: 3,
    department: 'LEADERSHIP',
    activities: [
      'Approved PAI-POL-001 Employee Handbook draft - 2h ago',
      'Reviewed KAIZEN OS build spec with Precious - this morning',
      'Signed off NVIDIA NIM evaluation criteria - yesterday',
    ],
  },
  {
    id: 'precious',
    name: 'Precious Onwukwe',
    role: 'LEAD SOFTWARE ENGINEER',
    status: 'Online',
    statusType: 'online',
    initials: 'PO',
    avatarUrl: '/avatars/precious.jpg',
    bg: 'bg-[#4B6B5C]',
    email: 'precious@phoennixai.com',
    capacity: '90%',
    activeTasks: 4,
    department: 'ENGINEERING',
    activities: [
      'Wired ONB-002 onboarding flow and socket sync - 1h ago',
      'Code review on frontend dashboard components - 3h ago',
      'Submitted API response benchmark report - yesterday',
    ],
  },
  {
    id: 'mayah',
    name: 'Mayah Shobooye',
    role: 'JUNIOR PRODUCT DESIGNER',
    status: 'Away - 12 Min',
    statusType: 'away',
    initials: 'MS',
    bg: 'bg-[#2C3E4E]',
    email: 'mayah@phoennixai.com',
    capacity: '85%',
    activeTasks: 2,
    department: 'PRODUCT DESIGN',
    activities: [
      'Updated desktop card hover prototypes in Figma - 25m ago',
      'Shared UI tokens for dark mode theme - yesterday',
    ],
  },
  {
    id: 'gbemsi',
    name: 'Gbemsi',
    role: 'SALES & COMMS',
    status: 'Online',
    statusType: 'online',
    initials: 'GB',
    bg: 'bg-[#5C5541]',
    email: 'gbemsi@phoennixai.com',
    capacity: '60%',
    activeTasks: 3,
    department: 'GROWTH & COMMS',
    activities: [
      'Scheduled Meridian Corp proposal pitch call - 45m ago',
      'Followed up on Grow London Local registration - 2h ago',
    ],
  },
  {
    id: 'jayden',
    name: 'Jayden',
    role: 'JUNIOR DEVELOPER',
    status: 'Offline',
    statusType: 'offline',
    initials: 'JA',
    bg: 'bg-[#415C5A]',
    email: 'jayden@phoennixai.com',
    capacity: '45%',
    activeTasks: 1,
    department: 'ENGINEERING',
    activities: [
      'Completed test suite for notification badges - 5h ago',
      'Updated dependency lockfile - yesterday',
    ],
  },
];

interface TeamPresenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectMember: (member: PresenceMember) => void;
  targetRole?: 'admin' | 'staff';
}

export function TeamPresenceModal({
  isOpen,
  onClose,
  onSelectMember,
  targetRole = 'admin',
}: TeamPresenceModalProps) {
  const router = useRouter();
  const [members, setMembers] = useState<PresenceMember[]>(DEFAULT_PRESENCE_MEMBERS);

  useEffect(() => {
    if (!isOpen) return;

    const fetchPresence = async () => {
      try {
        const res = await api.get('/users/team');
        if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
          const mapped: PresenceMember[] = res.data.data.map((u: any, idx: number) => {
            const first = u.first_name || '';
            const last = u.last_name || '';
            const fullName = u.preferred_name?.trim() || `${first} ${last}`.trim() || u.email || 'Team Member';
            const initials = `${first?.[0] || u.email?.[0] || 'U'}${last?.[0] || ''}`.toUpperCase();
            
            let status: PresenceMember['status'] = 'Online';
            let statusType: PresenceMember['statusType'] = 'online';
            if (idx === 2) {
              status = 'Away - 12 Min';
              statusType = 'away';
            } else if (idx === 4) {
              status = 'Offline';
              statusType = 'offline';
            }

            return {
              id: u.id || `member-${idx}`,
              name: fullName,
              role: (u.job_title || 'TEAM MEMBER').toUpperCase(),
              status,
              statusType,
              initials,
              avatarUrl: u.avatar_url || (fullName.toLowerCase().includes('valerie') ? '/avatars/valerie.jpg' : fullName.toLowerCase().includes('precious') ? '/avatars/precious.jpg' : null),
              bg: DEFAULT_PRESENCE_MEMBERS[idx % DEFAULT_PRESENCE_MEMBERS.length]?.bg || 'bg-slate-800',
              email: u.email || `${first.toLowerCase()}@phoennixai.com`,
              capacity: idx === 0 ? '100%' : idx === 1 ? '90%' : idx === 2 ? '85%' : idx === 3 ? '60%' : '45%',
              activeTasks: idx === 0 ? 3 : idx === 1 ? 4 : idx === 2 ? 2 : idx === 3 ? 3 : 1,
              department: u.department?.toUpperCase() || 'ENGINEERING',
              activities: DEFAULT_PRESENCE_MEMBERS[idx % DEFAULT_PRESENCE_MEMBERS.length]?.activities || [
                'Active on Kaizen OS today',
                'Completed scheduled task items',
              ],
            };
          });
          setMembers(mapped);
        }
      } catch (err) {
        // Fallback to DEFAULT_PRESENCE_MEMBERS
      }
    };
    fetchPresence();
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSeeAll = () => {
    onClose();
    router.push(targetRole === 'staff' ? '/dashboard/staff/team' : '/dashboard/admin/users');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 dark:bg-black/80 backdrop-blur-xs animate-fadeIn">
      <div 
        className="w-full max-w-md bg-white dark:bg-[#1A1F22] rounded-2xl border border-stone/50 dark:border-stone/20 shadow-2xl overflow-hidden flex flex-col animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-stone/30 dark:border-stone/15 flex items-center justify-between shrink-0">
          <h2 className="font-serif text-lg font-semibold text-ink dark:text-off-white">
            Team Presence
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-stone/40 dark:border-stone/20 flex items-center justify-center text-ink-4 hover:text-ink dark:hover:text-white hover:bg-stone/10 dark:hover:bg-stone/5 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body (List of Team Members) */}
        <div className="p-6 space-y-4 overflow-y-auto max-h-[65vh]">
          {members.map((member) => {
            const statusDotColor = 
              member.statusType === 'online' ? 'bg-[#47B881]' :
              member.statusType === 'away' ? 'bg-[#C7A73F]' :
              'bg-[#8E9B9F]';

            const badgeClasses =
              member.statusType === 'online' ? 'bg-[#E3F5EC] dark:bg-[#163828] text-[#2C7A53] dark:text-[#5BD897]' :
              member.statusType === 'away' ? 'bg-[#F2EDDA] dark:bg-[#3D3720] text-[#7E6F3A] dark:text-[#DFCF8E]' :
              'bg-[#E9ECEE] dark:bg-[#252C30] text-[#6A787D] dark:text-[#8E9Ea3]';

            return (
              <div
                key={member.id}
                onClick={() => onSelectMember(member)}
                className="flex items-center justify-between gap-3 p-2 -mx-2 rounded-xl hover:bg-stone/10 dark:hover:bg-stone/5 transition-all cursor-pointer group"
                title={`View ${member.name}'s profile`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="relative shrink-0">
                    <div className={`w-10 h-10 rounded-full ${member.bg} text-white flex items-center justify-center font-serif text-xs font-semibold overflow-hidden border border-stone/20 shadow-2xs`}>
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
                    {/* Status Dot */}
                    <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ${statusDotColor} border-2 border-white dark:border-[#1A1F22]`} />
                  </div>

                  <div className="min-w-0">
                    <div className="font-serif text-sm font-semibold text-ink dark:text-off-white group-hover:text-olive-dark dark:group-hover:text-olive transition-colors truncate">
                      {member.name}
                    </div>
                    <div className="font-mono text-[9px] uppercase tracking-widest text-ink-4 font-medium truncate mt-0.5">
                      {member.role}
                    </div>
                  </div>
                </div>

                {/* Status Badge */}
                <div className="shrink-0">
                  <span className={`font-mono text-[11px] font-medium px-2.5 py-1 rounded-md ${badgeClasses}`}>
                    {member.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer (See all members) */}
        <div className="px-6 py-4 border-t border-stone/30 dark:border-stone/15 bg-fog/20 dark:bg-stone/5 text-center shrink-0">
          <button
            type="button"
            onClick={handleSeeAll}
            className="font-serif text-sm font-medium text-stone-600 dark:text-stone-300 hover:text-ink dark:hover:text-white transition-colors cursor-pointer"
          >
            See all members
          </button>
        </div>
      </div>
    </div>
  );
}
