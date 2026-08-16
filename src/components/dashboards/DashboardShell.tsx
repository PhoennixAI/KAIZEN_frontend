'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { Layers, LayoutDashboard, FolderKanban, Users, Settings, Bell, LogOut, Activity, User as UserIcon, UserPlus, FileText, Calendar, Hash, Building2, Compass, Loader2, X } from 'lucide-react';
import { Home01Icon, Task01Icon, LegalDocument01Icon, UserGroup02Icon, Message01Icon, Calendar01Icon, ArrowDown01Icon, HeadsetIcon, Search02Icon } from 'hugeicons-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { User } from './types';
import { useMessagesStore } from '@/store/messagesStore';
import api from '@/lib/api';
import { useSocket } from '@/hooks/useSocket';

export function LoadingScreen() {
  return (
    <div className="min-h-screen bg-off-white dark:bg-ink flex items-center justify-center">
      <div className="font-mono text-sm text-ink-4">LOADING_SYSTEM_DATA...</div>
    </div>
  );
}

const getAvatarUrl = (url?: string | null) => {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const baseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002/api').replace('/api', '');
  return `${baseUrl}${url.startsWith('/') ? '' : '/'}${url}`;
};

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
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showAvatarDrawer, setShowAvatarDrawer] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  
  const [showTeamDropdown, setShowTeamDropdown] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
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
  }>({ users: [], channels: [], policies: [], departments: [], calendars: [], onboarding: [] });
  const [isSearching, setIsSearching] = useState(false);
  const { getTotalUnread, setChannels, setDmUsers, channels, incrementUnreadChannel, incrementUnreadDm } = useMessagesStore();
  const socket = useSocket(user?.id);

  // Fetch initial counts
  useEffect(() => {
    const fetchCounts = async () => {
      if (!user?.permissions?.includes('view_messages')) return;
      try {
        if (channels.length > 0) return;
        const [channelsRes, usersRes] = await Promise.all([
          api.get('/messages/channels'),
          api.get('/messages/users')
        ]);
        setChannels(channelsRes.data.data);
        setDmUsers(usersRes.data.data);
      } catch (err) {
        console.error('Failed to load unread counts', err);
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

  const formattedDate = new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  
  // Calculate dynamic breadcrumb based on URL
  const pathParts = pathname?.split('/').filter(Boolean) || [];
  const currentPageRaw = pathParts.length > 2 ? pathParts[2] : (pathParts.length > 1 ? pathParts[1] : 'Home');
  const currentPage = currentPageRaw.charAt(0).toUpperCase() + currentPageRaw.slice(1);

  const mockTeamMembers = [
    { initials: 'MS', name: 'Mayah Shobooye', role: 'Designer', bg: 'bg-slate' },
    { initials: 'LM', name: 'Lena Marsh', role: 'Developer', bg: 'bg-slate-light' },
    { initials: 'VW', name: 'Valerie Wilcox', role: 'Manager', bg: 'bg-olive-dark' },
    { initials: 'GB', name: 'George B', role: 'Engineer', bg: 'bg-stone' },
    { initials: 'JD', name: 'John Doe', role: 'Support', bg: 'bg-slate-dark' },
    { initials: 'AS', name: 'Alice S', role: 'HR', bg: 'bg-emerald-600' },
  ];

const [openStaffSections, setOpenStaffSections] = useState<Record<string, boolean>>({
    onboarding: true,
    communications: true,
  });

  useEffect(() => {
    if (!pathname) return;
    const token = localStorage.getItem('kaizen_access_token');
    if (!token) return;
    const apiBase = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');
    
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
    if (activeNav && activeNav === itemKey) return true;
    if (!itemHref || itemHref === '#') return false;
    return pathname?.startsWith(itemHref) && (itemHref === '/dashboard/admin' ? pathname === '/dashboard/admin' : true);
  };

  // Role-specific nav items according to Admin_menu_bar.png
  const adminNavGroups = [
    {
      key: 'top',
      items: [
        { icon: <Home01Icon className="w-4 h-4" />, label: 'Home', href: '/dashboard/admin', key: 'overview' },
        { icon: <Message01Icon className="w-4 h-4" />, label: 'Inbox', href: '/dashboard/admin/inbox', key: 'inbox', permission: 'view_inbox', badge: '4' },
        { icon: <Task01Icon className="w-4 h-4" />, label: 'Ritual', href: '/dashboard/admin/ritual', key: 'ritual', permission: 'view_rituals' },
      ],
    },
    {
      key: 'work',
      title: 'WORK',
      collapsible: true,
      items: [
        { icon: <Task01Icon className="w-4 h-4" />, label: 'Delivery', href: '#', key: 'delivery' },
        {
          icon: <FolderKanban className="w-4 h-4" />,
          label: 'Pipeline',
          href: '#',
          key: 'pipeline',
          hasSub: true,
          subItems: [
            { label: 'Boards', href: '#', key: 'pipeline-boards' },
            { label: 'Contact', href: '#', key: 'pipeline-contact' },
            { label: 'Analytics', href: '#', key: 'pipeline-analytics' },
          ],
        },
        { icon: <Calendar01Icon className="w-4 h-4" />, label: 'Calendar', href: '/dashboard/admin/calendar', key: 'calendar', permission: 'view_calendar' },
      ],
    },
    {
      key: 'people',
      title: 'PEOPLE',
      collapsible: true,
      items: [
        { icon: <UserIcon className="w-4 h-4" />, label: 'Clients', href: '#', key: 'clients' },
        { icon: <UserGroup02Icon className="w-4 h-4" />, label: 'Partners', href: '#', key: 'partners' },
        { icon: <Users className="w-4 h-4" />, label: 'Team', href: '/dashboard/admin/users', key: 'team', permission: 'view_team_directory' },
      ],
    },
    {
      key: 'command',
      title: 'Command',
      collapsible: true,
      items: [
        { icon: <Message01Icon className="w-4 h-4" />, label: 'Messages', href: '/dashboard/admin/messages', key: 'messages', permission: 'view_messages', badge: getTotalUnread() > 0 ? String(getTotalUnread()) : undefined },
        { icon: <Activity className="w-4 h-4" />, label: 'Kairos', href: '/dashboard/admin/kairos', key: 'kairos', badge: 'LIVE', badgeType: 'live' },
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
  });

  const [openSubMenus, setOpenSubMenus] = useState<Record<string, boolean>>({
    pipeline: false,
  });

  const defaultNavItems = [
    { icon: <LayoutDashboard className="w-4 h-4" />, label: 'Overview', href: '#', key: 'overview' },
    { icon: <FolderKanban className="w-4 h-4" />, label: 'Projects', href: '#', key: 'projects' },
    { icon: <Users className="w-4 h-4" />, label: 'Team', href: '#', key: 'team' },
    { icon: <Activity className="w-4 h-4" />, label: 'Activity', href: '#', key: 'activity' },
    { icon: <Settings className="w-4 h-4" />, label: 'Settings', href: '#', key: 'settings' },
  ];

  const staffNavGroups = [
    {
      key: 'onboarding',
      title: 'ONBOARDING',
      items: [
        { icon: <Task01Icon className="w-4 h-4" />, label: 'My checklist', href: '#', key: 'checklist' },
        { icon: <LegalDocument01Icon className="w-4 h-4" />, label: 'Policy documents', href: '/dashboard/staff/policies', key: 'policies' },
        { icon: <UserGroup02Icon className="w-4 h-4" />, label: 'Meet the team', href: '/dashboard/staff/team', key: 'team' },
      ],
    },
    {
      key: 'communications',
      title: 'COMMS',
      items: [
        { icon: <Message01Icon className="w-4 h-4" />, label: 'Messages', href: '#', key: 'messages' },
        { icon: <Calendar01Icon className="w-4 h-4" />, label: 'Calender', href: '/dashboard/staff/calendar', key: 'calendar' },
      ],
    },
  ];

  const staffNavItems = [
    { icon: <Home01Icon className="w-4 h-4" />, label: 'Home', href: '/dashboard/staff', key: 'home' },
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
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <ArrowDown01Icon className={`w-4 h-4 transition-transform duration-200 ${isCollapsed ? '-rotate-90' : 'rotate-90'}`} />
          </button>
        </div>

        <div className="mb-3 px-1 shrink-0">
          {isCollapsed ? (
            <div className="flex justify-center py-2 border border-white/20 rounded-xl text-white/50 hover:text-white cursor-pointer" title="Global search">
              <Search02Icon className="w-4 h-4" />
            </div>
          ) : (
            <div className="relative flex items-center">
              <Search02Icon className="w-4 h-4 text-white/50 absolute left-3.5" />
              <input type="text" placeholder="Global search ⌘K" className="w-full bg-white/5 text-white/90 placeholder-white/40 text-xs font-mono py-2 pl-9 pr-3 rounded-xl border border-white/20 outline-none focus:border-white/40 transition-colors" />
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
                                className={`relative flex items-center ${isCollapsed ? 'justify-center' : 'justify-between px-3'} py-2.5 rounded-xl transition-all duration-200 text-sm font-mono group ${
                                  isActive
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
                                  <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full ${
                                    (item as { badgeType?: string }).badgeType === 'live' ? 'bg-[#8EA362]/20 text-[#8EA362] border border-[#8EA362]/40' :
                                    (item as { badgeType?: string }).badgeType === 'idle' ? 'bg-white/10 text-white/50' :
                                    (item as { badgeType?: string }).badgeType === 'q3' ? 'bg-white/5 text-white/30' :
                                    'bg-white/15 text-white'
                                  }`}>
                                    {(item as { badge?: string }).badge}
                                  </span>
                                )}

                                {!isCollapsed && hasSub && (
                                  <ArrowDown01Icon className={`w-3.5 h-3.5 text-white/40 group-hover:text-white ml-auto transition-transform duration-200 ${isSubOpen ? 'rotate-180' : ''}`} />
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
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    title={isCollapsed ? item.label : undefined}
                    className={`relative flex items-center ${isCollapsed ? 'justify-center' : 'gap-3 px-3'} py-2.5 rounded-xl transition-all text-sm font-mono group ${
                      isActive
                        ? 'bg-white/15 text-white font-medium'
                        : 'text-white/70 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {isActive && <span className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-white rounded-r-full" />}
                    {item.icon}
                    {!isCollapsed && <span>{item.label}</span>}
                  </Link>
                );
              })}

              {staffNavGroups.map((group) => {
                const hasActiveChild = group.items.some((item) => isNavItemActive(item.href, item.key));
                const isOpen = openStaffSections[group.key] ?? true;

                if (isCollapsed) {
                  return (
                    <div key={group.key} className="flex flex-col gap-1 my-1 border-t border-white/10 pt-1">
                      {group.items.map((item) => {
                        const isActive = isNavItemActive(item.href, item.key);
                        return (
                          <Link
                            key={item.key}
                            href={item.href}
                            title={item.label}
                            className={`relative flex items-center justify-center py-2.5 rounded-xl transition-colors text-sm font-mono group ${
                              isActive
                                ? 'bg-white/15 text-white'
                                : 'text-white/60 hover:text-white hover:bg-white/10'
                            }`}
                          >
                            {isActive && <span className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-white rounded-r-full" />}
                            {item.icon}
                          </Link>
                        );
                      })}
                    </div>
                  );
                }

                return (
                  <div key={group.key} className="rounded-lg">
                    <button
                      type="button"
                      onClick={() => setOpenStaffSections((prev) => ({ ...prev, [group.key]: !prev[group.key] }))}
                      className={`flex w-full items-center justify-between gap-3 px-3 py-2 rounded-lg transition-colors text-xs font-mono uppercase tracking-widest ${
                        hasActiveChild
                          ? 'text-white'
                          : 'text-white/60 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        {group.title}
                      </span>
                      <ArrowDown01Icon className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {isOpen && (
                      <div className="mt-1 ml-2 space-y-1 border-l border-white/10 pl-2">
                        {group.items.map((item) => {
                          const isActive = isNavItemActive(item.href, item.key);
                          return (
                            <Link
                              key={item.key}
                              href={item.href}
                              className={`relative flex items-center justify-between gap-3 px-3 py-2 rounded-xl transition-colors text-sm font-mono group ${
                                isActive
                                  ? 'bg-white/15 text-white font-medium'
                                  : 'text-white/60 hover:text-white hover:bg-white/10'
                              }`}
                            >
                              {isActive && <span className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-white rounded-r-full" />}
                              <span className="flex items-center gap-3">
                                {item.icon}
                                {item.label}
                              </span>
                              {(item as { badge?: string }).badge ? (
                                <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold text-white">
                                  {(item as { badge?: string }).badge}
                                </span>
                              ) : null}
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
                  className={`relative flex items-center ${isCollapsed ? 'justify-center' : 'gap-3 px-3'} py-2.5 rounded-xl transition-colors text-sm font-mono group ${
                    isActive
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

        {/* Sticky Fixed Bottom Footer Container */}
        <div className="shrink-0 mt-auto pt-3 border-t border-white/10 bg-slate-dark relative">
          {/* Avatar Drawer Pop-up */}
          <>
            {showAvatarDrawer && (
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setShowAvatarDrawer(false)} 
              />
            )}
            <div className={`fixed bottom-[72px] left-4 w-[270px] bg-[#50646A] text-white rounded-[22px] p-5 shadow-2xl border border-white/15 z-50 transform transition-all duration-300 origin-bottom-left ${showAvatarDrawer ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto' : 'opacity-0 translate-y-8 scale-95 pointer-events-none'}`}>
                {/* Avatar Header */}
                <div className="flex items-center gap-3.5 pb-4">
                  <div className="relative shrink-0">
                    <div className="relative w-12 h-12 rounded-full bg-slate-light/30 text-white flex items-center justify-center text-sm font-mono font-medium overflow-hidden border border-white/15 shadow-inner">
                      <span>{user.first_name?.[0]}{user.last_name?.[0] || ''}</span>
                      {user.avatar_url && (
                        <img 
                          src={getAvatarUrl(user.avatar_url)!} 
                          alt={user.first_name} 
                          className="absolute inset-0 w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }} 
                        />
                      )}
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#47B881] border-2 border-[#50646A]" title="Online" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-white font-mono text-base tracking-wide truncate font-medium">
                      {user.first_name} {user.last_name}
                    </div>
                    <div className="text-white/50 font-mono text-[10px] uppercase tracking-[0.15em] mt-1 truncate">
                      {role.toLowerCase() === 'admin' ? 'FOUNDER & MD' : (role === 'Staff' ? 'NEW JOINER' : role)}
                    </div>
                  </div>
                </div>

                <div className="border-t border-white/15 my-1" />

                {/* Menu Items */}
                <div className="space-y-1 py-2">
                  <Link
                    href={role === 'Staff' ? "/dashboard/staff" : "/dashboard/admin"}
                    onClick={() => setShowAvatarDrawer(false)}
                    className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-white/10 transition-colors group text-white/90 hover:text-white"
                  >
                    <div className="flex items-center gap-3.5 pr-2">
                      <UserIcon className="w-5 h-5 text-white/80 shrink-0" />
                      <span className="font-mono text-sm tracking-wide leading-tight">View profile</span>
                    </div>
                    <span className="w-6 h-6 rounded-full bg-white/15 text-white/90 text-xs font-mono flex items-center justify-center shrink-0 shadow-2xs">4</span>
                  </Link>

                  <Link
                    href="#"
                    onClick={() => setShowAvatarDrawer(false)}
                    className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-white/10 transition-colors group text-white/90 hover:text-white"
                  >
                    <div className="flex items-center gap-3.5 pr-2">
                      <Message01Icon className="w-5 h-5 text-white/80 shrink-0" />
                      <span className="font-mono text-sm tracking-wide leading-tight">Workspace setting</span>
                    </div>
                    <span className="w-6 h-6 rounded-full bg-white/15 text-white/90 text-xs font-mono flex items-center justify-center shrink-0 shadow-2xs">4</span>
                  </Link>

                  <Link
                    href="#"
                    onClick={() => setShowAvatarDrawer(false)}
                    className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-white/10 transition-colors group text-white/90 hover:text-white"
                  >
                    <div className="flex items-center gap-3.5 pr-2">
                      <Message01Icon className="w-5 h-5 text-white/80 shrink-0" />
                      <span className="font-mono text-sm tracking-wide leading-tight">Notification Preferences</span>
                    </div>
                    <span className="w-6 h-6 rounded-full bg-white/15 text-white/90 text-xs font-mono flex items-center justify-center shrink-0 shadow-2xs">4</span>
                  </Link>

                  <Link
                    href={role === 'Staff' ? "#" : "/dashboard/admin/onboarding"}
                    onClick={() => setShowAvatarDrawer(false)}
                    className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-white/10 transition-colors group text-white/90 hover:text-white"
                  >
                    <div className="flex items-center gap-3.5 pr-2">
                      <UserPlus className="w-5 h-5 text-white/80 shrink-0" />
                      <span className="font-mono text-sm tracking-wide leading-tight">Invite a teammate</span>
                    </div>
                    <span className="w-6 h-6 rounded-full bg-white/15 text-white/90 text-xs font-mono flex items-center justify-center shrink-0 shadow-2xs">4</span>
                  </Link>

                  <Link
                    href="#"
                    onClick={() => setShowAvatarDrawer(false)}
                    className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-white/10 transition-colors group text-white/90 hover:text-white"
                  >
                    <div className="flex items-center gap-3.5 pr-2">
                      <Message01Icon className="w-5 h-5 text-white/80 shrink-0" />
                      <span className="font-mono text-sm tracking-wide leading-tight">Help & support</span>
                    </div>
                    <span className="w-6 h-6 rounded-full bg-white/15 text-white/90 text-xs font-mono flex items-center justify-center shrink-0 shadow-2xs">4</span>
                  </Link>
                </div>

                <div className="border-t border-white/15 my-1" />

                <div className="pt-2">
                  <button
                    onClick={() => {
                      setShowAvatarDrawer(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-white/10 transition-colors group text-white/90 hover:text-white"
                  >
                    <div className="flex items-center gap-3.5 pr-2">
                      <LogOut className="w-5 h-5 text-white/80 shrink-0" />
                      <span className="font-mono text-sm tracking-wide leading-tight">Sign out</span>
                    </div>
                   </button>
                </div>
              </div>
            </>

          {role === 'Staff' && (
            <div className="mb-2">
              <Link
                href="#"
                title={isCollapsed ? "Support" : undefined}
                className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3 px-3'} py-2 rounded-lg transition-colors text-sm font-mono text-white/60 hover:text-white hover:bg-white/10`}
              >
                <HeadsetIcon className="w-4 h-4" />
                {!isCollapsed && <span>Support</span>}
              </Link>
            </div>
          )}

          <div 
            onClick={() => setShowAvatarDrawer(!showAvatarDrawer)}
            className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between px-3'} py-2 mt-1 rounded-xl hover:bg-white/10 cursor-pointer transition-colors select-none -mx-1`}
            title="User Settings & Menu"
          >
            <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'} min-w-0`}>
              <div className="relative shrink-0">
                <div className="relative w-8 h-8 rounded-full bg-slate-light/20 text-white flex items-center justify-center text-xs font-mono font-medium overflow-hidden border border-white/10" title={`${user.first_name} ${user.last_name}`}>
                  <span>{user.first_name?.[0]}{user.last_name?.[0] || ''}</span>
                  {user.avatar_url && (
                    <img 
                      src={getAvatarUrl(user.avatar_url)!} 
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
                  <div className="text-white text-sm font-medium truncate">{user.first_name} {user.last_name}</div>
                  <div className="text-white/40 text-[10px] font-mono truncate uppercase tracking-widest">{role === 'Staff' ? 'NEW JOINER' : role}</div>
                </div>
              )}
            </div>

            {!isCollapsed && (
              <ArrowDown01Icon className={`w-4 h-4 text-white/40 hover:text-white transition-transform duration-200 ${showAvatarDrawer ? '' : 'rotate-180'}`} />
            )}
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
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
            <span className="font-semibold text-ink dark:text-white tracking-wide">KAIZEN <span className="text-olive">OS</span></span>
            <span className="text-stone font-medium hidden sm:inline">/</span>
            <span className="text-ink-2 dark:text-slate-light font-medium hidden sm:inline">Home</span>
            <span className="text-stone font-medium hidden sm:inline">/</span>
            <span className="text-ink-2 dark:text-slate-light font-medium hidden sm:inline">{currentPage}</span>
            <span className="text-stone font-medium hidden lg:inline">/</span>
            <span className="text-ink-4 hidden lg:inline">{formattedDate}</span>
          </div>

          <div className="flex items-center gap-4 ml-auto">
            {/* Team avatar stack */}
            <div 
              className="relative" 
              onMouseEnter={() => handleMouseEnter(setShowTeamDropdown, teamTimeout)} 
              onMouseLeave={() => handleMouseLeave(setShowTeamDropdown, teamTimeout)}
            >
              <button className="hidden sm:flex items-center -space-x-2 focus:outline-none">
                {mockTeamMembers.slice(0, 3).map((member, i) => (
                  <div key={i} className={`w-7 h-7 rounded-full ${member.bg} border-2 border-white dark:border-ink overflow-hidden text-[10px] text-white flex items-center justify-center font-mono font-medium`} title={member.name}>{member.initials}</div>
                ))}
                <div className="w-7 h-7 rounded-full bg-stone border-2 border-white dark:border-ink text-[9px] text-ink-2 flex items-center justify-center font-mono font-bold">+{mockTeamMembers.length - 3}</div>
              </button>
              
              {showTeamDropdown && (
                <div 
                  className="absolute top-10 right-0 w-64 bg-white dark:bg-[#1A1F22] border border-stone/40 dark:border-stone/20 rounded-xl shadow-xl z-50 overflow-hidden"
                  onMouseEnter={() => handleMouseEnter(setShowTeamDropdown, teamTimeout)}
                  onMouseLeave={() => handleMouseLeave(setShowTeamDropdown, teamTimeout)}
                >
                  <div className="p-3 border-b border-stone/30 dark:border-stone/20">
                    <span className="font-mono text-xs uppercase tracking-widest text-ink-4 font-semibold">Team ({mockTeamMembers.length})</span>
                  </div>
                  <div className="p-2 space-y-1">
                    {mockTeamMembers.map((member, i) => (
                      <div key={i} className="flex items-center gap-3 p-2 hover:bg-stone/10 dark:hover:bg-stone/5 rounded-lg transition-colors cursor-pointer" onClick={() => { setShowTeamDropdown(false); router.push(role === 'Staff' ? '/dashboard/staff/team' : '/dashboard/admin/users'); }}>
                        <div className={`w-8 h-8 rounded-full ${member.bg} text-white flex items-center justify-center text-[10px] font-mono font-medium shrink-0`}>{member.initials}</div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold text-ink dark:text-off-white truncate">{member.name}</div>
                          <div className="text-[10px] font-mono text-ink-4 uppercase tracking-widest truncate">{member.role}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="p-2 border-t border-stone/30 dark:border-stone/20">
                    <button onClick={() => { setShowTeamDropdown(false); router.push(role === 'Staff' ? '/dashboard/staff/team' : '/dashboard/admin/users'); }} className="w-full py-1.5 text-xs font-mono font-medium text-olive hover:text-olive-dark transition-colors">See all members</button>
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
                <>
                  {/* Backdrop for click outside */}
                  <div className="fixed inset-0 z-40" onClick={() => setShowSearchModal(false)} />
                  
                  <div className="absolute top-11 right-0 w-[340px] sm:w-[460px] bg-white dark:bg-[#1A1F22] border border-stone/40 dark:border-stone/20 rounded-2xl shadow-2xl z-50 flex flex-col max-h-[75vh] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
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
                                        className="p-2 hover:bg-stone/10 dark:hover:bg-stone/5 rounded-xl cursor-pointer flex items-center justify-between gap-3 transition-colors" 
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
                                                src={getAvatarUrl(u.avatar_url)!} 
                                                alt={u.first_name} 
                                                className="absolute inset-0 w-full h-full object-cover"
                                                onError={(e) => {
                                                  e.currentTarget.style.display = 'none';
                                                }} 
                                              />
                                            )}
                                          </div>
                                          <div className="min-w-0">
                                            <div className="text-xs font-semibold text-ink dark:text-off-white truncate">{u.first_name} {u.last_name}</div>
                                            <div className="text-[10px] font-mono text-ink-4 truncate">{u.job_title || u.email}</div>
                                          </div>
                                        </div>
                                        {u.department && (
                                          <span className="text-[9px] font-mono px-1.5 py-0.5 bg-stone/20 dark:bg-stone/10 text-ink-3 dark:text-slate-light rounded shrink-0">
                                            {u.department}
                                          </span>
                                        )}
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
                                        className="p-2 hover:bg-stone/10 dark:hover:bg-stone/5 rounded-xl cursor-pointer transition-colors" 
                                        onClick={() => { 
                                          setShowSearchModal(false); 
                                          setSearchQuery('');
                                          router.push('/dashboard/admin/messages'); 
                                        }}
                                      >
                                        <div className="text-xs font-semibold text-ink dark:text-off-white flex items-center gap-1">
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
                            </div>
                          );
                        })()
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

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
              <button className="relative focus:outline-none">
                <div className="relative w-8 h-8 rounded-full bg-slate-dark text-white flex items-center justify-center text-xs font-mono font-medium overflow-hidden shrink-0">
                  <span>{user.first_name?.[0]}{user.last_name?.[0] || ''}</span>
                  {user.avatar_url && (
                    <img 
                      src={getAvatarUrl(user.avatar_url)!} 
                      alt={user.first_name} 
                      className="absolute inset-0 w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }} 
                    />
                  )}
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-ink" />
              </button>
              
              {showUserDropdown && (
                <div 
                  className="absolute top-12 right-0 w-56 bg-white dark:bg-[#1A1F22] border border-stone/40 dark:border-stone/20 rounded-xl shadow-xl z-50 overflow-hidden"
                  onMouseEnter={() => handleMouseEnter(setShowUserDropdown, userTimeout)}
                  onMouseLeave={() => handleMouseLeave(setShowUserDropdown, userTimeout)}
                >
                  <div className="p-3 border-b border-stone/30 dark:border-stone/20">
                    <div className="text-sm font-semibold text-ink dark:text-off-white">{user.first_name} {user.last_name}</div>
                    <div className="text-xs text-ink-4 truncate">{user.email}</div>
                  </div>
                  <div className="p-2 space-y-1 border-b border-stone/30 dark:border-stone/20">
                    <button className="w-full text-left px-3 py-2 text-sm text-ink dark:text-off-white hover:bg-stone/10 dark:hover:bg-stone/5 rounded-lg transition-colors" onClick={() => { setShowUserDropdown(false); router.push(role === 'Staff' ? '/dashboard/staff/team' : '/dashboard/admin/users'); }}>Profile</button>
                    <button onClick={() => { setShowUserDropdown(false); router.push('/dashboard/admin/messages'); }} className="w-full text-left px-3 py-2 text-sm text-ink dark:text-off-white hover:bg-stone/10 dark:hover:bg-stone/5 rounded-lg transition-colors">Messages</button>
                    <div className="w-full flex items-center justify-between px-3 py-2 text-sm text-ink dark:text-off-white hover:bg-stone/10 dark:hover:bg-stone/5 rounded-lg transition-colors">
                      <span>Appearance</span>
                      <div onClick={(e) => e.stopPropagation()}><ThemeToggle className="!w-6 !h-6" /></div>
                    </div>
                    <button onClick={() => { setShowUserDropdown(false); router.push('/dashboard/admin/settings'); }} className="w-full text-left px-3 py-2 text-sm text-ink dark:text-off-white hover:bg-stone/10 dark:hover:bg-stone/5 rounded-lg transition-colors">Settings</button>
                  </div>
                  <div className="p-2">
                    <button onClick={handleLogout} className="w-full text-left px-3 py-2 text-sm text-red-500 hover:bg-red-500/10 rounded-lg transition-colors">Log out</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-8 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
