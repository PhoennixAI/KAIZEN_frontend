'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { Layers, LayoutDashboard, FolderKanban, Users, Settings, Bell, LogOut, Activity, User as UserIcon, UserPlus, FileText, Calendar, Hash, Building2, Compass, Loader2, X, Contrast, Command, ChevronRight } from 'lucide-react';
import { Home01Icon, Task01Icon, LegalDocument01Icon, UserGroup02Icon, Message01Icon, Calendar01Icon, ArrowDown01Icon, HeadsetIcon, Search02Icon } from 'hugeicons-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { User } from './types';
import { useMessagesStore } from '@/store/messagesStore';
import api from '@/lib/api';
import { useSocket } from '@/hooks/useSocket';
import { toast } from '@/lib/toast';
import { SettingsModal } from './SettingsModal';
import { AppearanceModal } from './AppearanceModal';
import { ConfirmLogoutModal } from './ConfirmLogoutModal';
import { KeyboardShortcutsModal } from './KeyboardShortcutsModal';
import { KeyboardShortcutHUD, ShortcutHUDData } from './KeyboardShortcutHUD';
import { useAccessibility, useModifierKeyLabel } from '@/lib/useAccessibility';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { IncomingCallModal } from '../video/IncomingCallModal';
import { VideoRoomModal } from '../video/VideoRoomModal';
import { FloatingCallOverlay } from '../video/FloatingCallOverlay';
import { useVideoStore } from '@/store/videoStore';
import { PhoneCall } from 'lucide-react';
import { toAssetUrl } from '@/lib/assetUrl';
import { onProfileUpdated } from '@/lib/profileEvents';

export function LoadingScreen() {
  return (
    <div className="min-h-screen bg-off-white dark:bg-ink flex items-center justify-center">
      <div className="font-mono text-sm text-ink-4">LOADING_SYSTEM_DATA...</div>
    </div>
  );
}

export function DashboardShell({
  user,
  accentColor,
  role,
  activeNav,
  children,
}: {
  user: User;
  accentColor: string;
  role: string;
  activeNav?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const isDeliveryPage = pathname?.includes('/delivery') || activeNav === 'delivery';
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showAvatarDrawer, setShowAvatarDrawer] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const [showTeamDropdown, setShowTeamDropdown] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showAppearanceModal, setShowAppearanceModal] = useState(false);
  const [showLogoutConfirmModal, setShowLogoutConfirmModal] = useState(false);
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [shortcutHUD, setShortcutHUD] = useState<ShortcutHUDData | null>(null);
  // Settings > Accessibility > Keyboard Shortcuts Badges: the ⌘K hints and the shortcut overlay
  const { shortcut_badges: showShortcutBadges } = useAccessibility();
  const modKey = useModifierKeyLabel();
  // "⌘K" on a Mac, "Ctrl+K" elsewhere; empty when the badges are turned off
  const shortcutHint = (key: string) => (showShortcutBadges ? (modKey === '⌘' ? `⌘${key}` : `Ctrl+${key}`) : '');
  const withShortcut = (label: string, key: string) => (shortcutHint(key) ? `${label} (${shortcutHint(key)})` : label);
  const hudTimeoutRef = useRef<any>(null);
  const teamTimeout = useRef<any>(null);
  const notifTimeout = useRef<any>(null);
  const userTimeout = useRef<any>(null);

  const handleMouseEnter = (setter: (val: boolean) => void, timeoutRef: React.MutableRefObject<any>) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setter(true);
  };
  const handleMouseLeave = (setter: (val: boolean) => void, timeoutRef: React.MutableRefObject<any>) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      setter(false);
      timeoutRef.current = null;
    }, 350);
  };
  const [searchResults, setSearchResults] = useState<{
    users: any[];
    channels: any[];
    policies: any[];
    departments: any[];
    calendars: any[];
    onboarding: any[];
    documents?: any[];
  }>({ users: [], channels: [], policies: [], departments: [], calendars: [], onboarding: [], documents: [] });
  const [isSearching, setIsSearching] = useState(false);
  const { getTotalUnread, setChannels, setDmUsers, channels, incrementUnreadChannel, incrementUnreadDm } = useMessagesStore();
  const { activeCall, setIncomingCall, setMinimized, setActiveCall } = useVideoStore();
  const socket = useSocket(user?.id);

  // Global Keyboard Shortcuts
  useKeyboardShortcuts({
    onOpenShortcuts: () => setShowShortcutsModal(true),
    onOpenSearch: () => setShowSearchModal(prev => !prev),
    onToggleSidebar: () => setIsCollapsed(prev => !prev),
    onOpenSettings: () => router.push(role === 'Staff' ? '/dashboard/staff/settings' : '/dashboard/admin/settings'),
    onCloseModals: () => {
      setShowShortcutsModal(false);
      setShowSearchModal(false);
      setShowSettingsModal(false);
      setShowAppearanceModal(false);
      setShowLogoutConfirmModal(false);
      setShowUserDropdown(false);
      setShowNotifDropdown(false);
    },
    onTriggerHUD: (hudData) => {
      if (hudTimeoutRef.current) clearTimeout(hudTimeoutRef.current);
      setShortcutHUD(hudData);
      hudTimeoutRef.current = setTimeout(() => {
        setShortcutHUD(null);
      }, 1400);
    }
  });

  // Fetch initial counts
  useEffect(() => {
    const fetchCounts = async () => {
      if (!user?.permissions?.includes('view_messages')) return;
      try {
        if (channels.length > 0) return;
        const [channelsSettled, usersSettled] = await Promise.allSettled([
          api.get('/messages/channels'),
          api.get('/messages/users')
        ]);
        if (channelsSettled.status === 'fulfilled' && Array.isArray(channelsSettled.value.data?.data)) {
          setChannels(channelsSettled.value.data.data);
        }
        if (usersSettled.status === 'fulfilled' && Array.isArray(usersSettled.value.data?.data)) {
          setDmUsers(usersSettled.value.data.data);
        }
      } catch (err) {
        // Safe silent catch to prevent dev overlay disruptions
        console.warn('Could not load unread message counts');
      }
    };
    fetchCounts();
  }, [channels.length, setChannels, setDmUsers, user?.permissions]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.trim().length > 0) {
        setIsSearching(true);
        try {
          const res = await api.get(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
          setSearchResults(res.data);
        } catch (error) {
          console.error('Search error', error);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults({ users: [], channels: [], policies: [], departments: [], calendars: [], onboarding: [] });
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  // Global socket listener for unread badge
  useEffect(() => {
    if (!socket || pathname === '/dashboard/admin/messages') return;

    const handleNewGlobalMessage = (msg: any) => {
      if (msg.channel_id) {
        incrementUnreadChannel(String(msg.channel_id));
      } else if (msg.receiver_id) {
        const senderId = String(msg.sender_id) === String(user?.id) ? String(msg.receiver_id) : String(msg.sender_id);
        incrementUnreadDm(senderId);
      }
    };

    socket.on('new_message', handleNewGlobalMessage);
    return () => {
      socket.off('new_message', handleNewGlobalMessage);
    };
  }, [socket, pathname, incrementUnreadChannel, incrementUnreadDm, user?.id]);

  // Global socket listener for incoming video calls & call lifecycle
  useEffect(() => {
    if (!socket) return;

    const handleIncomingCall = (data: any) => {
      console.log('[Socket] Incoming call received in DashboardShell:', data);
      setIncomingCall({
        callerId: data.callerId,
        callerName: data.callerName,
        callerAvatar: data.callerAvatar,
        roomId: data.roomId,
        callType: data.callType || 'dm',
      });
    };

    const handleCallCancelled = (data: any) => {
      console.log('[Socket] Call cancelled:', data);
      setIncomingCall(null);
    };

    const handleCallDeclined = (data: any) => {
      console.log('[Socket] Call declined by peer:', data);
      toast.info('Call Declined', `${data.calleeName || 'Recipient'} is currently unavailable.`);
    };

    const handleCallEnded = (data: any) => {
      console.log('[Socket] Call ended for room:', data?.roomId);
      if (activeCall && activeCall.roomId === data?.roomId) {
        setActiveCall(null);
        toast.info('Meeting Ended', 'The video call has concluded.');
      }
    };

    socket.on('call:incoming', handleIncomingCall);
    socket.on('call:cancelled', handleCallCancelled);
    socket.on('call:declined', handleCallDeclined);
    socket.on('call:ended', handleCallEnded);

    return () => {
      socket.off('call:incoming', handleIncomingCall);
      socket.off('call:cancelled', handleCallCancelled);
      socket.off('call:declined', handleCallDeclined);
      socket.off('call:ended', handleCallEnded);
    };
  }, [socket, setIncomingCall, activeCall, setActiveCall]);

  const formattedDate = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  // Calculate dynamic breadcrumb based on URL
  const pathParts = pathname?.split('/').filter(Boolean) || [];
  const isHome = pathParts.length <= 2;
  const currentPageRaw = !isHome ? pathParts[2] : '';
  const PAGE_NAMES: Record<string, string> = {
    inbox: 'Inbox',
    messages: 'Messages',
    calendar: 'Calendar',
    team: 'Team',
    users: 'Users',
    roles: 'Roles',
    policies: 'Policies',
    documents: 'Documents',
    onboarding: 'Onboarding',
    rituals: 'Rituals',
    settings: 'Settings',
  };
  const currentPage = currentPageRaw
    ? (PAGE_NAMES[currentPageRaw.toLowerCase()] || (currentPageRaw.charAt(0).toUpperCase() + currentPageRaw.slice(1)))
    : null;
  const homePath = role?.toLowerCase() === 'admin' ? '/dashboard/admin' : '/dashboard/staff';

  const defaultTeamMembers = [
    { initials: 'VW', name: 'Valerie Wilcox', role: 'Founder & MD', bg: 'bg-slate-800', avatar_url: '/avatars/valerie.jpg' },
    { initials: 'PO', name: 'Precious Onwukwe', role: 'Lead Software Engineer', bg: 'bg-[#4B6B5C]', avatar_url: '/avatars/precious.jpg' },
    { initials: 'MS', name: 'Mayah Shobooye', role: 'Junior Product Designer', bg: 'bg-[#2C3E4E]', avatar_url: null },
    { initials: 'GB', name: 'Gbemsi', role: 'Sales & Comms', bg: 'bg-[#5C5541]', avatar_url: null },
    { initials: 'JA', name: 'Jayden', role: 'Junior Developer', bg: 'bg-[#415C5A]', avatar_url: null },
  ];

  const [teamMembersList, setTeamMembersList] = useState<any[]>(defaultTeamMembers);

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        let usersData: any[] = [];
        try {
          const teamRes = await api.get('/users/team');
          if (teamRes.data?.success && Array.isArray(teamRes.data.data) && teamRes.data.data.length > 0) {
            usersData = teamRes.data.data;
          }
        } catch (e) {
          const res = await api.get('/users');
          if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
            usersData = res.data.data;
          }
        }

        if (usersData.length > 0) {
          const bgColors = ['bg-slate-800', 'bg-[#4B6B5C]', 'bg-[#2C3E4E]', 'bg-[#5C5541]', 'bg-[#415C5A]', 'bg-emerald-700', 'bg-slate-700'];
          const mapped = usersData.map((u: any, idx: number) => {
            const first = u.first_name || '';
            const last = u.last_name || '';
            const fullName = u.preferred_name?.trim() || `${first} ${last}`.trim() || u.email || 'Team Member';
            const initials = `${first?.[0] || u.email?.[0] || 'U'}${last?.[0] || ''}`.toUpperCase();
            const role = u.job_title || (Array.isArray(u.roles) ? (typeof u.roles[0] === 'string' ? u.roles[0] : u.roles[0]?.name) : 'Member');

            let avatar = u.avatar_url;
            if (!avatar) {
              if (fullName.toLowerCase().includes('valerie')) avatar = '/avatars/valerie.jpg';
              else if (fullName.toLowerCase().includes('precious')) avatar = '/avatars/precious.jpg';
            }

            return {
              id: u.id,
              name: fullName,
              initials,
              role: (role || 'Member').toUpperCase(),
              avatar_url: avatar,
              bg: bgColors[idx % bgColors.length]
            };
          });
          setTeamMembersList(mapped);
        }
      } catch (err) {
        // keep default fallback
      }
    };
    fetchTeam();
  }, []);

  // Keep the current user's entry in the team list in sync with profile changes.
  useEffect(
    () =>
      onProfileUpdated((update) => {
        if (!('avatar_url' in update)) return;
        setTeamMembersList((list) => list.map((m) => (m.id === user.id ? { ...m, avatar_url: update.avatar_url } : m)));
      }),
    [user.id]
  );

  useEffect(() => {
    if (!pathname) return;
    const token = localStorage.getItem('kaizen_access_token');
    if (!token) return;
    const apiBase = (typeof window !== 'undefined' ? '/api' : (process.env.NEXT_PRIVATE_API_URL || 'http://localhost:3002/api')).replace(/\/$/, '');

    // Asynchronously log the page view
    fetch(`${apiBase}/activity`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        action: 'page_view',
        details: { path: pathname },
      }),
    }).catch(() => { /* silently ignore tracking errors */ });
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem('kaizen_access_token');
    document.cookie = 'kaizen_access_token=; path=/; max-age=0; SameSite=Lax';
    router.push('/login');
  };

  const isNavItemActive = (itemHref: string, itemKey: string) => {
    // 1. If explicit activeNav is provided, prioritize it
    if (activeNav) {
      if (activeNav === itemKey) return true;
      if (activeNav === 'policies' && (itemKey === 'documents' || itemKey === 'policies')) return true;
      if (activeNav === 'home' && (itemKey === 'home' || itemKey === 'overview')) return true;
      return false;
    }

    // 2. Otherwise determine by current pathname
    if (!pathname || !itemHref || itemHref === '#') return false;

    const normalizedPath = pathname.replace(/\/$/, '');
    const normalizedHref = itemHref.replace(/\/$/, '');

    // For root dashboard landing pages (e.g. /dashboard/admin, /dashboard/staff, /dashboard/client, /dashboard/partner),
    // require exact match so they don't stay highlighted on sub-pages like /dashboard/staff/team
    const rootDashboardRoutes = [
      '/dashboard/admin',
      '/dashboard/staff',
      '/dashboard/client',
      '/dashboard/partner',
      '/dashboard',
    ];

    if (rootDashboardRoutes.includes(normalizedHref)) {
      return normalizedPath === normalizedHref;
    }

    // For specific sub-routes, match exact or child routes
    return normalizedPath === normalizedHref || normalizedPath.startsWith(normalizedHref + '/');
  };

  // Role-specific nav items according to Admin_menu_bar.png
  const adminNavGroups = [
    {
      key: 'top',
      items: [
        { icon: <Home01Icon className="w-4 h-4" />, label: 'Home', href: '/dashboard/admin', key: 'overview' },
        { icon: <Message01Icon className="w-4 h-4" />, label: 'Inbox', href: '/dashboard/admin/inbox', key: 'inbox', permission: 'view_inbox', badge: '4' },
        {
          icon: <LegalDocument01Icon className="w-4 h-4" />,
          label: 'Documents',
          href: '/dashboard/admin/documents',
          key: 'documents',
          hasSub: true,
          subItems: [
            { label: 'Review and Approve', href: '/dashboard/admin/documents', key: 'review-and-approve' },
            { label: 'Send for E-Signature', href: '/dashboard/admin/documents', key: 'send-for-esignature' },
          ],
        },
        { icon: <Task01Icon className="w-4 h-4" />, label: 'Ritual', href: '/dashboard/admin/ritual', key: 'ritual', permission: 'view_rituals' },
      ],
    },
    {
      key: 'work',
      title: 'WORK',
      collapsible: true,
      items: [
        { icon: <Task01Icon className="w-4 h-4" />, label: 'Delivery', href: '/dashboard/admin/delivery', key: 'delivery' },
        {
          icon: <FolderKanban className="w-4 h-4" />,
          label: 'Pipeline',
          href: '#',
          key: 'pipeline',
          hasSub: true,
          subItems: [
            { label: 'Board', href: '#', key: 'pipeline-board' },
            { label: 'Contacts', href: '#', key: 'pipeline-contacts' },
            { label: 'Analytics', href: '#', key: 'pipeline-analytics' },
          ],
        },
      ],
    },
    {
      key: 'people',
      title: 'PEOPLE',
      collapsible: true,
      items: [
        { icon: <UserIcon className="w-4 h-4" />, label: 'Clients', href: '/dashboard/admin/users?role=client', key: 'clients' },
        { icon: <UserGroup02Icon className="w-4 h-4" />, label: 'Partners', href: '/dashboard/admin/users?role=partner', key: 'partners' },
        { icon: <Users className="w-4 h-4" />, label: 'Team Directory', href: '/dashboard/admin/users', key: 'team', permission: 'view_team_directory' },
      ],
    },
    {
      key: 'command',
      title: 'Command',
      collapsible: true,
      items: [
        { icon: <Message01Icon className="w-4 h-4" />, label: 'Messages', href: '/dashboard/admin/messages', key: 'messages', permission: 'view_messages', badge: getTotalUnread() > 0 ? String(getTotalUnread()) : undefined },
        { icon: <Activity className="w-4 h-4" />, label: 'Kairos', href: '/dashboard/admin/kairos', key: 'kairos', badge: 'LIVE', badgeType: 'live' },
        { icon: <Calendar01Icon className="w-4 h-4" />, label: 'Calendar', href: '/dashboard/admin/calendar', key: 'calendar', permission: 'view_calendar' },
      ],
    },
    {
      key: 'agent',
      title: 'Agent',
      collapsible: true,
      items: [
        { icon: <Activity className="w-4 h-4" />, label: 'Scout', href: '#', key: 'scout', badge: 'LIVE', badgeType: 'live' },
        { icon: <Activity className="w-4 h-4" />, label: 'Scribe', href: '#', key: 'scribe', badge: 'IDLE', badgeType: 'idle' },
        { icon: <Activity className="w-4 h-4" />, label: 'Atlas', href: '#', key: 'atlas', badge: 'Q3', badgeType: 'q3' },
      ],
    },
    {
      key: 'bottom',
      items: [
        { icon: <HeadsetIcon className="w-4 h-4" />, label: 'Support', href: '#', key: 'support' },
        { icon: <Settings className="w-4 h-4" />, label: 'Settings', href: '/dashboard/admin/settings', key: 'settings' },
      ],
    },
  ];

  const [openAdminSections, setOpenAdminSections] = useState<Record<string, boolean>>({
    work: true,
    people: true,
    command: true,
    agent: true,
  });

  const [openSubMenus, setOpenSubMenus] = useState<Record<string, boolean>>({
    pipeline: false,
    documents: false,
  });

  const defaultNavItems = [
    { icon: <LayoutDashboard className="w-4 h-4" />, label: 'Overview', href: '#', key: 'overview' },
    { icon: <FolderKanban className="w-4 h-4" />, label: 'Projects', href: '#', key: 'projects' },
    { icon: <Users className="w-4 h-4" />, label: 'Team Directory', href: '#', key: 'team' },
    { icon: <Activity className="w-4 h-4" />, label: 'Activity', href: '#', key: 'activity' },
    { icon: <Settings className="w-4 h-4" />, label: 'Settings', href: '#', key: 'settings' },
  ];

  const staffNavItems = [
    { icon: <Home01Icon className="w-4 h-4" />, label: 'Home', href: '/dashboard/staff', key: 'home' },
    {
      icon: <LegalDocument01Icon className="w-4 h-4" />,
      label: 'Documents',
      href: '/dashboard/staff/policies',
      key: 'documents',
      hasSub: true,
      subItems: [
        { label: 'Company Policies', href: '/dashboard/staff/policies', key: 'policies' },
        { label: 'Review and Approve', href: '/dashboard/staff/policies', key: 'review-and-approve' },
        { label: 'Send for E-Signature', href: '/dashboard/staff/policies', key: 'send-for-esignature' },
      ],
    },
    { icon: <UserGroup02Icon className="w-4 h-4" />, label: 'Team Directory', href: '/dashboard/staff/team', key: 'team' },
    { icon: <Message01Icon className="w-4 h-4" />, label: 'Message', href: '/dashboard/staff/messages', key: 'messages' },
    { icon: <Calendar01Icon className="w-4 h-4" />, label: 'Calendar', href: '/dashboard/staff/calendar', key: 'calendar' },
    { icon: <HeadsetIcon className="w-4 h-4" />, label: 'Support', href: '#', key: 'support' },
  ];

  return (
    <div className="min-h-screen bg-off-white dark:bg-ink text-ink dark:text-off-white flex">
      {/* ─── Mobile/Tablet Nav Overlay backdrop ─── */}
      {isMobileNavOpen && (
        <div
          className="fixed inset-0 bg-ink/50 z-40 lg:hidden"
          onClick={() => setIsMobileNavOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        ${isCollapsed ? 'w-20 px-2' : 'w-64 px-4'}
        bg-slate-dark flex flex-col py-6 gap-1 transition-all duration-300 h-screen overflow-hidden
        lg:sticky lg:top-0
        fixed top-0 left-0 z-50
        ${isMobileNavOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} px-2 mb-4 shrink-0`}>
          {!isCollapsed && (
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-white" strokeWidth={1.5} />
              <span className="font-mono font-medium tracking-wide text-white">KAIZEN<span className="text-[#8EA362] ml-1 font-bold">OS</span></span>
            </div>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="text-white/50 hover:text-white transition-colors border border-white/20 rounded-lg p-1.5 flex items-center justify-center"
            title={withShortcut(isCollapsed ? 'Expand sidebar' : 'Collapse sidebar', 'B')}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-keyshortcuts={modKey === '⌘' ? 'Meta+B' : 'Control+B'}
          >
            <ArrowDown01Icon className={`w-4 h-4 transition-transform duration-200 ${isCollapsed ? '-rotate-90' : 'rotate-90'}`} />
          </button>
        </div>

        <div className="mb-3 px-1 shrink-0">
          {isCollapsed ? (
            <div
              onClick={() => setShowSearchModal(true)}
              className="flex justify-center py-2 border border-white/20 rounded-xl text-white/50 hover:text-white cursor-pointer transition-colors"
              title={withShortcut('Global search', 'K')}
            >
              <Search02Icon className="w-4 h-4" />
            </div>
          ) : (
            <div
              onClick={() => setShowSearchModal(true)}
              className="relative flex items-center cursor-pointer"
            >
              <Search02Icon className="w-4 h-4 text-white/50 absolute left-3.5" />
              <input
                type="text"
                readOnly
                placeholder="Global search"
                aria-keyshortcuts={modKey === '⌘' ? 'Meta+K' : 'Control+K'}
                className={`w-full bg-white/5 text-white/90 placeholder-white/40 text-xs font-mono py-2 pl-9 ${showShortcutBadges ? 'pr-[42px]' : 'pr-3'} rounded-xl border border-white/20 outline-none focus:border-white/40 transition-colors cursor-pointer`}
              />
              {showShortcutBadges && (
                <kbd
                  data-testid="search-shortcut-badge"
                  className="pointer-events-none absolute right-[8px] rounded-md border border-white/20 bg-white/10 px-1.5 py-0.5 font-mono text-[10px] leading-none text-white/70"
                >
                  {modKey === '⌘' ? '⌘ K' : 'Ctrl K'}
                </kbd>
              )}
            </div>
          )}
        </div>

        {/* Scrollable Navigation Area */}
        <nav className="flex flex-col flex-1 overflow-y-auto pr-1 space-y-1">
          {role === 'Admin' ? (
            <>
              {adminNavGroups.map((group, groupIdx) => {
                const filteredItems = group.items.filter(item => !('permission' in item) || !item.permission || user?.permissions?.includes(item.permission));
                if (filteredItems.length === 0) return null;

                const isOpen = openAdminSections[group.key] ?? true;

                return (
                  <div key={group.key} className={groupIdx > 0 ? 'pt-2 border-t border-white/10 mt-2' : ''}>
                    {group.title && !isCollapsed && (
                      <button
                        type="button"
                        onClick={() => setOpenAdminSections((prev) => ({ ...prev, [group.key]: !prev[group.key] }))}
                        className="flex w-full items-center justify-between px-3 py-1.5 text-[10px] font-mono text-white/50 uppercase tracking-widest hover:text-white transition-colors"
                      >
                        <span>{group.title}</span>
                        <ArrowDown01Icon className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? '' : '-rotate-90'}`} />
                      </button>
                    )}

                    {(isOpen || isCollapsed || !group.title) && (
                      <div className="space-y-1 mt-1">
                        {filteredItems.map((item) => {
                          const isActive = isNavItemActive(item.href, item.key);
                          const hasSub = (item as { hasSub?: boolean }).hasSub;
                          const subItems = (item as { subItems?: { label: string; href: string; key: string }[] }).subItems;
                          const isSubOpen = openSubMenus[item.key] ?? false;

                          return (
                            <div key={item.key} className="space-y-1">
                              <Link
                                href={item.href}
                                onClick={(e) => {
                                  if (hasSub && item.href === '#') {
                                    e.preventDefault();
                                    setOpenSubMenus((prev) => ({ ...prev, [item.key]: !prev[item.key] }));
                                  }
                                }}
                                title={isCollapsed ? item.label : undefined}
                                className={`relative flex items-center ${isCollapsed ? 'justify-center' : 'justify-between px-3'} py-2.5 rounded-xl transition-all duration-200 text-sm font-mono group ${isActive
                                    ? 'bg-white/15 text-white shadow-sm font-medium'
                                    : 'text-white/70 hover:text-white hover:bg-white/10'
                                  }`}
                              >
                                {/* Left white accent capsule indicator for active item */}
                                {isActive && (
                                  <span className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-white rounded-r-full shadow-xs" />
                                )}

                                <div className="flex items-center gap-3 min-w-0">
                                  <span className={isActive ? 'text-white' : 'text-white/70 group-hover:text-white'}>
                                    {item.icon}
                                  </span>
                                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                                </div>

                                {!isCollapsed && (item as { badge?: string; badgeType?: string }).badge && (
                                  <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full ${(item as { badgeType?: string }).badgeType === 'live' ? 'bg-[#8EA362]/20 text-[#8EA362] border border-[#8EA362]/40' :
                                      (item as { badgeType?: string }).badgeType === 'idle' ? 'bg-white/10 text-white/50' :
                                        (item as { badgeType?: string }).badgeType === 'q3' ? 'bg-white/5 text-white/30' :
                                          'bg-white/15 text-white'
                                    }`}>
                                    {(item as { badge?: string }).badge}
                                  </span>
                                )}

                                {!isCollapsed && hasSub && (
                                  <span
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      setOpenSubMenus((prev) => ({ ...prev, [item.key]: !prev[item.key] }));
                                    }}
                                    className="p-1 -mr-1 hover:bg-white/15 rounded-md transition-colors cursor-pointer"
                                    title={`Toggle ${item.label} submenu`}
                                  >
                                    <ArrowDown01Icon className={`w-3.5 h-3.5 text-white/50 group-hover:text-white transition-transform duration-200 ${isSubOpen ? 'rotate-180 text-white' : ''}`} />
                                  </span>
                                )}
                              </Link>

                              {/* Submenu items if expanded */}
                              {!isCollapsed && hasSub && subItems && isSubOpen && (
                                <div className="ml-5 pl-3 border-l border-white/15 space-y-1 my-1">
                                  {subItems.map((sub) => (
                                    <Link
                                      key={sub.key}
                                      href={sub.href}
                                      className="block px-2.5 py-1.5 rounded-lg text-xs font-mono text-white/60 hover:text-white hover:bg-white/10 transition-colors"
                                    >
                                      {sub.label}
                                    </Link>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          ) : role === 'Staff' ? (
            <>
              {staffNavItems.map((item) => {
                const isActive = isNavItemActive(item.href, item.key);
                const hasSub = (item as { hasSub?: boolean }).hasSub;
                const subItems = (item as { subItems?: { label: string; href: string; key: string }[] }).subItems;
                const isSubOpen = openSubMenus[item.key] ?? false;

                return (
                  <div key={item.key} className="space-y-1">
                    <Link
                      href={item.href}
                      onClick={(e) => {
                        if (hasSub && item.href === '#') {
                          e.preventDefault();
                          setOpenSubMenus((prev) => ({ ...prev, [item.key]: !prev[item.key] }));
                        }
                      }}
                      title={isCollapsed ? item.label : undefined}
                      className={`relative flex items-center ${isCollapsed ? 'justify-center' : 'justify-between px-3'} py-2.5 rounded-xl transition-all duration-200 text-sm font-mono group ${isActive
                          ? 'bg-white/15 text-white shadow-sm font-medium'
                          : 'text-white/70 hover:text-white hover:bg-white/10'
                        }`}
                    >
                      {/* Left white accent capsule indicator for active item */}
                      {isActive && (
                        <span className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-white rounded-r-full shadow-xs" />
                      )}

                      <div className="flex items-center gap-3 min-w-0">
                        <span className={isActive ? 'text-white' : 'text-white/70 group-hover:text-white'}>
                          {item.icon}
                        </span>
                        {!isCollapsed && <span className="truncate">{item.label}</span>}
                      </div>

                      {!isCollapsed && (item as { badge?: string; badgeType?: string }).badge && (
                        <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full ${(item as { badgeType?: string }).badgeType === 'live' ? 'bg-[#8EA362]/20 text-[#8EA362] border border-[#8EA362]/40' :
                            (item as { badgeType?: string }).badgeType === 'idle' ? 'bg-white/10 text-white/50' :
                              (item as { badgeType?: string }).badgeType === 'q3' ? 'bg-white/5 text-white/30' :
                                'bg-white/15 text-white'
                          }`}>
                          {(item as { badge?: string }).badge}
                        </span>
                      )}

                      {!isCollapsed && hasSub && (
                        <span
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setOpenSubMenus((prev) => ({ ...prev, [item.key]: !prev[item.key] }));
                          }}
                          className="p-1 -mr-1 hover:bg-white/15 rounded-md transition-colors cursor-pointer"
                          title={`Toggle ${item.label} submenu`}
                        >
                          <ArrowDown01Icon className={`w-3.5 h-3.5 text-white/50 group-hover:text-white transition-transform duration-200 ${isSubOpen ? 'rotate-180 text-white' : ''}`} />
                        </span>
                      )}
                    </Link>

                    {/* Submenu items if expanded */}
                    {!isCollapsed && hasSub && subItems && isSubOpen && (
                      <div className="ml-5 pl-3 border-l border-white/15 space-y-1 my-1">
                        {subItems.map((sub) => {
                          const isSubItemActive = isNavItemActive(sub.href, sub.key);
                          return (
                            <Link
                              key={sub.key}
                              href={sub.href}
                              className={`block px-2.5 py-1.5 rounded-lg text-xs font-mono transition-colors ${isSubItemActive
                                  ? 'text-white bg-white/15 font-medium'
                                  : 'text-white/60 hover:text-white hover:bg-white/10'
                                }`}
                            >
                              {sub.label}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          ) : (
            defaultNavItems.map((item) => {
              const isActive = isNavItemActive(item.href, item.key);
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  title={isCollapsed ? item.label : undefined}
                  className={`relative flex items-center ${isCollapsed ? 'justify-center' : 'gap-3 px-3'} py-2.5 rounded-xl transition-colors text-sm font-mono group ${isActive
                      ? 'bg-white/15 text-white font-medium'
                      : 'text-white/60 hover:text-white hover:bg-white/10'
                    }`}
                >
                  {isActive && <span className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-white rounded-r-full" />}
                  {item.icon}
                  {!isCollapsed && <span>{item.label}</span>}
                </Link>
              );
            })
          )}
        </nav>

        {/* Sticky Fixed Bottom Footer Container with Smooth Upward Growth */}
        <div className="shrink-0 mt-auto pt-2 border-t border-white/10 bg-slate-dark">
          {/* Growing Upward Avatar Menu Container (Accordion Style, Sized within Main Menu) */}
          <div className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${showAvatarDrawer ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
            <div className="overflow-hidden">
              <div className={`bg-white/5 rounded-2xl border border-white/10 p-2 mb-2 space-y-0.5 transition-all duration-300 ${showAvatarDrawer ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'}`}>
                {/* Profile Card Header Summary */}
                <div className="px-2.5 py-1.5 border-b border-white/10 mb-1 flex items-center justify-between">
                  <div className="min-w-0">
                    <div className="text-white text-xs font-mono font-medium truncate">{user.first_name} {user.last_name}</div>
                    <div className="text-white/40 text-[9px] font-mono uppercase tracking-widest truncate">{role.toLowerCase() === 'admin' ? 'FOUNDER & MD' : (role === 'Staff' ? 'NEW JOINER' : role)}</div>
                  </div>
                  <span className="w-2 h-2 rounded-full bg-[#47B881] shrink-0" title="Online" />
                </div>

                {/* Menu Items */}
                <Link
                  href={role === 'Staff' ? "/dashboard/staff" : "/dashboard/admin"}
                  onClick={() => setShowAvatarDrawer(false)}
                  className="flex items-center justify-between py-2 px-2.5 rounded-xl hover:bg-white/10 transition-colors text-white/90 hover:text-white group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <UserIcon className="w-4 h-4 text-white/70 group-hover:text-white shrink-0" />
                    <span className="font-mono text-xs tracking-wide truncate">View profile</span>
                  </div>
                  <span className="w-5 h-5 rounded-full bg-white/15 text-white/90 text-[10px] font-mono flex items-center justify-center shrink-0">4</span>
                </Link>

                <Link
                  href="#"
                  onClick={() => setShowAvatarDrawer(false)}
                  className="flex items-center justify-between py-2 px-2.5 rounded-xl hover:bg-white/10 transition-colors text-white/90 hover:text-white group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Settings className="w-4 h-4 text-white/70 group-hover:text-white shrink-0" />
                    <span className="font-mono text-xs tracking-wide truncate">Workspace setting</span>
                  </div>
                  <span className="w-5 h-5 rounded-full bg-white/15 text-white/90 text-[10px] font-mono flex items-center justify-center shrink-0">4</span>
                </Link>

                <Link
                  href="#"
                  onClick={() => setShowAvatarDrawer(false)}
                  className="flex items-center justify-between py-2 px-2.5 rounded-xl hover:bg-white/10 transition-colors text-white/90 hover:text-white group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Message01Icon className="w-4 h-4 text-white/70 group-hover:text-white shrink-0" />
                    <span className="font-mono text-xs tracking-wide truncate">Notification Preferences</span>
                  </div>
                  <span className="w-5 h-5 rounded-full bg-white/15 text-white/90 text-[10px] font-mono flex items-center justify-center shrink-0">4</span>
                </Link>

                <Link
                  href={role === 'Staff' ? "#" : "/dashboard/admin/onboarding"}
                  onClick={() => setShowAvatarDrawer(false)}
                  className="flex items-center justify-between py-2 px-2.5 rounded-xl hover:bg-white/10 transition-colors text-white/90 hover:text-white group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <UserPlus className="w-4 h-4 text-white/70 group-hover:text-white shrink-0" />
                    <span className="font-mono text-xs tracking-wide truncate">Invite a teammate</span>
                  </div>
                  <span className="w-5 h-5 rounded-full bg-white/15 text-white/90 text-[10px] font-mono flex items-center justify-center shrink-0">4</span>
                </Link>

                <Link
                  href="#"
                  onClick={() => setShowAvatarDrawer(false)}
                  className="flex items-center justify-between py-2 px-2.5 rounded-xl hover:bg-white/10 transition-colors text-white/90 hover:text-white group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <HeadsetIcon className="w-4 h-4 text-white/70 group-hover:text-white shrink-0" />
                    <span className="font-mono text-xs tracking-wide truncate">Help & support</span>
                  </div>
                  <span className="w-5 h-5 rounded-full bg-white/15 text-white/90 text-[10px] font-mono flex items-center justify-center shrink-0">4</span>
                </Link>

                <div className="border-t border-white/10 my-1 pt-1">
                  <button
                    onClick={() => {
                      setShowAvatarDrawer(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center justify-between py-2 px-2.5 rounded-xl hover:bg-red-500/20 text-white/90 hover:text-red-300 transition-colors group"
                  >
                    <div className="flex items-center gap-2.5">
                      <LogOut className="w-4 h-4 text-white/70 group-hover:text-red-300 shrink-0" />
                      <span className="font-mono text-xs tracking-wide">Sign out</span>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* User Profile Bar (Trigger) */}
          <div
            onClick={() => setShowAvatarDrawer(!showAvatarDrawer)}
            className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between px-2.5'} py-2 rounded-xl hover:bg-white/10 cursor-pointer transition-colors select-none -mx-1`}
            title="User Profile & Settings"
          >
            <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-2.5'} min-w-0`}>
              <div className="relative shrink-0">
                <div className="relative w-8 h-8 rounded-full bg-slate-light/20 text-white flex items-center justify-center text-xs font-mono font-medium overflow-hidden border border-white/10" title={`${user.first_name} ${user.last_name}`}>
                  <span>{user.first_name?.[0]}{user.last_name?.[0] || ''}</span>
                  {user.avatar_url && (
                    <img
                      src={toAssetUrl(user.avatar_url)!}
                      alt={user.first_name}
                      className="absolute inset-0 w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  )}
                </div>
                <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-[#47B881] border border-slate-dark" />
              </div>
              {!isCollapsed && (
                <div className="min-w-0 text-left">
                  <div className="text-white text-xs font-medium truncate">{user.first_name} {user.last_name}</div>
                  <div className="text-white/40 text-[10px] font-mono truncate uppercase tracking-widest">{role.toLowerCase() === 'admin' ? 'FOUNDER & MD' : (role === 'Staff' ? 'NEW JOINER' : role)}</div>
                </div>
              )}
            </div>

            {!isCollapsed && (
              <ArrowDown01Icon className={`w-3.5 h-3.5 text-white/40 hover:text-white transition-transform duration-300 ${showAvatarDrawer ? 'rotate-180 text-white' : ''}`} />
            )}
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {!isDeliveryPage && (
          <header className="bg-white dark:bg-[#1A1F22] border-b border-stone/60 dark:border-stone/20 px-4 md:px-8 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3 font-mono text-xs">
              {/* Mobile/Tablet hamburger to open main nav */}
              <button
                className="lg:hidden p-1.5 rounded-lg hover:bg-stone/10 text-ink-4 hover:text-ink transition-colors shrink-0"
                onClick={() => setIsMobileNavOpen(true)}
                title="Open menu"
                aria-label="Open navigation menu"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <Link
                href={homePath}
                className="text-ink-2 hover:text-ink dark:text-slate-light dark:hover:text-white font-medium transition-colors cursor-pointer"
              >
                Home
              </Link>
              {currentPage && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-stone dark:text-stone/40 shrink-0" />
                  <span className="text-ink dark:text-off-white font-medium">{currentPage}</span>
                </>
              )}
              <ChevronRight className="w-3.5 h-3.5 text-stone dark:text-stone/40 shrink-0 hidden sm:inline" />
              <span className="text-ink-4 hidden sm:inline">{formattedDate}</span>
            </div>

            <div className="flex items-center gap-4 ml-auto">
              {/* Team avatar stack */}
              <div
                className="relative"
                onMouseEnter={() => handleMouseEnter(setShowTeamDropdown, teamTimeout)}
                onMouseLeave={() => handleMouseLeave(setShowTeamDropdown, teamTimeout)}
              >
                <button
                  onClick={() => router.push(role === 'Staff' ? '/dashboard/staff/team' : '/dashboard/admin/users')}
                  className="hidden sm:flex items-center -space-x-2 focus:outline-none cursor-pointer"
                  title="View Team Directory"
                >
                  {teamMembersList.slice(0, 4).map((member, i) => (
                    <div key={member.id ? `nav-avatar-${member.id}-${i}` : `nav-avatar-${i}`} className={`w-7 h-7 rounded-full ${member.bg} border-2 border-white dark:border-[#1A1F22] overflow-hidden text-[10px] text-white flex items-center justify-center font-mono font-medium relative shrink-0 shadow-xs`} title={`${member.name} (${member.role})`}>
                      <span>{member.initials}</span>
                      {member.avatar_url && (
                        <img
                          src={toAssetUrl(member.avatar_url)!}
                          alt={member.name}
                          className="absolute inset-0 w-full h-full object-cover"
                          onError={(e) => { e.currentTarget.style.display = 'none'; }}
                        />
                      )}
                    </div>
                  ))}
                  {teamMembersList.length > 4 && (
                    <div className="w-7 h-7 rounded-full bg-stone/70 dark:bg-stone/30 border-2 border-white dark:border-[#1A1F22] text-[9px] text-ink dark:text-off-white flex items-center justify-center font-mono font-bold shrink-0 shadow-xs">
                      +{teamMembersList.length - 4}
                    </div>
                  )}
                </button>

                {showTeamDropdown && (
                  <div
                    className="absolute top-10 right-0 w-72 bg-white dark:bg-[#1A1F22] border border-stone/40 dark:border-stone/20 rounded-xl shadow-xl z-50 overflow-hidden"
                    onMouseEnter={() => handleMouseEnter(setShowTeamDropdown, teamTimeout)}
                    onMouseLeave={() => handleMouseLeave(setShowTeamDropdown, teamTimeout)}
                  >
                    <div className="p-3 border-b border-stone/30 dark:border-stone/20 flex items-center justify-between">
                      <span className="font-mono text-xs uppercase tracking-widest text-ink-4 font-semibold">Team Members ({teamMembersList.length})</span>
                      <button
                        onClick={() => { setShowTeamDropdown(false); router.push(role === 'Staff' ? '/dashboard/staff/team' : '/dashboard/admin/users'); }}
                        className="text-[10px] font-mono text-olive hover:text-olive-dark font-medium transition-colors"
                      >
                        View all
                      </button>
                    </div>
                    <div className="p-2 space-y-1 max-h-72 overflow-y-auto">
                      {teamMembersList.slice(0, 8).map((member, i) => (
                        <div key={member.id ? `dropdown-${member.id}-${i}` : `dropdown-${i}`} className="flex items-center gap-3 p-2 hover:bg-stone/10 dark:hover:bg-stone/5 rounded-lg transition-colors cursor-pointer group" onClick={() => { setShowTeamDropdown(false); router.push(role === 'Staff' ? '/dashboard/staff/team' : '/dashboard/admin/users'); }}>
                          <div className={`w-8 h-8 rounded-full ${member.bg} text-white flex items-center justify-center text-[10px] font-mono font-medium shrink-0 overflow-hidden relative shadow-2xs`}>
                            <span>{member.initials}</span>
                            {member.avatar_url && (
                              <img
                                src={toAssetUrl(member.avatar_url)!}
                                alt={member.name}
                                className="absolute inset-0 w-full h-full object-cover"
                                onError={(e) => { e.currentTarget.style.display = 'none'; }}
                              />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-semibold text-ink dark:text-off-white truncate group-hover:text-olive transition-colors">{member.name}</div>
                            <div className="text-[10px] font-mono text-ink-4 uppercase tracking-widest truncate">{member.role}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="p-2 border-t border-stone/30 dark:border-stone/20 bg-stone/5 dark:bg-stone/5">
                      <button onClick={() => { setShowTeamDropdown(false); router.push(role === 'Staff' ? '/dashboard/staff/team' : '/dashboard/admin/users'); }} className="w-full py-1.5 text-xs font-mono font-medium text-olive hover:text-olive-dark transition-colors">See full team directory &rarr;</button>
                    </div>
                  </div>
                )}
              </div>

              {/* Global Search (Click to open) */}
              <div className="relative">
                <button
                  onClick={() => setShowSearchModal(!showSearchModal)}
                  className={`p-1.5 rounded-lg transition-colors ${showSearchModal ? 'text-olive bg-stone/15 dark:bg-stone/10' : 'text-ink-4 hover:text-ink dark:hover:text-white hover:bg-stone/10 dark:hover:bg-stone/5'}`}
                  title="Search (Click to open)"
                >
                  <Search02Icon className="w-4 h-4" />
                </button>

                {showSearchModal && (
                  <div className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-xs flex items-start justify-center pt-20 p-4 animate-in fade-in duration-150">
                    {/* Backdrop for click outside */}
                    <div className="fixed inset-0" onClick={() => setShowSearchModal(false)} />

                    <div
                      className="relative w-full max-w-xl bg-white dark:bg-[#1A1F22] border border-stone/40 dark:border-stone/20 rounded-2xl shadow-2xl z-10 flex flex-col max-h-[75vh] overflow-hidden animate-in zoom-in-95 duration-150"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {/* Search Input Bar */}
                      <div className="p-3.5 border-b border-stone/30 dark:border-stone/20 flex items-center gap-2.5 bg-stone/5 dark:bg-stone/5">
                        <Search02Icon className="w-4 h-4 text-olive shrink-0" />
                        <input
                          type="text"
                          placeholder="Search users, policies, channels, calendar..."
                          className="flex-1 bg-transparent border-none outline-none text-ink dark:text-off-white font-mono text-sm placeholder:text-ink-4/70"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Escape') setShowSearchModal(false);
                          }}
                          autoFocus
                        />
                        {searchQuery.length > 0 && (
                          <button
                            onClick={() => setSearchQuery('')}
                            className="p-1 hover:bg-stone/20 rounded-md text-ink-4 hover:text-ink dark:hover:text-white transition-colors"
                            title="Clear search"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => setShowSearchModal(false)}
                          className="px-1.5 py-0.5 bg-stone/20 dark:bg-stone/15 rounded text-[10px] font-mono text-ink-4 hover:text-ink dark:hover:text-white"
                          title="Close"
                        >
                          ESC
                        </button>
                      </div>

                      {/* Search Results / Content */}
                      <div className="flex-1 overflow-y-auto p-3 space-y-4 divide-y divide-stone/20 dark:divide-stone/10">
                        {isSearching ? (
                          <div className="py-8 flex flex-col items-center justify-center gap-2 text-ink-4">
                            <Loader2 className="w-5 h-5 animate-spin text-olive" />
                            <span className="text-xs font-mono">Searching workspace...</span>
                          </div>
                        ) : searchQuery.trim().length === 0 ? (
                          <div className="py-6 px-2 text-center">
                            <div className="text-xs font-mono text-ink-3 dark:text-off-white/80 font-medium mb-1">Global Workspace Search</div>
                            <div className="text-[11px] font-mono text-ink-4 leading-relaxed max-w-xs mx-auto">
                              Type to find users, policies, calendar events, channels, departments, and onboarding profiles.
                            </div>
                          </div>
                        ) : (
                          (() => {
                            const totalResults = (searchResults.users?.length || 0) +
                              (searchResults.channels?.length || 0) +
                              (searchResults.policies?.length || 0) +
                              (searchResults.departments?.length || 0) +
                              (searchResults.calendars?.length || 0) +
                              (searchResults.onboarding?.length || 0);

                            if (totalResults === 0) {
                              return (
                                <div className="py-8 text-center">
                                  <div className="text-xs font-mono text-ink-3 dark:text-off-white/80 font-medium mb-1">No matching results</div>
                                  <div className="text-[11px] font-mono text-ink-4">
                                    No results found for &ldquo;<span className="text-ink dark:text-white font-semibold">{searchQuery}</span>&rdquo;
                                  </div>
                                </div>
                              );
                            }

                            return (
                              <div className="space-y-4 pt-1">
                                {/* 1. USERS */}
                                {searchResults.users?.length > 0 && (
                                  <div>
                                    <div className="flex items-center gap-1.5 px-2 py-1 mb-1 text-[10px] font-mono font-bold uppercase tracking-wider text-ink-4">
                                      <Users className="w-3.5 h-3.5 text-olive" />
                                      <span>Users ({searchResults.users.length})</span>
                                    </div>
                                    <div className="space-y-1">
                                      {searchResults.users.map((u) => (
                                        <div
                                          key={u.id}
                                          className="p-2 hover:bg-stone/10 dark:hover:bg-stone/5 rounded-xl cursor-pointer flex items-center justify-between gap-3 transition-colors group"
                                          onClick={() => {
                                            setShowSearchModal(false);
                                            setSearchQuery('');
                                            router.push(role === 'Staff' ? '/dashboard/staff/team' : '/dashboard/admin/users');
                                          }}
                                        >
                                          <div className="flex items-center gap-2.5 min-w-0">
                                            <div className="relative w-7 h-7 rounded-full bg-slate-dark text-white flex items-center justify-center text-[10px] font-mono font-bold shrink-0 overflow-hidden">
                                              <span>{u.first_name?.[0]}{u.last_name?.[0] || ''}</span>
                                              {u.avatar_url && (
                                                <img
                                                  src={toAssetUrl(u.avatar_url)!}
                                                  alt={u.first_name}
                                                  className="absolute inset-0 w-full h-full object-cover"
                                                  onError={(e) => {
                                                    e.currentTarget.style.display = 'none';
                                                  }}
                                                />
                                              )}
                                            </div>
                                            <div className="min-w-0">
                                              <div className="text-xs font-semibold text-ink dark:text-off-white truncate group-hover:text-olive transition-colors">{u.first_name} {u.last_name}</div>
                                              <div className="text-[10px] font-mono text-ink-4 truncate">{u.job_title || u.email}</div>
                                            </div>
                                          </div>
                                          <div className="flex items-center gap-1.5 shrink-0">
                                            {u.department && (
                                              <span className="text-[9px] font-mono px-1.5 py-0.5 bg-stone/20 dark:bg-stone/10 text-ink-3 dark:text-slate-light rounded">
                                                {u.department}
                                              </span>
                                            )}
                                            <button
                                              type="button"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                setShowSearchModal(false);
                                                setSearchQuery('');
                                                const msgPath = role === 'Staff' ? '/dashboard/staff/messages' : '/dashboard/admin/messages';
                                                router.push(`${msgPath}?dm=${encodeURIComponent(u.id)}`);
                                              }}
                                              className="p-1 hover:bg-olive/20 text-ink-4 hover:text-olive rounded transition-colors"
                                              title={`Direct Message ${u.first_name}`}
                                            >
                                              <Message01Icon className="w-3.5 h-3.5" />
                                            </button>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* 2. CHANNELS & MESSAGES */}
                                {searchResults.channels?.length > 0 && (
                                  <div className="pt-2">
                                    <div className="flex items-center gap-1.5 px-2 py-1 mb-1 text-[10px] font-mono font-bold uppercase tracking-wider text-ink-4">
                                      <Hash className="w-3.5 h-3.5 text-olive" />
                                      <span>Channels ({searchResults.channels.length})</span>
                                    </div>
                                    <div className="space-y-1">
                                      {searchResults.channels.map((c) => (
                                        <div
                                          key={c.id}
                                          className="p-2 hover:bg-stone/10 dark:hover:bg-stone/5 rounded-xl cursor-pointer transition-colors group"
                                          onClick={() => {
                                            setShowSearchModal(false);
                                            setSearchQuery('');
                                            const msgPath = role === 'Staff' ? '/dashboard/staff/messages' : '/dashboard/admin/messages';
                                            router.push(`${msgPath}?channel=${encodeURIComponent(c.id)}`);
                                          }}
                                        >
                                          <div className="text-xs font-semibold text-ink dark:text-off-white flex items-center gap-1 group-hover:text-olive transition-colors">
                                            <span className="text-olive font-mono">#</span>
                                            <span>{c.name}</span>
                                          </div>
                                          {c.topic && <div className="text-[10px] font-mono text-ink-4 truncate mt-0.5">{c.topic}</div>}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* 3. POLICIES & DOCUMENTS */}
                                {searchResults.policies?.length > 0 && (
                                  <div className="pt-2">
                                    <div className="flex items-center gap-1.5 px-2 py-1 mb-1 text-[10px] font-mono font-bold uppercase tracking-wider text-ink-4">
                                      <FileText className="w-3.5 h-3.5 text-olive" />
                                      <span>Policies ({searchResults.policies.length})</span>
                                    </div>
                                    <div className="space-y-1">
                                      {searchResults.policies.map((p) => (
                                        <div
                                          key={p.id}
                                          className="p-2 hover:bg-stone/10 dark:hover:bg-stone/5 rounded-xl cursor-pointer transition-colors"
                                          onClick={() => {
                                            setShowSearchModal(false);
                                            setSearchQuery('');
                                            router.push(role === 'Staff' ? '/dashboard/staff/policies' : '/dashboard/admin/policies');
                                          }}
                                        >
                                          <div className="flex items-center justify-between gap-2">
                                            <div className="text-xs font-semibold text-ink dark:text-off-white truncate">{p.title}</div>
                                            {p.category && (
                                              <span className="text-[9px] font-mono px-1.5 py-0.5 bg-olive/15 text-olive dark:text-olive-light rounded shrink-0 font-medium">
                                                {p.category}
                                              </span>
                                            )}
                                          </div>
                                          {p.summary && <div className="text-[10px] font-mono text-ink-4 truncate mt-0.5">{p.summary}</div>}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* 4. CALENDAR EVENTS */}
                                {searchResults.calendars?.length > 0 && (
                                  <div className="pt-2">
                                    <div className="flex items-center gap-1.5 px-2 py-1 mb-1 text-[10px] font-mono font-bold uppercase tracking-wider text-ink-4">
                                      <Calendar className="w-3.5 h-3.5 text-olive" />
                                      <span>Calendar ({searchResults.calendars.length})</span>
                                    </div>
                                    <div className="space-y-1">
                                      {searchResults.calendars.map((c) => (
                                        <div
                                          key={c.id}
                                          className="p-2 hover:bg-stone/10 dark:hover:bg-stone/5 rounded-xl cursor-pointer transition-colors"
                                          onClick={() => {
                                            setShowSearchModal(false);
                                            setSearchQuery('');
                                            router.push(role === 'Staff' ? '/dashboard/staff/calendar' : '/dashboard/admin/calendar');
                                          }}
                                        >
                                          <div className="flex items-center justify-between gap-2">
                                            <div className="text-xs font-semibold text-ink dark:text-off-white truncate">{c.title}</div>
                                            <span className="text-[9px] font-mono text-ink-4 shrink-0">{c.date_str} @ {c.start_time}</span>
                                          </div>
                                          {c.category && <div className="text-[10px] font-mono text-ink-4 mt-0.5">{c.category}</div>}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* 5. ONBOARDING PROFILES */}
                                {searchResults.onboarding?.length > 0 && (
                                  <div className="pt-2">
                                    <div className="flex items-center gap-1.5 px-2 py-1 mb-1 text-[10px] font-mono font-bold uppercase tracking-wider text-ink-4">
                                      <Compass className="w-3.5 h-3.5 text-olive" />
                                      <span>Onboarding ({searchResults.onboarding.length})</span>
                                    </div>
                                    <div className="space-y-1">
                                      {searchResults.onboarding.map((o) => (
                                        <div
                                          key={o.id}
                                          className="p-2 hover:bg-stone/10 dark:hover:bg-stone/5 rounded-xl cursor-pointer transition-colors"
                                          onClick={() => {
                                            setShowSearchModal(false);
                                            setSearchQuery('');
                                            router.push('/dashboard/admin/onboarding');
                                          }}
                                        >
                                          <div className="text-xs font-semibold text-ink dark:text-off-white truncate">{o.name}</div>
                                          {o.description && <div className="text-[10px] font-mono text-ink-4 truncate mt-0.5">{o.description}</div>}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* 6. DEPARTMENTS */}
                                {searchResults.departments?.length > 0 && (
                                  <div className="pt-2">
                                    <div className="flex items-center gap-1.5 px-2 py-1 mb-1 text-[10px] font-mono font-bold uppercase tracking-wider text-ink-4">
                                      <Building2 className="w-3.5 h-3.5 text-olive" />
                                      <span>Departments ({searchResults.departments.length})</span>
                                    </div>
                                    <div className="space-y-1">
                                      {searchResults.departments.map((d) => (
                                        <div
                                          key={d.id}
                                          className="p-2 hover:bg-stone/10 dark:hover:bg-stone/5 rounded-xl cursor-pointer transition-colors"
                                          onClick={() => {
                                            setShowSearchModal(false);
                                            setSearchQuery('');
                                            router.push('/dashboard/admin/roles');
                                          }}
                                        >
                                          <div className="text-xs font-semibold text-ink dark:text-off-white">{d.name}</div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* 7. DOCUMENTS & GOOGLE DRIVE ASSETS */}
                                {(searchResults.documents?.length || 0) > 0 && (
                                  <div className="pt-2">
                                    <div className="flex items-center gap-1.5 px-2 py-1 mb-1 text-[10px] font-mono font-bold uppercase tracking-wider text-ink-4">
                                      <FileText className="w-3.5 h-3.5 text-olive" />
                                      <span>Documents &amp; Drive ({searchResults.documents?.length})</span>
                                    </div>
                                    <div className="space-y-1">
                                      {searchResults.documents?.map((doc: any) => (
                                        <div
                                          key={doc.id}
                                          className="p-2 hover:bg-stone/10 dark:hover:bg-stone/5 rounded-xl cursor-pointer transition-colors"
                                          onClick={() => {
                                            setShowSearchModal(false);
                                            setSearchQuery('');
                                            router.push('/dashboard/admin/documents');
                                          }}
                                        >
                                          <div className="flex items-center justify-between gap-2">
                                            <div className="text-xs font-semibold text-ink dark:text-off-white truncate">{doc.title}</div>
                                            <span className="text-[9px] font-mono px-1.5 py-0.5 bg-stone/20 dark:bg-stone/10 text-ink-3 dark:text-slate-light rounded shrink-0">
                                              {doc.source === 'google_drive' ? 'Google Drive' : doc.category}
                                            </span>
                                          </div>
                                          {doc.subtitle && <div className="text-[10px] font-mono text-ink-4 truncate mt-0.5">{doc.subtitle}</div>}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })()
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Ongoing Active Call Chip Indicator */}
              {activeCall && (
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 shadow-xs">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  <span className="font-mono text-xs font-bold truncate max-w-[140px] text-emerald-400 dark:text-emerald-400">
                    {activeCall.roomTitle || 'Call Active'}
                  </span>
                  {activeCall.isMinimized && (
                    <button
                      onClick={() => setMinimized(false)}
                      className="ml-0.5 text-[10px] font-mono uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-emerald-500/25 hover:bg-emerald-500 text-emerald-300 hover:text-white transition-all cursor-pointer"
                      title="Return to Video Call"
                    >
                      Open
                    </button>
                  )}
                </div>
              )}

              {/* Notifications Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => handleMouseEnter(setShowNotifDropdown, notifTimeout)}
                onMouseLeave={() => handleMouseLeave(setShowNotifDropdown, notifTimeout)}
              >
                <button className="text-ink-4 hover:text-ink dark:hover:text-white transition-colors p-1 relative" title="Notifications">
                  <Bell className="w-4 h-4" />
                  <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-olive" />
                </button>

                {showNotifDropdown && (
                  <div
                    className="absolute top-10 right-0 w-80 bg-white dark:bg-[#1A1F22] border border-stone/40 dark:border-stone/20 rounded-xl shadow-xl z-50 overflow-hidden"
                    onMouseEnter={() => handleMouseEnter(setShowNotifDropdown, notifTimeout)}
                    onMouseLeave={() => handleMouseLeave(setShowNotifDropdown, notifTimeout)}
                  >
                    <div className="p-3 border-b border-stone/30 dark:border-stone/20 flex justify-between items-center">
                      <span className="font-mono text-xs uppercase tracking-widest text-ink-4 font-semibold">Inbox (4)</span>
                      <button className="text-[10px] font-mono text-olive hover:text-olive-dark">Mark all read</button>
                    </div>
                    <div className="p-2 space-y-1">
                      <div className="p-3 hover:bg-stone/10 dark:hover:bg-stone/5 rounded-lg transition-colors cursor-pointer border border-stone/30 dark:border-stone/15">
                        <div className="text-xs font-semibold text-ink dark:text-off-white truncate">PAI-POL-001 Employee Handbook requires your sign-off</div>
                        <div className="text-[10px] text-ink-4 mt-1">Precious submitted the final draft.</div>
                      </div>
                      <div className="p-3 hover:bg-stone/10 dark:hover:bg-stone/5 rounded-lg transition-colors cursor-pointer">
                        <div className="text-xs font-semibold text-ink dark:text-off-white truncate">NVIDIA NIM eval debrief — 2:00pm today</div>
                        <div className="text-[10px] text-ink-4 mt-1">Agenda: performance benchmarks...</div>
                      </div>
                    </div>
                    <div className="p-2 border-t border-stone/30 dark:border-stone/20">
                      <button onClick={() => { setShowNotifDropdown(false); router.push('/dashboard/admin/inbox'); }} className="w-full py-1.5 text-xs font-mono font-medium text-ink-4 hover:text-ink dark:hover:text-off-white transition-colors">Go to Inbox</button>
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Avatar */}
              <div
                className="relative"
                onMouseEnter={() => handleMouseEnter(setShowUserDropdown, userTimeout)}
                onMouseLeave={() => handleMouseLeave(setShowUserDropdown, userTimeout)}
              >
                <button
                  onClick={() => setShowUserDropdown(!showUserDropdown)}
                  className="relative focus:outline-none cursor-pointer"
                  title="User profile & settings"
                >
                  <div className="relative w-8 h-8 rounded-full bg-slate-dark text-white flex items-center justify-center text-xs font-mono font-medium overflow-hidden shrink-0">
                    <span>{user.first_name?.[0]}{user.last_name?.[0] || ''}</span>
                    {user.avatar_url ? (
                      <img
                        src={toAssetUrl(user.avatar_url)!}
                        alt={user.first_name}
                        className="absolute inset-0 w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <img
                        src="/avatars/valerie.jpg"
                        alt={user.first_name || 'Valerie'}
                        className="absolute inset-0 w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    )}
                  </div>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#47B881] border-2 border-white dark:border-ink" />
                </button>

                {showUserDropdown && (
                  <div
                    className="absolute top-11 right-0 w-[270px] bg-white dark:bg-[#1A1F22] border border-stone/40 dark:border-stone/20 rounded-2xl shadow-2xl z-50 overflow-hidden animate-scale-up"
                    onMouseEnter={() => handleMouseEnter(setShowUserDropdown, userTimeout)}
                    onMouseLeave={() => handleMouseLeave(setShowUserDropdown, userTimeout)}
                  >
                    {/* Top Header */}
                    <div className="p-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative shrink-0">
                          <div className="w-11 h-11 rounded-full bg-slate-dark text-white flex items-center justify-center text-sm font-serif font-medium overflow-hidden shadow-2xs">
                            {user.avatar_url ? (
                              <img
                                src={toAssetUrl(user.avatar_url)!}
                                alt={user.first_name}
                                className="w-full h-full object-cover"
                                onError={(e) => { e.currentTarget.style.display = 'none'; }}
                              />
                            ) : (
                              <img
                                src="/avatars/valerie.jpg"
                                alt={user.first_name || 'Valerie'}
                                className="w-full h-full object-cover"
                                onError={(e) => { e.currentTarget.style.display = 'none'; }}
                              />
                            )}
                          </div>
                          <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#47B881] border-2 border-white dark:border-[#1A1F22]" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-serif font-semibold text-ink dark:text-off-white truncate">
                            {user.first_name || 'Valerie'} {user.last_name || 'Wilcox'}
                          </div>
                          <div className="text-[9.5px] font-mono text-ink-4 uppercase tracking-widest truncate mt-0.5">
                            {role.toLowerCase() === 'admin' ? 'FOUNDER & MD — SUPER ADMIN' : (role === 'Staff' ? 'NEW JOINER' : role)}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => setShowUserDropdown(false)}
                        className="w-7 h-7 rounded-lg border border-stone/40 dark:border-stone/20 flex items-center justify-center text-ink-4 hover:text-ink dark:hover:text-white transition-colors shrink-0"
                        title="Close"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="border-t border-stone/20 dark:border-stone/10" />

                    {/* Status row */}
                    <div className="px-4 py-3 flex items-center gap-2.5">
                      <span className="w-2 h-2 rounded-full bg-[#47B881] shrink-0" />
                      <span className="font-serif text-sm text-ink dark:text-off-white font-medium">
                        Available
                      </span>
                    </div>

                    <div className="border-t border-stone/20 dark:border-stone/10" />

                    {/* Menu Items with Icons */}
                    <div className="p-2 space-y-0.5 font-serif text-sm">
                      <button
                        onClick={() => {
                          setShowUserDropdown(false);
                          router.push(role === 'Staff' ? '/dashboard/staff/team' : '/dashboard/admin/users');
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-ink dark:text-off-white hover:bg-stone/10 dark:hover:bg-stone/5 rounded-xl transition-colors text-left group cursor-pointer"
                      >
                        <UserIcon className="w-4 h-4 text-[#B5B49E] dark:text-ink-4 group-hover:text-ink dark:group-hover:text-white transition-colors shrink-0" />
                        <span>My Profile</span>
                      </button>

                      <button
                        onClick={() => {
                          setShowUserDropdown(false);
                          setShowSettingsModal(true);
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-ink dark:text-off-white hover:bg-stone/10 dark:hover:bg-stone/5 rounded-xl transition-colors text-left group cursor-pointer"
                      >
                        <Settings className="w-4 h-4 text-[#B5B49E] dark:text-ink-4 group-hover:text-ink dark:group-hover:text-white transition-colors shrink-0" />
                        <span>Settings</span>
                      </button>

                      <button
                        onClick={() => {
                          setShowUserDropdown(false);
                          setShowAppearanceModal(true);
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-ink dark:text-off-white hover:bg-stone/10 dark:hover:bg-stone/5 rounded-xl transition-colors text-left group cursor-pointer"
                      >
                        <Contrast className="w-4 h-4 text-[#B5B49E] dark:text-ink-4 group-hover:text-ink dark:group-hover:text-white transition-colors shrink-0" />
                        <span>Apperance</span>
                      </button>

                      <button
                        onClick={() => {
                          setShowUserDropdown(false);
                          setShowShortcutsModal(true);
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-ink dark:text-off-white hover:bg-stone/10 dark:hover:bg-stone/5 rounded-xl transition-colors text-left group cursor-pointer"
                      >
                        <Command className="w-4 h-4 text-[#B5B49E] dark:text-ink-4 group-hover:text-ink dark:group-hover:text-white transition-colors shrink-0" />
                        <span>Keyboard Shortcuts</span>
                      </button>
                    </div>

                    <div className="border-t border-stone/20 dark:border-stone/10" />

                    {/* Sign Out Row */}
                    <div className="p-2">
                      <button
                        onClick={() => {
                          setShowUserDropdown(false);
                          setShowLogoutConfirmModal(true);
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-[#E05252] hover:bg-[#E05252]/10 rounded-xl transition-colors text-left font-serif text-sm font-medium cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 text-[#E05252] shrink-0" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>
        )}

        <main className={`flex-1 ${isDeliveryPage ? 'overflow-hidden flex flex-col p-0' : 'p-8 overflow-auto'}`}>{children}</main>

        {/* Global Modals Mounted on Shell */}
        <IncomingCallModal />
        <VideoRoomModal />
        <FloatingCallOverlay />
        <SettingsModal
          isOpen={showSettingsModal}
          onClose={() => setShowSettingsModal(false)}
          user={user}
        />

        <AppearanceModal
          isOpen={showAppearanceModal}
          onClose={() => setShowAppearanceModal(false)}
        />

        <ConfirmLogoutModal
          isOpen={showLogoutConfirmModal}
          onClose={() => setShowLogoutConfirmModal(false)}
          onConfirm={() => {
            setShowLogoutConfirmModal(false);
            handleLogout();
          }}
        />

        {/* Global Keyboard Shortcuts Modal */}
        <KeyboardShortcutsModal
          isOpen={showShortcutsModal}
          onClose={() => setShowShortcutsModal(false)}
          onToggleSidebar={() => {
            setShowShortcutsModal(false);
            setIsCollapsed(prev => !prev);
          }}
          onOpenSearch={() => {
            setShowShortcutsModal(false);
            setShowSearchModal(true);
          }}
          onOpenSettings={() => {
            setShowShortcutsModal(false);
            router.push(role === 'Staff' ? '/dashboard/staff/settings' : '/dashboard/admin/settings');
          }}
        />

        {/* Floating Keyboard Shortcut Flash HUD */}
        <KeyboardShortcutHUD hud={showShortcutBadges ? shortcutHUD : null} />
      </div>
    </div>
  );
}
