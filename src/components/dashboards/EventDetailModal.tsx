'use client';

import React, { useState } from 'react';
import { 
  X, 
  Calendar as CalendarIcon, 
  Clock, 
  Video, 
  Copy, 
  Check, 
  Users, 
  FileText, 
  ExternalLink,
  Trash2,
  Share2,
  Lock
} from 'lucide-react';
import { CalendarEventItem } from './types';
import { useAuthUser } from './useAuthUser';
import { toast } from '@/lib/toast';

interface EventDetailModalProps {
  event: CalendarEventItem | null;
  isOpen: boolean;
  onClose: () => void;
  onJoinVideo?: (roomId: string, title: string) => void;
  onDeleteEvent?: (eventId: string) => void;
  isAdmin?: boolean;
}

export function parseEventDescription(description?: string) {
  if (!description) return { cleanDescription: '', videoRoomId: null, attendeeNames: [] };
  
  const videoMatch = description.match(/\[Video Room:\s*([^\]]+)\]/i);
  const videoRoomId = videoMatch ? videoMatch[1].trim() : null;

  const attendeesMatch = description.match(/(?:\[Attendees:\s*([^\]]+)\]|Attendees:\s*([^\n]+))/i);
  const rawAttendees = attendeesMatch ? (attendeesMatch[1] || attendeesMatch[2]) : '';
  const attendeeNames = rawAttendees 
    ? rawAttendees.split(',').map(a => a.trim()).filter(Boolean) 
    : [];

  const cleanDescription = description
    .replace(/\[Video Room:\s*[^\]]+\]/gi, '')
    .replace(/(?:\[Attendees:\s*[^\]]+\]|Attendees:\s*[^\n]+)/gi, '')
    .trim();

  return { cleanDescription, videoRoomId, attendeeNames };
}

export function EventDetailModal({
  event,
  isOpen,
  onClose,
  onJoinVideo,
  onDeleteEvent,
  isAdmin = false
}: EventDetailModalProps) {
  const [copied, setCopied] = useState(false);
  const currentUser = useAuthUser();

  if (!isOpen || !event) return null;

  const { cleanDescription, videoRoomId, attendeeNames } = parseEventDescription(event.description);
  
  const isAdministrator = isAdmin || (Array.isArray(currentUser?.roles) && currentUser.roles.includes('admin'));
  const isAuthorizedToJoin = !attendeeNames.length || isAdministrator || attendeeNames.some((att) => {
    const attLower = att.trim().toLowerCase();
    const userName = `${currentUser?.first_name || ''} ${currentUser?.last_name || ''}`.trim().toLowerCase();
    const firstName = (currentUser?.first_name || '').toLowerCase();
    const userEmail = (currentUser?.email || '').toLowerCase();
    const userId = String(currentUser?.id || '').toLowerCase();

    return (
      attLower === userId ||
      attLower === userEmail ||
      attLower === userName ||
      (firstName.length > 1 && attLower.includes(firstName))
    );
  });

  // Format meeting URL
  const meetingUrl = typeof window !== 'undefined' && videoRoomId 
    ? `${window.location.origin}/meeting?room=${encodeURIComponent(videoRoomId)}`
    : videoRoomId ? `https://kaizen.app/meeting?room=${videoRoomId}` : '';

  const handleCopyLink = () => {
    if (!meetingUrl && !videoRoomId) return;
    const textToCopy = meetingUrl || `Video Room ID: ${videoRoomId}`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    toast.success('Link copied', 'Meeting link copied to your clipboard.');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleJoin = () => {
    if (!isAuthorizedToJoin) {
      toast.error('Access Restricted', 'You are not invited to join this private meeting.');
      return;
    }
    if (videoRoomId && onJoinVideo) {
      onClose();
      onJoinVideo(videoRoomId, event.title);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div 
        className="w-full max-w-lg bg-white dark:bg-[#1A1F22] border border-stone/50 dark:border-stone/20 rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Header */}
        <div className="px-6 pt-5 pb-4 border-b border-stone/20 dark:border-stone/15 flex items-start justify-between gap-3 bg-fog/20 dark:bg-stone/5">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className={`w-2.5 h-2.5 rounded-full ${event.colorBadge?.includes('bg-') ? event.colorBadge : 'bg-olive'}`} />
              <span className="font-mono text-[11px] font-semibold text-ink-3 dark:text-ink-4 uppercase tracking-wider">
                {event.category || 'Schedule Event'}
              </span>
              {videoRoomId && (
                <span className="inline-flex items-center gap-1 font-mono text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  <Video size={10} /> Video Call Attached
                </span>
              )}
            </div>
            <h2 className="font-serif text-xl font-medium text-ink dark:text-off-white leading-tight break-words">
              {event.title}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-ink-4 hover:text-ink dark:hover:text-white rounded-lg hover:bg-stone/20 dark:hover:bg-stone/10 transition-colors shrink-0 cursor-pointer"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body Content */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">
          {/* Date & Time Info Card */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-fog/40 dark:bg-stone/10 border border-stone/30 dark:border-stone/15">
              <div className="w-8 h-8 rounded-lg bg-olive/15 text-olive flex items-center justify-center shrink-0">
                <CalendarIcon size={16} />
              </div>
              <div className="min-w-0">
                <div className="font-mono text-[10px] uppercase text-ink-4 tracking-wider">Date</div>
                <div className="font-serif text-xs font-medium text-ink dark:text-off-white truncate">
                  {event.dateStr || (event as any).date || 'Today'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-fog/40 dark:bg-stone/10 border border-stone/30 dark:border-stone/15">
              <div className="w-8 h-8 rounded-lg bg-olive/15 text-olive flex items-center justify-center shrink-0">
                <Clock size={16} />
              </div>
              <div className="min-w-0">
                <div className="font-mono text-[10px] uppercase text-ink-4 tracking-wider">Time / Duration</div>
                <div className="font-serif text-xs font-medium text-ink dark:text-off-white truncate">
                  {event.timeStr || (event as any).time || 'Scheduled'}
                </div>
              </div>
            </div>
          </div>

          {/* Video Meeting Card (if applicable) */}
          {videoRoomId && (
            <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent border border-emerald-500/30 dark:border-emerald-500/20 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                    Live Video Conference
                  </span>
                </div>
                <span className="font-mono text-[10px] text-ink-4">
                  ID: {videoRoomId}
                </span>
              </div>

              {/* Copy Meeting Link Preview Bar */}
              <div className="flex items-center gap-2 p-2 rounded-lg bg-white/80 dark:bg-[#121618] border border-emerald-500/20 shadow-2xs">
                <input
                  type="text"
                  readOnly
                  value={meetingUrl}
                  className="flex-1 bg-transparent text-xs font-mono text-ink-3 dark:text-ink-4 outline-none truncate select-all cursor-pointer"
                  onClick={(e) => (e.target as HTMLInputElement).select()}
                />
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-stone/15 hover:bg-stone/25 dark:bg-stone/20 dark:hover:bg-stone/30 text-ink dark:text-white text-[11px] font-mono font-medium transition-all shrink-0 cursor-pointer shadow-2xs"
                  title="Copy video link"
                >
                  {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                  <span>{copied ? 'Copied!' : 'Copy Link'}</span>
                </button>
              </div>

              {/* Join Video Action or Locked State */}
              {isAuthorizedToJoin ? (
                <button
                  type="button"
                  onClick={handleJoin}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition-colors shadow-xs cursor-pointer font-mono"
                >
                  <Video size={16} />
                  <span>Join Video Call Now</span>
                </button>
              ) : (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center gap-2 text-amber-600 dark:text-amber-400 font-mono text-xs text-center">
                  <Lock size={14} className="shrink-0" />
                  <span>Private Meeting · Only invited attendees can join</span>
                </div>
              )}
            </div>
          )}

          {/* Attendees List */}
          {attendeeNames.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-ink-4">
                <Users size={14} />
                <h4 className="font-mono text-xs uppercase font-semibold tracking-wider">
                  Attendees ({attendeeNames.length})
                </h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {attendeeNames.map((name, idx) => (
                  <div 
                    key={idx}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-fog/60 dark:bg-stone/10 border border-stone/40 dark:border-stone/20 text-xs font-mono text-ink dark:text-off-white"
                  >
                    <div className="w-5 h-5 rounded-full bg-olive/20 text-olive font-bold text-[10px] flex items-center justify-center">
                      {name.charAt(0).toUpperCase()}
                    </div>
                    <span>{name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Description & Agenda */}
          {cleanDescription ? (
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-ink-4">
                <FileText size={14} />
                <h4 className="font-mono text-xs uppercase font-semibold tracking-wider">
                  Notes &amp; Agenda
                </h4>
              </div>
              <div className="p-3.5 rounded-xl bg-fog/30 dark:bg-stone/10 border border-stone/30 dark:border-stone/20 text-xs font-serif text-ink-2 dark:text-stone-300 whitespace-pre-wrap leading-relaxed">
                {cleanDescription}
              </div>
            </div>
          ) : (
            !videoRoomId && attendeeNames.length === 0 && (
              <div className="py-4 text-center text-ink-4 font-mono text-xs italic">
                No additional description provided for this event.
              </div>
            )
          )}
        </div>

        {/* Modal Bottom Footer */}
        <div className="px-6 py-3.5 border-t border-stone/20 dark:border-stone/15 flex items-center justify-between gap-3 bg-fog/30 dark:bg-stone/5">
          {isAdmin && onDeleteEvent && event.id ? (
            <button
              type="button"
              onClick={() => {
                if (confirm('Are you sure you want to delete this schedule event?')) {
                  onDeleteEvent(event.id);
                  onClose();
                }
              }}
              className="flex items-center gap-1.5 text-red-500 hover:text-red-600 font-mono text-xs transition-colors cursor-pointer"
            >
              <Trash2 size={14} />
              <span>Delete Event</span>
            </button>
          ) : (
            <div />
          )}

          <button
            type="button"
            onClick={onClose}
            className="py-2 px-4 rounded-xl bg-stone/20 hover:bg-stone/30 text-ink dark:text-off-white text-xs font-mono font-medium transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
