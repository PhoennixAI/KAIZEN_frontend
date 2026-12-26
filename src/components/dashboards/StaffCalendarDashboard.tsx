'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Filter, MoreVertical, Video } from 'lucide-react';
import { ArrowDown01Icon, Add01Icon } from 'hugeicons-react';
import {
  format,
  addMonths,
  subMonths,
  addWeeks,
  subWeeks,
  addDays,
  subDays,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  isSameMonth,
} from 'date-fns';
import api from '@/lib/api';
import { useAuthUser } from './useAuthUser';
import { DashboardShell, LoadingScreen } from './DashboardShell';
import { CalendarEventItem, CalendarItem } from './types';
import { useVideoStore } from '@/store/videoStore';
import { toast } from '@/lib/toast';
import { EventDetailModal } from './EventDetailModal';
import { scrollBehavior } from '@/lib/accessibility';

const extractVideoRoom = (description?: string) => {
  if (!description) return null;
  const match = description.match(/\[Video Room: ([^\]]+)\]/);
  return match ? match[1] : null;
};

function getStyleByColor(color: string = 'olive') {
  switch (color) {
    case 'slate':
      return { colorBadge: 'bg-slate text-white', borderStyle: 'border-l-4 border-l-slate border-stone/40 dark:border-stone/20', dot: 'bg-slate' };
    case 'amber':
      return { colorBadge: 'bg-amber-600 text-white', borderStyle: 'border-l-4 border-l-amber-600 border-stone/40 dark:border-stone/20', dot: 'bg-amber-600' };
    case 'blue':
      return { colorBadge: 'bg-blue-600 text-white', borderStyle: 'border-l-4 border-l-blue-600 border-stone/40 dark:border-stone/20', dot: 'bg-blue-600' };
    case 'purple':
      return { colorBadge: 'bg-purple-600 text-white', borderStyle: 'border-l-4 border-l-purple-600 border-stone/40 dark:border-stone/20', dot: 'bg-purple-600' };
    case 'emerald':
      return { colorBadge: 'bg-emerald-600 text-white', borderStyle: 'border-l-4 border-l-emerald-600 border-stone/40 dark:border-stone/20', dot: 'bg-emerald-600' };
    case 'olive':
    default:
      return { colorBadge: 'bg-olive text-white', borderStyle: 'border-l-4 border-l-olive border-stone/40 dark:border-stone/20', dot: 'bg-olive' };
  }
}

const ALL_HOURS = Array.from({ length: 24 }, (_, i) => i);

export function StaffCalendarDashboard({
  useShell = true,
  requiredRole = 'staff',
}: {
  useShell?: boolean;
  requiredRole?: 'staff' | 'admin';
} = {}) {
  const user = useAuthUser(requiredRole, 'view_calendar');
  const [viewMode, setViewMode] = useState<'DAY' | 'WEEK' | 'MONTH'>('DAY');
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCreateCalModal, setShowCreateCalModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showOtherCalMenu, setShowOtherCalMenu] = useState(false);
  const [importTargetCalId, setImportTargetCalId] = useState('');
  const [importFileText, setImportFileText] = useState('');
  const [importing, setImporting] = useState(false);

  // DB State
  const [calendars, setCalendars] = useState<CalendarItem[]>([]);
  const [events, setEvents] = useState<CalendarEventItem[]>([]);
  const [myCalendars, setMyCalendars] = useState<Record<string, boolean>>({});
  const [loadingData, setLoadingData] = useState(false);

  // Admin select options
  const [userList, setUserList] = useState<{ id: string; email: string; first_name: string; last_name: string }[]>([]);
  const [deptList, setDeptList] = useState<{ id: string; name: string }[]>([]);

  // New Event Form State
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDate, setNewEventDate] = useState(() => format(new Date(), 'yyyy-MM-dd'));
  const [newEventTime, setNewEventTime] = useState('10:00 - 11:00');
  const [newEventHour, setNewEventHour] = useState(10);
  const [newEventCategory, setNewEventCategory] = useState('Schedule');
  const [newEventCalendarId, setNewEventCalendarId] = useState('');
  const [newEventAddVideo, setNewEventAddVideo] = useState(false);
  const [newEventAttendees, setNewEventAttendees] = useState<string[]>([]);
  const [submittingEvent, setSubmittingEvent] = useState(false);
  const [selectedDetailEvent, setSelectedDetailEvent] = useState<CalendarEventItem | null>(null);

  const { setActiveCall } = useVideoStore();

  const handleJoinVideoCall = async (roomId: string, title: string) => {
    try {
      const { data } = await api.post('/video/token', {
        roomName: roomId,
        participantName: user ? `${user.first_name} ${user.last_name}` : 'User'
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

  const handleDeleteEvent = async (eventId: string) => {
    try {
      await api.delete(`/calendar/${eventId}`);
      setEvents((prev) => prev.filter((e) => e.id !== eventId));
      toast.success('Event deleted', 'The schedule event was removed.');
    } catch (err) {
      console.error('Failed to delete event:', err);
      toast.error('Error', 'Failed to delete event.');
    }
  };

  // New Calendar Form State (Admin)
  const [newCalName, setNewCalName] = useState('');
  const [newCalDesc, setNewCalDesc] = useState('');
  const [newCalColor, setNewCalColor] = useState('olive');
  const [assignScope, setAssignScope] = useState<'all_staff' | 'department' | 'user'>('all_staff');
  const [assignValue, setAssignValue] = useState('*');
  const [submittingCal, setSubmittingCal] = useState(false);

  const dayScrollRef = useRef<HTMLDivElement>(null);
  const weekScrollRef = useRef<HTMLDivElement>(null);

  const isAdminUser = requiredRole === 'admin' || (Array.isArray(user?.roles) && user.roles.includes('admin'));

  // Fetch DB Data
  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      try {
        setLoadingData(true);
        const [calsRes, evsRes] = await Promise.all([
          api.get('/calendar/calendars'),
          api.get('/calendar'),
        ]);

        const calsData: CalendarItem[] = calsRes.data?.data || [];
        setCalendars(calsData);
        if (calsData.length > 0 && !newEventCalendarId) {
          setNewEventCalendarId(calsData[0].id);
        }

        const initialChecks: Record<string, boolean> = {};
        calsData.forEach((cal) => {
          initialChecks[cal.id] = true;
        });
        setMyCalendars(initialChecks);

        const calMap = new Map<string, CalendarItem>();
        calsData.forEach((cal) => calMap.set(cal.id, cal));

        const evsData = (evsRes.data?.data || []).map((ev: any) => {
          const parentCal = calMap.get(ev.calendar_id);
          const styles = getStyleByColor(parentCal?.color || 'olive');
          const startH = typeof ev.hour === 'number' ? ev.hour : parseInt(String(ev.start_time || '10:00').split(':')[0], 10) || 10;
          return {
            id: String(ev.id),
            title: ev.title,
            dateStr: ev.date_str,
            timeStr: `${ev.start_time || '10:00'} - ${ev.end_time || '11:00'}`,
            hour: startH,
            category: ev.category || parentCal?.name || 'Schedule',
            calendarId: ev.calendar_id,
            colorBadge: styles.colorBadge,
            borderStyle: styles.borderStyle,
            description: ev.description,
          };
        });
        setEvents(evsData);

        if (isAdminUser) {
          try {
            const promises = [];
            if (user?.permissions?.includes('view_users')) {
              promises.push(api.get('/users').then(r => setUserList(r.data?.data || [])));
            }
            if (user?.permissions?.includes('view_departments')) {
              promises.push(api.get('/departments').then(r => setDeptList(r.data?.data || [])));
            }
            await Promise.all(promises);
          } catch (e) {
            console.error('Failed loading selector lists:', e);
          }
        }
      } catch (error) {
        console.error('Failed to fetch calendar data from database:', error);
      } finally {
        setLoadingData(false);
      }
    };

    fetchData();
  }, [user, requiredRole]);

  // Auto scroll timeline to morning business hours (8 AM)
  useEffect(() => {
    if (viewMode === 'DAY' && dayScrollRef.current) {
      const row8 = dayScrollRef.current.querySelector('[data-hour="8"]');
      if (row8) row8.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    } else if (viewMode === 'WEEK' && weekScrollRef.current) {
      const row8 = weekScrollRef.current.querySelector('[data-hour="8"]');
      if (row8) row8.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    }
  }, [viewMode, currentDate]);

  if (!user) return <LoadingScreen />;

  // Date Math using date-fns
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const miniStartDate = startOfWeek(monthStart);
  const miniEndDate = endOfWeek(monthEnd);
  const miniCalendarDays = eachDayOfInterval({ start: miniStartDate, end: miniEndDate });

  const weekStart = startOfWeek(currentDate);
  const weekEnd = endOfWeek(weekStart);
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

  const monthGridDays = miniCalendarDays;

  const handlePrev = () => {
    if (viewMode === 'MONTH') setCurrentDate((prev) => subMonths(prev, 1));
    else if (viewMode === 'WEEK') setCurrentDate((prev) => subWeeks(prev, 1));
    else setCurrentDate((prev) => subDays(prev, 1));
  };

  const handleNext = () => {
    if (viewMode === 'MONTH') setCurrentDate((prev) => addMonths(prev, 1));
    else if (viewMode === 'WEEK') setCurrentDate((prev) => addWeeks(prev, 1));
    else setCurrentDate((prev) => addDays(prev, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const handleAddEventSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle || !newEventCalendarId) return;

    try {
      setSubmittingEvent(true);
      const startH = parseInt(newEventTime.split(':')[0], 10) || 10;
      const parentCal = calendars.find((c) => c.id === newEventCalendarId);
      const startTimeStr = newEventTime.split('-')[0]?.trim() || '10:00';
      const endTimeStr = newEventTime.split('-')[1]?.trim() || '11:00';

      const payload = {
        title: newEventTitle,
        description: newEventAddVideo ? `[Video Room: room_${Date.now()}]\nAttendees: ${newEventAttendees.join(', ')}` : '',
        date_str: newEventDate,
        start_time: startTimeStr,
        end_time: endTimeStr,
        hour: startH,
        category: newEventCategory || parentCal?.name || 'Schedule',
        calendar_id: newEventCalendarId,
        target_audience: 'ALL_STAFF',
      };

      const res = await api.post('/calendar', payload);
      const createdEv = res.data?.data;
      const styles = getStyleByColor(parentCal?.color || 'olive');

      const newEvItem: CalendarEventItem = {
        id: String(createdEv.id || Date.now()),
        title: createdEv.title || newEventTitle,
        dateStr: createdEv.date_str || newEventDate,
        timeStr: `${createdEv.start_time || startTimeStr} - ${createdEv.end_time || endTimeStr}`,
        hour: typeof createdEv.hour === 'number' ? createdEv.hour : startH,
        category: createdEv.category || payload.category,
        calendarId: createdEv.calendar_id || newEventCalendarId,
        colorBadge: styles.colorBadge,
        borderStyle: styles.borderStyle,
        description: createdEv.description || payload.description,
      };

      setEvents((prev) => [...prev, newEvItem]);
      setShowAddModal(false);
      setNewEventTitle('');
      setNewEventAddVideo(false);
      setNewEventAttendees([]);
    } catch (err) {
      console.error('Error creating event:', err);
    } finally {
      setSubmittingEvent(false);
    }
  };

  const handleCreateCalendarSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCalName) return;

    try {
      setSubmittingCal(true);
      const val = assignScope === 'all_staff' ? '*' : assignValue;
      const res = await api.post('/calendar/calendars', {
        name: newCalName,
        description: newCalDesc,
        color: newCalColor,
        assignment_type: assignScope,
        assignment_value: val,
      });

      const created: CalendarItem = res.data?.data || {
        id: `cal-${Date.now()}`,
        name: newCalName,
        description: newCalDesc,
        color: newCalColor,
      };

      setCalendars((prev) => [...prev, created]);
      setMyCalendars((prev) => ({ ...prev, [created.id]: true }));
      if (!newEventCalendarId) setNewEventCalendarId(created.id);
      setShowCreateCalModal(false);
      setNewCalName('');
      setNewCalDesc('');
      setNewCalColor('olive');
      setAssignScope('all_staff');
      setAssignValue('*');
    } catch (err) {
      console.error('Error creating calendar:', err);
    } finally {
      setSubmittingCal(false);
    }
  };

  const handleImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importFileText || !importTargetCalId) return;
    try {
      setImporting(true);
      let parsedEvents: any[] = [];
      if (importFileText.trim().startsWith('[') || importFileText.trim().startsWith('{')) {
        const data = JSON.parse(importFileText);
        parsedEvents = Array.isArray(data) ? data : (data.events || [data]);
      } else {
        const lines = importFileText.split(/\r?\n/);
        let cur: any = null;
        for (const line of lines) {
          if (line.startsWith('BEGIN:VEVENT')) cur = {};
          if (line.startsWith('SUMMARY:') && cur) cur.title = line.substring(8);
          if (line.startsWith('DTSTART:') && cur) {
            const dt = line.substring(8);
            cur.date_str = `${dt.slice(0,4)}-${dt.slice(4,6)}-${dt.slice(6,8)}`;
            cur.hour = parseInt(dt.slice(9,11) || '10', 10);
            cur.start_time = `${dt.slice(9,11) || '10'}:00`;
            cur.end_time = `${parseInt(dt.slice(9,11) || '10', 10) + 1}:00`;
          }
          if (line.startsWith('END:VEVENT') && cur) {
            if (cur.title && cur.date_str) parsedEvents.push({ ...cur, calendar_id: importTargetCalId, category: 'Imported Schedule' });
            cur = null;
          }
        }
      }
      parsedEvents = parsedEvents.map(p => ({ ...p, calendar_id: importTargetCalId }));
      const res = await api.post('/calendar/import', { events: parsedEvents });
      if (res.data?.success && Array.isArray(res.data.data)) {
        setEvents(prev => [...prev, ...res.data.data]);
      }
      setShowImportModal(false);
      setImportFileText('');
    } catch (err) {
      console.error('Import failed', err);
    } finally {
      setImporting(false);
    }
  };

  const filteredEvents = events.filter((ev) => myCalendars[ev.calendarId] ?? true);

  const content = (
    <>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Main Grid: Left Sidebar vs Right Calendar View */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT SIDEBAR (lg:col-span-4) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Mini Calendar Picker Card */}
            <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-5 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-sm font-semibold tracking-wider text-ink dark:text-off-white uppercase">
                  {format(currentDate, 'MMMM yyyy')}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setCurrentDate((prev) => subMonths(prev, 1))}
                    className="w-7 h-7 rounded-md border border-stone/60 dark:border-stone/30 flex items-center justify-center text-ink-4 hover:text-ink dark:hover:text-off-white transition-colors"
                    title="Previous month"
                  >
                    <ArrowDown01Icon className="w-3.5 h-3.5 rotate-90" />
                  </button>
                  <button
                    onClick={() => setCurrentDate((prev) => addMonths(prev, 1))}
                    className="w-7 h-7 rounded-md border border-stone/60 dark:border-stone/30 flex items-center justify-center text-ink-4 hover:text-ink dark:hover:text-off-white transition-colors"
                    title="Next month"
                  >
                    <ArrowDown01Icon className="w-3.5 h-3.5 -rotate-90" />
                  </button>
                </div>
              </div>

              {/* Days Header */}
              <div className="grid grid-cols-7 text-center font-mono text-xs text-ink-4 mb-2">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                  <div key={d} className="py-1">{d}</div>
                ))}
              </div>

              {/* Date Grid */}
              <div className="grid grid-cols-7 gap-1 text-center font-mono text-xs">
                {miniCalendarDays.map((day) => {
                  const isSelected = isSameDay(day, currentDate);
                  const isCurrentMonth = isSameMonth(day, currentDate);

                  return (
                    <button
                      key={day.toISOString()}
                      onClick={() => setCurrentDate(day)}
                      className={`h-8 flex items-center justify-center rounded-lg transition-all ${
                        !isCurrentMonth
                          ? 'text-ink-4/30 dark:text-ink-4/40'
                          : isSelected
                          ? 'bg-olive text-white font-bold shadow-xs'
                          : 'text-ink dark:text-off-white hover:bg-fog dark:hover:bg-slate-dark/50'
                      }`}
                    >
                      {format(day, 'd')}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* UPCOMING Card */}
            <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-5 shadow-xs space-y-4">
              <h2 className="font-mono text-[11px] uppercase tracking-widest text-ink-4 font-semibold">
                UPCOMING
              </h2>
              
              <div className="space-y-3 font-body text-xs">
                {filteredEvents.length === 0 ? (
                  <div className="text-ink-4 font-mono italic">No upcoming schedules</div>
                ) : (
                  filteredEvents.slice(0, 4).map((event) => (
                    <div key={event.id} className="flex items-start gap-3 pb-2.5 border-b border-stone/20 dark:border-stone/20 last:border-0">
                      <span className={`w-2 h-2 rounded-full ${event.colorBadge.split(' ')[0]} mt-1 shrink-0`} />
                      <div>
                        <div className="font-semibold text-ink dark:text-off-white text-sm">{event.title}</div>
                        <div className="font-mono text-[10px] text-ink-4 mt-0.5">{event.dateStr} · {event.timeStr}</div>
                        {extractVideoRoom(event.description) && (
                          <button
                            onClick={(e) => { e.stopPropagation(); handleJoinVideoCall(extractVideoRoom(event.description)!, event.title); }}
                            className="mt-1.5 flex items-center gap-1.5 text-[10px] bg-olive/10 text-olive hover:bg-olive hover:text-white px-2 py-1 rounded-md transition-colors w-fit"
                          >
                            <Video size={12} />
                            Join Video
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {user?.permissions.includes('create_event') && (
                <button
                  onClick={() => {
                    setNewEventDate(format(currentDate, 'yyyy-MM-dd'));
                    setShowAddModal(true);
                  }}
                  className="w-full bg-olive hover:bg-olive-dark text-white font-mono text-xs uppercase tracking-wider py-2.5 rounded-lg font-medium transition-colors shadow-xs mt-2"
                >
                  NEW EVENT
                </button>
              )}
            </div>

            {/* MY CALENDARS Card */}
            <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-mono text-[11px] uppercase tracking-widest text-ink-4 font-semibold">
                  MY CALENDARS
                </h2>
                {user?.permissions.includes('create_calendar') && (
                  <button
                    onClick={() => setShowCreateCalModal(true)}
                    title="Create & Assign Calendar"
                    className="text-ink-4 hover:text-ink dark:hover:text-off-white p-1 rounded-md transition-colors"
                  >
                    <Add01Icon className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="space-y-2.5 font-body text-sm text-ink dark:text-off-white">
                {loadingData && calendars.length === 0 ? (
                  <div className="text-xs text-ink-4 font-mono animate-pulse">Loading calendars...</div>
                ) : calendars.filter(c => c.id === 'personal' || c.name.toLowerCase().includes('personal') || calendars.indexOf(c) === 0).length === 0 ? (
                  <div className="text-xs text-ink-4 font-mono italic">No personal calendars</div>
                ) : (
                  calendars.filter(c => c.id === 'personal' || c.name.toLowerCase().includes('personal') || calendars.indexOf(c) === 0).map((cal) => {
                    const styles = getStyleByColor(cal.color);
                    return (
                      <label key={cal.id} className="flex items-center justify-between cursor-pointer select-none">
                        <div className="flex items-center gap-2.5 truncate pr-2">
                          <input
                            type="checkbox"
                            checked={myCalendars[cal.id] ?? true}
                            onChange={(e) => setMyCalendars({ ...myCalendars, [cal.id]: e.target.checked })}
                            className="w-4 h-4 rounded border-stone text-olive focus:ring-olive accent-olive shrink-0"
                          />
                          <span className="truncate">{cal.name}</span>
                        </div>
                        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${styles.dot}`} title={`Theme: ${cal.color}`} />
                      </label>
                    );
                  })
                )}
              </div>
            </div>

            {/* OTHER CALENDARS Card */}
            <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between relative">
                <h2 className="font-mono text-[11px] uppercase tracking-widest text-ink-4 font-semibold">
                  OTHER CALENDARS
                </h2>
                <div className="relative">
                  <button
                    onClick={() => setShowOtherCalMenu(!showOtherCalMenu)}
                    className="text-ink-4 hover:text-ink dark:hover:text-off-white p-1 rounded-md transition-colors focus:outline-none"
                    title="Calendar Options"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>

                  {showOtherCalMenu && (
                    <>
                      <div 
                        className="fixed inset-0 z-40" 
                        onClick={() => setShowOtherCalMenu(false)} 
                      />
                      <div className="absolute right-0 mt-1 w-52 bg-white dark:bg-[#232A2E] rounded-lg shadow-lg border border-stone/60 dark:border-stone/20 py-1.5 z-50">
                        <button
                          onClick={() => {
                            setShowOtherCalMenu(false);
                            if (calendars.length > 0) setImportTargetCalId(calendars[0].id);
                            setShowImportModal(true);
                          }}
                          className="w-full text-left px-3 py-2 text-xs font-mono text-ink dark:text-off-white hover:bg-stone/20 dark:hover:bg-stone/10 transition-colors"
                        >
                          IMPORT CALENDAR (.ICS/JSON)
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="space-y-2.5 font-body text-sm text-ink dark:text-off-white">
                {calendars.filter(c => !(c.id === 'personal' || c.name.toLowerCase().includes('personal') || calendars.indexOf(c) === 0)).length === 0 ? (
                  <div className="text-xs text-ink-4 font-mono italic">No team calendars assigned</div>
                ) : (
                  calendars.filter(c => !(c.id === 'personal' || c.name.toLowerCase().includes('personal') || calendars.indexOf(c) === 0)).map((cal) => {
                    const styles = getStyleByColor(cal.color);
                    return (
                      <label key={cal.id} className="flex items-center justify-between cursor-pointer select-none">
                        <div className="flex items-center gap-2.5 truncate pr-2">
                          <input
                            type="checkbox"
                            checked={myCalendars[cal.id] ?? true}
                            onChange={(e) => setMyCalendars({ ...myCalendars, [cal.id]: e.target.checked })}
                            className="w-4 h-4 rounded border-stone text-olive focus:ring-olive accent-olive shrink-0"
                          />
                          <span className="truncate">{cal.name}</span>
                        </div>
                        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${styles.dot}`} title={`Theme: ${cal.color}`} />
                      </label>
                    );
                  })
                )}
              </div>
            </div>

            {/* CATEGORIES Card */}
            <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-5 shadow-xs space-y-3">
              <h2 className="font-mono text-[11px] uppercase tracking-widest text-ink-4 font-semibold">
                THEMES & CATEGORIES
              </h2>

              <div className="space-y-2.5 font-body text-sm text-ink dark:text-off-white">
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate" />
                  <span>Delivery &amp; Work</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-olive" />
                  <span>Onboarding &amp; Meetings</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-600" />
                  <span>Training &amp; Bootcamp</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                  <span>Reminders &amp; Personal</span>
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT MAIN CALENDAR AREA (lg:col-span-8) */}
          <div className="lg:col-span-8 space-y-4">
            
            {/* Top Toolbar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              {/* Day / Week / Month Switcher */}
              <div className="bg-stone/30 dark:bg-stone/20 p-1 rounded-xl flex items-center gap-1 self-start">
                {(['DAY', 'WEEK', 'MONTH'] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setViewMode(mode)}
                    className={`font-mono text-xs uppercase tracking-wider px-4 py-1.5 rounded-lg transition-all ${
                      viewMode === mode
                        ? 'bg-white dark:bg-slate-dark text-ink dark:text-white font-semibold shadow-2xs'
                        : 'text-ink-4 hover:text-ink dark:hover:text-white'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              {/* Action Buttons & Navigation */}
              <div className="flex items-center gap-2 self-end sm:self-center">
                <div className="flex items-center gap-1 mr-2">
                  <button
                    onClick={handlePrev}
                    className="w-7 h-7 rounded-md border border-stone/60 dark:border-stone/30 flex items-center justify-center text-ink-4 hover:text-ink dark:hover:text-off-white transition-colors"
                    title="Previous"
                  >
                    <ArrowDown01Icon className="w-3.5 h-3.5 rotate-90" />
                  </button>
                  <button
                    onClick={handleNext}
                    className="w-7 h-7 rounded-md border border-stone/60 dark:border-stone/30 flex items-center justify-center text-ink-4 hover:text-ink dark:hover:text-off-white transition-colors"
                    title="Next"
                  >
                    <ArrowDown01Icon className="w-3.5 h-3.5 -rotate-90" />
                  </button>
                </div>

                <button
                  onClick={handleToday}
                  className="bg-white dark:bg-[#1A1F22] border border-stone/60 dark:border-stone/20 text-ink-2 dark:text-off-white hover:text-ink font-mono text-xs uppercase tracking-wider px-3.5 py-1.5 rounded-lg transition-colors font-medium shadow-2xs"
                >
                  TODAY
                </button>
                {user?.permissions.includes('create_event') && (
                  <button
                    onClick={() => {
                      setNewEventDate(format(currentDate, 'yyyy-MM-dd'));
                      setShowAddModal(true);
                    }}
                    className="bg-olive hover:bg-olive-dark text-white font-mono text-xs uppercase tracking-wider px-4 py-1.5 rounded-lg font-medium transition-colors shadow-xs"
                  >
                    ADD SCHEDULE
                  </button>
                )}
              </div>
            </div>

            {/* DYNAMIC VIEW CONTAINER */}
            <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 shadow-xs p-6">
              
              {/* 1. 24-HOUR SCROLLABLE DAY VIEW */}
              {viewMode === 'DAY' && (
                <div className="space-y-4">
                  {/* Date Title Header */}
                  <div className="pb-4 border-b border-stone/30 dark:border-stone/20 flex items-center justify-between">
                    <div>
                      <h2 className="font-serif text-xl font-normal text-ink dark:text-off-white">
                        {format(currentDate, 'EEEE, MMMM d')}
                      </h2>
                      <p className="font-mono text-xs text-ink-4 mt-0.5">
                        {filteredEvents.filter((e) => e.dateStr === format(currentDate, 'yyyy-MM-dd')).length} scheduled items
                      </p>
                    </div>
                  </div>

                  {/* 24-Hour Scrollable Timeline */}
                  <div ref={dayScrollRef} className="max-h-[620px] overflow-y-auto pr-2 space-y-4 font-mono text-xs border border-stone/30 dark:border-stone/20 rounded-xl p-4 bg-fog/20 dark:bg-ink/30">
                    {ALL_HOURS.map((hour) => {
                      const hourStr = hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`;
                      const dateFormatted = format(currentDate, 'yyyy-MM-dd');
                      const hourEvents = filteredEvents.filter(
                        (ev) => ev.dateStr === dateFormatted && ev.hour === hour
                      );

                      return (
                        <div key={hour} data-hour={hour} className="flex items-start gap-4 pb-3 border-b border-stone/20 dark:border-stone/20 last:border-0 last:pb-0">
                          <span className="w-14 text-ink-4 text-right shrink-0 pt-1 font-semibold text-[11px]">{hourStr}</span>
                          <div className="flex-1 min-h-[44px] flex flex-col sm:flex-row gap-3 items-stretch">
                            {hourEvents.length === 0 ? (
                              user?.permissions.includes('create_event') ? (
                                <div
                                  onClick={() => {
                                    setNewEventDate(dateFormatted);
                                    setNewEventTime(`${hour < 10 ? '0' + hour : hour}:00 - ${hour + 1 < 10 ? '0' + (hour + 1) : hour + 1}:00`);
                                    setNewEventHour(hour);
                                    setShowAddModal(true);
                                  }}
                                  className="flex-1 rounded-lg border border-dashed border-stone/30 dark:border-stone/20 hover:border-olive/60 hover:bg-olive/5 dark:hover:bg-olive/10 transition-colors cursor-pointer flex items-center justify-center opacity-0 hover:opacity-100 py-2"
                                >
                                  <span className="text-[10px] text-olive font-mono">+ Click to add schedule at {hourStr}</span>
                                </div>
                              ) : (
                                <div className="flex-1" />
                              )
                            ) : (
                              hourEvents.map((ev) => (
                                <div
                                  key={ev.id}
                                  onClick={() => setSelectedDetailEvent(ev)}
                                  className={`bg-white dark:bg-ink-2 rounded-lg border ${ev.borderStyle || 'border-l-4 border-l-olive border-stone/40 dark:border-stone/30'} p-3 flex-1 shadow-2xs hover:shadow-xs transition-all cursor-pointer hover:border-olive/60`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-mono font-semibold text-ink dark:text-off-white text-xs">{ev.title}</span>
                                    <span className="font-mono text-[10px] bg-fog dark:bg-slate-dark text-ink-4 dark:text-off-white px-1.5 py-0.5 rounded">{ev.timeStr}</span>
                                  </div>
                                  <div className="font-body text-xs text-ink-4 mt-1">{ev.category}</div>
                                  {extractVideoRoom(ev.description) && (
                                    <button
                                      onClick={(e) => { e.stopPropagation(); handleJoinVideoCall(extractVideoRoom(ev.description)!, ev.title); }}
                                      className="mt-2 flex items-center gap-1.5 text-[10px] bg-olive hover:bg-olive-dark text-white px-2.5 py-1.5 rounded-md transition-colors w-fit shadow-2xs"
                                    >
                                      <Video size={12} />
                                      Join Video Meeting
                                    </button>
                                  )}
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 2. 24-HOUR SCROLLABLE WEEK VIEW */}
              {viewMode === 'WEEK' && (
                <div ref={weekScrollRef} className="max-h-[680px] overflow-y-auto pr-2 font-mono text-xs border border-stone/30 dark:border-stone/20 rounded-xl bg-fog/10 dark:bg-ink/30">
                  {/* Sticky Days Header Row */}
                  <div className="sticky top-0 bg-white dark:bg-[#1A1F22] z-10 grid grid-cols-8 border-b border-stone/30 dark:border-stone/20 py-3 px-2 text-center font-mono text-xs shadow-2xs">
                    <div className="text-ink-4 text-[11px] flex items-center justify-center">Time</div>
                    {weekDays.map((day) => (
                      <div key={day.toISOString()} className="space-y-0.5">
                        <div className="text-ink-4 text-[10px] uppercase">{format(day, 'EEE')}</div>
                        <div className={`font-semibold text-sm ${isSameDay(day, currentDate) ? 'text-olive font-bold' : 'text-ink dark:text-off-white'}`}>
                          {format(day, 'd')}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Hourly Grid Rows (00:00 - 23:00) */}
                  <div className="p-2 space-y-3">
                    {ALL_HOURS.map((hour) => {
                      const hourLabel = hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`;
                      return (
                        <div key={hour} data-hour={hour} className="grid grid-cols-8 gap-2 items-center min-h-[50px] border-b border-stone/20 dark:border-stone/20 pb-2 last:border-0">
                          <div className="text-ink-4 font-semibold text-[11px] pr-2 text-right">{hourLabel}</div>
                          {weekDays.map((day) => {
                            const dateFormatted = format(day, 'yyyy-MM-dd');
                            const dayHourEvents = filteredEvents.filter(
                              (ev) => ev.dateStr === dateFormatted && ev.hour === hour
                            );

                            return (
                              <div
                                key={day.toISOString()}
                                onClick={() => {
                                  if (dayHourEvents.length === 0 && user?.permissions.includes('create_event')) {
                                    setNewEventDate(dateFormatted);
                                    setNewEventTime(`${hour < 10 ? '0' + hour : hour}:00 - ${hour + 1 < 10 ? '0' + (hour + 1) : hour + 1}:00`);
                                    setNewEventHour(hour);
                                    setShowAddModal(true);
                                  }
                                }}
                                className={`h-full min-h-[46px] flex flex-col justify-center rounded-md transition-colors p-0.5 ${(dayHourEvents.length === 0 && user?.permissions.includes('create_event')) ? 'hover:bg-fog/40 dark:hover:bg-slate-dark/30 cursor-pointer' : ''}`}
                              >
                                {dayHourEvents.map((ev) => (
                                  <div 
                                    key={ev.id} 
                                    onClick={(e) => { e.stopPropagation(); setSelectedDetailEvent(ev); }}
                                    className={`bg-white dark:bg-ink-2 ${ev.borderStyle || 'border-l-4 border-l-olive'} border border-stone/40 dark:border-stone/30 p-1.5 rounded-md shadow-2xs mb-1 last:mb-0 cursor-pointer hover:border-olive transition-all`}
                                  >
                                    <div className="font-semibold text-ink dark:text-off-white text-[10px] truncate">{ev.title}</div>
                                    <div className="text-[9px] text-ink-4 truncate">{ev.timeStr}</div>
                                    {extractVideoRoom(ev.description) && (
                                      <button
                                        onClick={(e) => { e.stopPropagation(); handleJoinVideoCall(extractVideoRoom(ev.description)!, ev.title); }}
                                        className="mt-1 flex items-center justify-center gap-1 text-[9px] bg-olive text-white w-full py-0.5 rounded transition-colors"
                                      >
                                        <Video size={10} />
                                        <span>Join</span>
                                      </button>
                                    )}
                                  </div>
                                ))}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 3. MONTH VIEW */}
              {viewMode === 'MONTH' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-stone/30 dark:border-stone/20 font-mono">
                    <span className="font-semibold text-ink dark:text-off-white text-base tracking-wider uppercase">
                      {format(currentDate, 'MMMM yyyy')}
                    </span>
                  </div>

                  {/* 7 Column Days Header */}
                  <div className="grid grid-cols-7 font-mono text-center text-xs text-ink-4 pb-2 border-b border-stone/20 dark:border-stone/20">
                    {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((d) => (
                      <div key={d} className="font-semibold">{d}</div>
                    ))}
                  </div>

                  {/* Month Grid */}
                  <div className="grid grid-cols-7 border-l border-t border-stone/20 dark:border-stone/20">
                    {monthGridDays.map((day) => {
                      const dateFormatted = format(day, 'yyyy-MM-dd');
                      const dayEvents = filteredEvents.filter((ev) => ev.dateStr === dateFormatted);
                      const isCurrentMonth = isSameMonth(day, currentDate);

                      return (
                        <div
                          key={day.toISOString()}
                          onClick={() => {
                            setCurrentDate(day);
                            setViewMode('DAY');
                          }}
                          className={`min-h-[90px] p-2 border-r border-b border-stone/20 dark:border-stone/20 font-mono text-xs flex flex-col justify-between transition-colors cursor-pointer ${
                            !isCurrentMonth ? 'bg-fog/30 dark:bg-slate-dark/30 text-ink-4/30 dark:text-ink-4/40' : 'bg-white dark:bg-[#1A1F22] text-ink dark:text-off-white hover:bg-fog/20 dark:hover:bg-slate-dark/50'
                          }`}
                        >
                          <div className="flex justify-between items-center mb-1">
                            <span className={`font-semibold text-[11px] px-1.5 py-0.5 rounded-full ${isSameDay(day, currentDate) ? 'bg-olive text-white font-bold' : ''}`}>
                              {format(day, 'd')}
                            </span>
                            {dayEvents.length > 0 && (
                              <span className="text-[9px] text-ink-4 font-mono">{dayEvents.length}</span>
                            )}
                          </div>
                          
                          <div className="space-y-1 overflow-hidden max-h-[60px]">
                            {dayEvents.slice(0, 3).map((ev) => (
                              <div 
                                key={ev.id} 
                                onClick={(e) => { e.stopPropagation(); setSelectedDetailEvent(ev); }}
                                className={`text-[9px] px-1.5 py-0.5 rounded truncate font-mono font-medium shadow-2xs ${ev.colorBadge} flex items-center justify-between cursor-pointer hover:opacity-90 transition-opacity`}
                              >
                                <span>{ev.timeStr.split('-')[0].trim()} · {ev.title}</span>
                                {extractVideoRoom(ev.description) && <Video size={8} className="shrink-0 ml-1" />}
                              </div>
                            ))}
                            {dayEvents.length > 3 && (
                              <div className="text-[9px] text-ink-4 pl-1 font-mono">+ {dayEvents.length - 3} more</div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

            </div>

          </div>
        </div>
      </div>

      {/* Add Schedule Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-dark/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white dark:bg-[#1A1F22] rounded-2xl border border-stone/60 dark:border-stone/20 p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-stone/30 dark:border-stone/20 pb-3">
              <h3 className="font-serif text-lg font-normal text-ink dark:text-off-white">Create Schedule / Event</h3>
              <button onClick={() => setShowAddModal(false)} className="text-ink-4 hover:text-ink dark:hover:text-off-white font-mono text-sm">✕</button>
            </div>
            
            <form onSubmit={handleAddEventSubmit} className="space-y-3.5 font-mono text-xs">
              <div>
                <label className="block text-ink-4 uppercase tracking-wider mb-1 text-[10px] font-semibold">Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Design Critique / 1:1 Review"
                  value={newEventTitle}
                  onChange={(e) => setNewEventTitle(e.target.value)}
                  className="w-full bg-fog/40 dark:bg-[#22282C] border border-stone/60 dark:border-stone/20 rounded-lg p-2.5 text-ink dark:text-off-white outline-none focus:border-olive transition-colors"
                />
              </div>

              <div>
                <label className="block text-ink-4 uppercase tracking-wider mb-1 text-[10px] font-semibold">Select Calendar</label>
                <select
                  required
                  value={newEventCalendarId}
                  onChange={(e) => {
                    setNewEventCalendarId(e.target.value);
                    const cal = calendars.find(c => c.id === e.target.value);
                    if (cal) setNewEventCategory(cal.name);
                  }}
                  className="w-full bg-fog/40 dark:bg-[#22282C] border border-stone/60 dark:border-stone/20 rounded-lg p-2.5 text-ink dark:text-off-white outline-none focus:border-olive transition-colors"
                >
                  {calendars.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-ink-4 uppercase tracking-wider mb-1 text-[10px] font-semibold">Date</label>
                  <input
                    type="date"
                    required
                    value={newEventDate}
                    onChange={(e) => setNewEventDate(e.target.value)}
                    className="w-full bg-fog/40 dark:bg-[#22282C] border border-stone/60 dark:border-stone/20 rounded-lg p-2.5 text-ink dark:text-off-white outline-none focus:border-olive transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-ink-4 uppercase tracking-wider mb-1 text-[10px] font-semibold">Time Interval</label>
                  <input
                    type="text"
                    required
                    placeholder="10:00 - 11:00"
                    value={newEventTime}
                    onChange={(e) => {
                      setNewEventTime(e.target.value);
                      const parsedH = parseInt(e.target.value.split(':')[0], 10);
                      if (!isNaN(parsedH)) setNewEventHour(parsedH);
                    }}
                    className="w-full bg-fog/40 dark:bg-[#22282C] border border-stone/60 dark:border-stone/20 rounded-lg p-2.5 text-ink dark:text-off-white outline-none focus:border-olive transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-ink-4 uppercase tracking-wider mb-1 text-[10px] font-semibold">Category / Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Delivery team sync / Roadmap planning"
                  value={newEventCategory}
                  onChange={(e) => setNewEventCategory(e.target.value)}
                  className="w-full bg-fog/40 dark:bg-[#22282C] border border-stone/60 dark:border-stone/20 rounded-lg p-2.5 text-ink dark:text-off-white outline-none focus:border-olive transition-colors"
                />
              </div>

              <div className="flex items-center gap-2 pt-1 pb-1">
                <input 
                  type="checkbox"
                  id="addVideo"
                  checked={newEventAddVideo}
                  onChange={(e) => setNewEventAddVideo(e.target.checked)}
                  className="rounded border-stone/60 dark:border-stone/20 text-olive focus:ring-olive/50 bg-fog/40 dark:bg-[#22282C]"
                />
                <label htmlFor="addVideo" className="text-ink dark:text-off-white text-xs cursor-pointer select-none">
                  Generate Video Meeting Link
                </label>
              </div>

              {newEventAddVideo && (
                <div className="animate-fadeIn">
                  <label className="block text-ink-4 uppercase tracking-wider mb-1 text-[10px] font-semibold">Attendees</label>
                  <select
                    multiple
                    value={newEventAttendees}
                    onChange={(e) => {
                      const options = Array.from(e.target.selectedOptions);
                      setNewEventAttendees(options.map(o => o.value));
                    }}
                    className="w-full bg-fog/40 dark:bg-[#22282C] border border-stone/60 dark:border-stone/20 rounded-lg p-2 text-ink dark:text-off-white outline-none focus:border-olive transition-colors min-h-[80px]"
                  >
                    {userList.map(u => (
                      <option key={u.id} value={`${u.first_name} ${u.last_name}`}>
                        {u.first_name} {u.last_name}
                      </option>
                    ))}
                  </select>
                  <p className="text-[9px] text-ink-4 mt-1">Hold Cmd/Ctrl to select multiple</p>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-stone/80 dark:border-stone/30 text-ink-4 hover:text-ink dark:hover:text-off-white rounded-lg uppercase tracking-wider transition-colors"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={submittingEvent}
                  className="px-5 py-2 bg-olive hover:bg-olive-dark text-white rounded-lg uppercase tracking-wider font-semibold transition-colors shadow-sm disabled:opacity-50"
                >
                  {submittingEvent ? 'SAVING...' : 'SAVE SCHEDULE'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin Create & Assign Calendar Modal */}
      {showCreateCalModal && (
        <div className="fixed inset-0 bg-slate-dark/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white dark:bg-[#1A1F22] rounded-2xl border border-stone/60 dark:border-stone/20 p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-stone/30 dark:border-stone/20 pb-3">
              <div>
                <h3 className="font-serif text-lg font-normal text-ink dark:text-off-white">Create Assignable Calendar</h3>
                <p className="font-mono text-[10px] text-ink-4 mt-0.5">Define a schedule channel for teams or individuals</p>
              </div>
              <button onClick={() => setShowCreateCalModal(false)} className="text-ink-4 hover:text-ink dark:hover:text-off-white font-mono text-sm">✕</button>
            </div>

            <form onSubmit={handleCreateCalendarSubmit} className="space-y-3.5 font-mono text-xs">
              <div>
                <label className="block text-ink-4 uppercase tracking-wider mb-1 text-[10px] font-semibold">Calendar Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Engineering Roadmap / Executive Sync"
                  value={newCalName}
                  onChange={(e) => setNewCalName(e.target.value)}
                  className="w-full bg-fog/40 dark:bg-[#22282C] border border-stone/60 dark:border-stone/20 rounded-lg p-2.5 text-ink dark:text-off-white outline-none focus:border-olive transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-ink-4 uppercase tracking-wider mb-1 text-[10px] font-semibold">Theme Color</label>
                  <select
                    value={newCalColor}
                    onChange={(e) => setNewCalColor(e.target.value)}
                    className="w-full bg-fog/40 dark:bg-[#22282C] border border-stone/60 dark:border-stone/20 rounded-lg p-2.5 text-ink dark:text-off-white outline-none focus:border-olive transition-colors capitalize"
                  >
                    {['olive', 'slate', 'amber', 'blue', 'purple', 'emerald'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-ink-4 uppercase tracking-wider mb-1 text-[10px] font-semibold">Assign Scope</label>
                  <select
                    value={assignScope}
                    onChange={(e) => {
                      const val = e.target.value as any;
                      setAssignScope(val);
                      if (val === 'all_staff') setAssignValue('*');
                      else if (val === 'department') setAssignValue(deptList[0]?.name || '');
                      else if (val === 'user') setAssignValue(userList[0]?.id || '');
                    }}
                    className="w-full bg-fog/40 dark:bg-[#22282C] border border-stone/60 dark:border-stone/20 rounded-lg p-2.5 text-ink dark:text-off-white outline-none focus:border-olive transition-colors"
                  >
                    <option value="all_staff">All Staff</option>
                    <option value="department">Department</option>
                    <option value="user">Team Member</option>
                  </select>
                </div>
              </div>

              {assignScope === 'department' && (
                <div>
                  <label className="block text-ink-4 uppercase tracking-wider mb-1 text-[10px] font-semibold">Target Department</label>
                  {deptList.length === 0 ? (
                    <input
                      type="text"
                      placeholder="e.g. Engineering"
                      value={assignValue}
                      onChange={(e) => setAssignValue(e.target.value)}
                      className="w-full bg-fog/40 dark:bg-[#22282C] border border-stone/60 dark:border-stone/20 rounded-lg p-2.5 text-ink dark:text-off-white outline-none"
                    />
                  ) : (
                    <select
                      value={assignValue}
                      onChange={(e) => setAssignValue(e.target.value)}
                      className="w-full bg-fog/40 dark:bg-[#22282C] border border-stone/60 dark:border-stone/20 rounded-lg p-2.5 text-ink dark:text-off-white outline-none focus:border-olive"
                    >
                      <option value="">Select department...</option>
                      {deptList.map((d) => (
                        <option key={d.id} value={d.name}>{d.name}</option>
                      ))}
                    </select>
                  )}
                </div>
              )}

              {assignScope === 'user' && (
                <div>
                  <label className="block text-ink-4 uppercase tracking-wider mb-1 text-[10px] font-semibold">Target Team Member</label>
                  {userList.length === 0 ? (
                    <input
                      type="text"
                      placeholder="User ID or Email"
                      value={assignValue}
                      onChange={(e) => setAssignValue(e.target.value)}
                      className="w-full bg-fog/40 dark:bg-[#22282C] border border-stone/60 dark:border-stone/20 rounded-lg p-2.5 text-ink dark:text-off-white outline-none"
                    />
                  ) : (
                    <select
                      value={assignValue}
                      onChange={(e) => setAssignValue(e.target.value)}
                      className="w-full bg-fog/40 dark:bg-[#22282C] border border-stone/60 dark:border-stone/20 rounded-lg p-2.5 text-ink dark:text-off-white outline-none focus:border-olive"
                    >
                      <option value="">Select team member...</option>
                      {userList.map((u) => (
                        <option key={u.id} value={u.id}>{u.first_name} {u.last_name} ({u.email})</option>
                      ))}
                    </select>
                  )}
                </div>
              )}

              <div>
                <label className="block text-ink-4 uppercase tracking-wider mb-1 text-[10px] font-semibold">Description / Notes</label>
                <textarea
                  rows={2}
                  placeholder="Optional notes or instructions for this calendar..."
                  value={newCalDesc}
                  onChange={(e) => setNewCalDesc(e.target.value)}
                  className="w-full bg-fog/40 dark:bg-[#22282C] border border-stone/60 dark:border-stone/20 rounded-lg p-2.5 text-ink dark:text-off-white outline-none focus:border-olive transition-colors resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreateCalModal(false)}
                  className="px-4 py-2 border border-stone/80 dark:border-stone/30 text-ink-4 hover:text-ink dark:hover:text-off-white rounded-lg uppercase tracking-wider transition-colors"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={submittingCal}
                  className="px-5 py-2 bg-olive hover:bg-olive-dark text-white rounded-lg uppercase tracking-wider font-semibold transition-colors shadow-sm disabled:opacity-50"
                >
                  {submittingCal ? 'CREATING...' : 'CREATE CALENDAR'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showImportModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-stone/40 dark:border-stone/20 pb-3">
              <h3 className="font-mono text-xs uppercase tracking-wider font-bold text-ink dark:text-off-white">
                IMPORT CALENDAR SCHEDULES
              </h3>
              <button onClick={() => setShowImportModal(false)} className="text-ink-4 hover:text-ink dark:hover:text-off-white text-xs font-mono">✕</button>
            </div>
            <form onSubmit={handleImportSubmit} className="space-y-4 font-body text-xs text-ink dark:text-off-white">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-4 font-medium mb-1">Target Calendar</label>
                <select
                  value={importTargetCalId}
                  onChange={(e) => setImportTargetCalId(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-[#121619] border border-stone/80 dark:border-stone/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-olive text-xs"
                >
                  {calendars.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-4 font-medium mb-1">Paste iCal (.ics) or JSON content</label>
                <textarea
                  value={importFileText}
                  onChange={(e) => setImportFileText(e.target.value)}
                  placeholder="BEGIN:VCALENDAR&#10;BEGIN:VEVENT&#10;SUMMARY:Team Meeting&#10;DTSTART:20260810T100000Z&#10;END:VEVENT&#10;END:VCALENDAR"
                  rows={8}
                  className="w-full px-3 py-2 bg-white dark:bg-[#121619] border border-stone/80 dark:border-stone/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-olive font-mono text-[11px]"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowImportModal(false)} className="px-4 py-2 border border-stone/80 dark:border-stone/30 text-ink-4 rounded-lg uppercase text-[11px]">Cancel</button>
                <button type="submit" disabled={importing || !importFileText} className="px-5 py-2 bg-olive text-white rounded-lg uppercase font-semibold text-[11px] shadow-sm disabled:opacity-50">
                  {importing ? 'Importing...' : 'Import Schedules'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Event Detail & Video Link Modal */}
      <EventDetailModal
        event={selectedDetailEvent}
        isOpen={!!selectedDetailEvent}
        onClose={() => setSelectedDetailEvent(null)}
        onJoinVideo={handleJoinVideoCall}
        onDeleteEvent={handleDeleteEvent}
        isAdmin={isAdminUser}
      />
    </>
  );

  if (!useShell) return content;

  return (
    <DashboardShell user={user} accentColor="bg-olive/20 text-olive-dark" role="Staff" activeNav="calendar">
      {content}
    </DashboardShell>
  );
}
