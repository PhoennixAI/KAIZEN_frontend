'use client';

import React, { useState } from 'react';
import { X, ChevronDown } from 'lucide-react';
import { toast } from '@/lib/toast';

interface RoleMember {
  id: string;
  name: string;
  subRole: string;
  currentRole: string;
  avatarUrl?: string;
  initials: string;
  bg: string;
}

const INITIAL_MEMBERS: RoleMember[] = [
  {
    id: 'valerie',
    name: 'Valerie Wilcox',
    subRole: 'SUPER ADMIN',
    currentRole: 'Super Admin',
    avatarUrl: '/avatars/valerie.jpg',
    initials: 'VW',
    bg: 'bg-slate-800',
  },
  {
    id: 'precious',
    name: 'Precious Onwukwe',
    subRole: 'SUPER ADMIN',
    currentRole: 'Team Member',
    avatarUrl: '/avatars/precious.jpg',
    initials: 'PO',
    bg: 'bg-[#4B6B5C]',
  },
  {
    id: 'mayah',
    name: 'Mayah Shobooye',
    subRole: 'SUPER ADMIN',
    currentRole: 'Team Member',
    initials: 'MS',
    bg: 'bg-[#2C3E4E]',
  },
  {
    id: 'gbemsi',
    name: 'Gbemsi',
    subRole: 'SUPER ADMIN',
    currentRole: 'Team Member',
    initials: 'GB',
    bg: 'bg-[#5C5541]',
  },
  {
    id: 'jayden',
    name: 'Jayden',
    subRole: 'SUPER ADMIN',
    currentRole: 'Team Member',
    initials: 'JA',
    bg: 'bg-[#415C5A]',
  },
  {
    id: 'lena',
    name: 'Lena Okafor',
    subRole: 'SUPER ADMIN',
    currentRole: 'New Joiner',
    initials: 'LO',
    bg: 'bg-emerald-700',
  },
];

const AVAILABLE_ROLES = ['Super Admin', 'Admin', 'Team Member', 'New Joiner', 'Partner', 'Client'];

interface RolesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function RolesModal({ isOpen, onClose, onSuccess }: RolesModalProps) {
  const [members, setMembers] = useState<RoleMember[]>(INITIAL_MEMBERS);
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const handleRoleChange = (id: string, newRole: string) => {
    setMembers(prev => prev.map(m => m.id === id ? { ...m, currentRole: newRole } : m));
  };

  const handleAccept = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast.success('Roles Updated', 'Team permissions and access roles updated successfully.');
      if (onSuccess) onSuccess();
      onClose();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 dark:bg-black/80 backdrop-blur-xs animate-fadeIn">
      <div 
        className="w-full max-w-lg bg-white dark:bg-[#1A1F22] rounded-2xl border border-stone/50 dark:border-stone/20 shadow-2xl overflow-hidden flex flex-col animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-stone/30 dark:border-stone/15 flex items-start justify-between shrink-0">
          <div>
            <h2 className="font-serif text-lg font-bold text-ink dark:text-off-white">
              Roles
            </h2>
            <p className="font-mono text-xs text-ink-4 mt-0.5">
              Who has access to what across Kaizen OS
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-stone/40 dark:border-stone/20 flex items-center justify-center text-ink-4 hover:text-ink dark:hover:text-white hover:bg-stone/10 dark:hover:bg-stone/5 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 overflow-y-auto max-h-[75vh]">
          {/* Members List */}
          <div className="space-y-4">
            {members.map((member) => (
              <div key={member.id} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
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
                    {/* Green online dot */}
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#47B881] border-2 border-white dark:border-[#1A1F22]" />
                  </div>

                  <div className="min-w-0">
                    <div className="font-serif text-sm font-semibold text-ink dark:text-off-white truncate">
                      {member.name}
                    </div>
                    <div className="font-mono text-[9px] uppercase tracking-widest text-ink-4 font-medium">
                      {member.subRole}
                    </div>
                  </div>
                </div>

                {/* Role Dropdown */}
                <div className="relative shrink-0">
                  <select
                    value={member.currentRole}
                    onChange={(e) => handleRoleChange(member.id, e.target.value)}
                    className="appearance-none font-mono text-xs text-ink dark:text-off-white bg-transparent border border-stone/40 dark:border-stone/30 hover:border-stone/70 dark:hover:border-stone/50 rounded-lg py-1.5 pl-3 pr-8 cursor-pointer focus:outline-none focus:ring-1 focus:ring-olive transition-colors"
                  >
                    {AVAILABLE_ROLES.map((r) => (
                      <option key={r} value={r} className="bg-white dark:bg-[#1A1F22] text-ink dark:text-off-white">
                        {r}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-ink-4 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            ))}
          </div>

          {/* Agenda Section */}
          <div className="pt-2 border-t border-stone/20 dark:border-stone/15 space-y-1">
            <div className="font-mono text-[10px] uppercase font-bold tracking-wider text-ink-4">
              AGENDA
            </div>
            <p className="font-serif text-xs text-ink-2 dark:text-off-white/80 leading-relaxed">
              Review NVIDIA NIM evaluation findings. Discuss integration feasibility, cost analysis, and next steps for Llama 3.1 Nemotron deployment.
            </p>
          </div>

          {/* Calendar Sync Section */}
          <div className="space-y-1">
            <div className="font-mono text-[10px] uppercase font-bold tracking-wider text-ink-4">
              CALENDAR SYNC
            </div>
            <p className="font-serif text-xs font-semibold text-ink dark:text-off-white">
              Kaizen Calendar + Google Calendar
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4.5 border-t border-stone/30 dark:border-stone/15 bg-fog/20 dark:bg-stone/5 flex items-center gap-3.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 px-4 rounded-xl border border-stone/50 dark:border-stone/30 font-serif text-sm font-semibold text-ink dark:text-off-white hover:bg-stone/10 dark:hover:bg-stone/10 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleAccept}
            disabled={saving}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#4D5F66] hover:bg-[#3D4D54] text-white font-serif text-sm font-semibold transition-colors shadow-xs cursor-pointer disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Accept'}
          </button>
        </div>
      </div>
    </div>
  );
}
