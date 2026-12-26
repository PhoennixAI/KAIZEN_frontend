'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { 
  Search, 
  X, 
  Home, 
  Mail, 
  RotateCcw, 
  Package, 
  GitBranch, 
  UserCheck, 
  Briefcase, 
  Users, 
  MessageSquare, 
  FileText, 
  Bot, 
  Compass, 
  Settings, 
  Calendar,
  Sparkles,
  Layers,
  ArrowRight,
  PanelLeft
} from 'lucide-react';

interface ShortcutItem {
  id: string;
  category: 'NAVIGATE' | 'AGENTS' | 'SYSTEM' | 'QUICK ACCESS';
  title: string;
  description?: string;
  icon: React.ComponentType<{ className?: string; size?: number }>;
  keys: string[]; // e.g. ['Ctrl', 'Shift', 'H']
  macKeys: string[]; // e.g. ['⌘', '⇧', 'H']
  action: (router: any, callbacks?: any) => void;
}

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSettings?: () => void;
  onToggleKairos?: () => void;
  onOpenSearch?: () => void;
  onToggleSidebar?: () => void;
}

export function KeyboardShortcutsModal({
  isOpen,
  onClose,
  onOpenSettings,
  onToggleKairos,
  onOpenSearch,
  onToggleSidebar
}: KeyboardShortcutsModalProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState('');
  const [isMac, setIsMac] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const platform = window.navigator?.platform || window.navigator?.userAgent || '';
      setIsMac(/Mac|iPod|iPhone|iPad/.test(platform));
    }
  }, []);

  const isStaffRole = pathname?.startsWith('/dashboard/staff');
  const basePath = isStaffRole ? '/dashboard/staff' : '/dashboard/admin';

  const shortcuts: ShortcutItem[] = useMemo(() => [
    // NAVIGATE
    {
      id: 'home',
      category: 'NAVIGATE',
      title: 'Home',
      icon: Home,
      keys: ['Ctrl', 'Shift', 'H'],
      macKeys: ['⌘', 'Shift', 'H'],
      action: (r) => r.push(basePath)
    },
    {
      id: 'inbox',
      category: 'NAVIGATE',
      title: 'Inbox',
      icon: Mail,
      keys: ['Ctrl', 'Shift', 'I'],
      macKeys: ['⌘', 'Shift', 'I'],
      action: (r) => r.push('/dashboard/admin/inbox')
    },
    {
      id: 'ritual',
      category: 'NAVIGATE',
      title: 'Ritual',
      icon: RotateCcw,
      keys: ['Ctrl', 'Shift', 'R'],
      macKeys: ['⌘', 'Shift', 'R'],
      action: (r) => r.push(isStaffRole ? `${basePath}/calendar` : '/dashboard/admin/ritual')
    },
    {
      id: 'delivery',
      category: 'NAVIGATE',
      title: 'Delivery',
      icon: Package,
      keys: ['Ctrl', 'Shift', 'D'],
      macKeys: ['⌘', 'Shift', 'D'],
      action: (r) => r.push(`${basePath}/onboarding`)
    },
    {
      id: 'pipeline',
      category: 'NAVIGATE',
      title: 'Pipeline',
      icon: GitBranch,
      keys: ['Ctrl', 'Shift', 'P'],
      macKeys: ['⌘', 'Shift', 'P'],
      action: (r) => r.push(`${basePath}/policies`)
    },
    {
      id: 'clients',
      category: 'NAVIGATE',
      title: 'Clients',
      icon: UserCheck,
      keys: ['Ctrl', 'Shift', 'C'],
      macKeys: ['⌘', 'Shift', 'C'],
      action: (r) => r.push(`${basePath}/users?role=client`)
    },
    {
      id: 'partners',
      category: 'NAVIGATE',
      title: 'Partners',
      icon: Briefcase,
      keys: ['Ctrl', 'Shift', 'Alt', 'P'],
      macKeys: ['⌘', 'Shift', '⌥', 'P'],
      action: (r) => r.push(`${basePath}/users?role=partner`)
    },
    {
      id: 'teams',
      category: 'NAVIGATE',
      title: 'Teams',
      icon: Users,
      keys: ['Ctrl', 'Shift', 'U'],
      macKeys: ['⌘', 'Shift', 'U'],
      action: (r) => r.push(`${basePath}/users`)
    },
    {
      id: 'messages',
      category: 'NAVIGATE',
      title: 'Messages',
      icon: MessageSquare,
      keys: ['Ctrl', 'Shift', 'M'],
      macKeys: ['⌘', 'Shift', 'M'],
      action: (r) => r.push(`${basePath}/messages`)
    },
    {
      id: 'documents',
      category: 'NAVIGATE',
      title: 'Documents',
      icon: FileText,
      keys: ['Ctrl', 'Shift', 'D'],
      macKeys: ['⌘', 'Shift', 'D'],
      action: (r) => r.push(isStaffRole ? '/dashboard/staff/policies' : '/dashboard/admin/documents')
    },

    // AGENTS
    {
      id: 'kairos',
      category: 'AGENTS',
      title: 'Kairos',
      icon: Bot,
      keys: ['Ctrl', 'Shift', 'K'],
      macKeys: ['⌘', 'Shift', 'K'],
      action: (r, cb) => {
        if (cb?.onToggleKairos) cb.onToggleKairos();
        else r.push(`${basePath}/kairos`);
      }
    },
    {
      id: 'scout',
      category: 'AGENTS',
      title: 'Scout',
      icon: Compass,
      keys: ['Ctrl', 'Shift', 'S'],
      macKeys: ['⌘', 'Shift', 'S'],
      action: (r, cb) => {
        if (cb?.onOpenSearch) cb.onOpenSearch();
        else r.push(`${basePath}/scout`);
      }
    },

    // SYSTEM
    {
      id: 'search',
      category: 'SYSTEM',
      title: 'Global Search',
      icon: Search,
      keys: ['Ctrl', 'K'],
      macKeys: ['⌘', 'K'],
      action: (_r, cb) => cb?.onOpenSearch?.()
    },
    {
      id: 'sidebar',
      category: 'SYSTEM',
      title: 'Toggle Sidebar',
      icon: PanelLeft,
      keys: ['Ctrl', 'B'],
      macKeys: ['⌘', 'B'],
      action: (_r, cb) => cb?.onToggleSidebar?.()
    },
    {
      id: 'settings',
      category: 'SYSTEM',
      title: 'Settings',
      icon: Settings,
      keys: ['Ctrl', ','],
      macKeys: ['⌘', ','],
      action: (r) => r.push(`${basePath}/settings`)
    },

    // QUICK ACCESS
    {
      id: 'calendar',
      category: 'QUICK ACCESS',
      title: 'Calendar',
      icon: Calendar,
      keys: ['Ctrl', 'Shift', 'L'],
      macKeys: ['⌘', 'Shift', 'L'],
      action: (r) => r.push(`${basePath}/calendar`)
    }
  ], [basePath]);

  // Filter shortcuts
  const filteredShortcuts = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return shortcuts;
    return shortcuts.filter(s => 
      s.title.toLowerCase().includes(q) || 
      s.category.toLowerCase().includes(q) ||
      s.keys.join(' ').toLowerCase().includes(q) ||
      s.macKeys.join(' ').toLowerCase().includes(q)
    );
  }, [shortcuts, searchQuery]);

  const categories = useMemo(() => {
    const cats: ('NAVIGATE' | 'AGENTS' | 'SYSTEM' | 'QUICK ACCESS')[] = ['NAVIGATE', 'AGENTS', 'SYSTEM', 'QUICK ACCESS'];
    return cats.filter(cat => filteredShortcuts.some(s => s.category === cat));
  }, [filteredShortcuts]);

  if (!isOpen) return null;

  const handleItemClick = (item: ShortcutItem) => {
    onClose();
    item.action(router, { onOpenSettings, onToggleKairos, onOpenSearch, onToggleSidebar });
  };

  return (
    <div className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div 
        className="w-full max-w-xl bg-[#FAF9F6] dark:bg-[#1A1F22] border border-stone/50 dark:border-stone/20 rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Search Input Bar (Matching screenshot) */}
        <div className="px-5 py-4 border-b border-stone/30 dark:border-stone/20 flex items-center gap-3 bg-white dark:bg-[#161B1E]">
          <Search size={18} className="text-ink-4 shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Search or jump too..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent font-serif text-sm text-ink dark:text-off-white outline-none placeholder:text-ink-4"
          />
          <div className="flex items-center gap-2">
            <kbd className="px-2 py-0.5 rounded bg-stone/20 dark:bg-stone/30 font-mono text-[10px] text-ink-4 border border-stone/30 dark:border-stone/20">
              ESC
            </kbd>
            <button
              onClick={onClose}
              className="p-1 text-ink-4 hover:text-ink dark:hover:text-white rounded-lg hover:bg-stone/20 transition-colors"
              title="Close"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Scrollable Body (Matching screenshot style & typography) */}
        <div className="p-5 max-h-[65vh] overflow-y-auto space-y-6">
          {categories.length === 0 ? (
            <div className="py-8 text-center text-ink-4 font-mono text-xs">
              No keyboard shortcuts matching &quot;{searchQuery}&quot;
            </div>
          ) : (
            categories.map((cat) => {
              const catItems = filteredShortcuts.filter((s) => s.category === cat);
              return (
                <div key={cat} className="space-y-2">
                  <h3 className="font-mono text-[11px] uppercase tracking-widest text-[#85857F] dark:text-ink-4 font-semibold px-2">
                    {cat}
                  </h3>

                  <div className="space-y-1">
                    {catItems.map((item) => {
                      const IconComponent = item.icon;
                      const activeKeys = isMac ? item.macKeys : item.keys;

                      return (
                        <div
                          key={item.id}
                          onClick={() => handleItemClick(item)}
                          className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-stone/15 dark:hover:bg-stone/10 transition-colors cursor-pointer group"
                        >
                          {/* Left: Icon + Name */}
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="text-[#555] dark:text-stone-400 group-hover:text-ink dark:group-hover:text-white transition-colors">
                              <IconComponent size={18} />
                            </div>
                            <span className="font-serif text-sm text-ink dark:text-off-white font-medium">
                              {item.title}
                            </span>
                          </div>

                          {/* Right: Shortcut Keys Pills (Matching UI Screenshot) */}
                          <div className="flex items-center gap-1.5 shrink-0">
                            {activeKeys.map((k, idx) => (
                              <kbd
                                key={idx}
                                className="min-w-[28px] h-7 px-2 flex items-center justify-center rounded-lg bg-[#ECEBE4] dark:bg-[#252C30] border border-[#DDDCD4] dark:border-stone/30 font-mono text-xs text-[#555] dark:text-stone-300 font-medium shadow-2xs"
                              >
                                {k}
                              </kbd>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer info */}
        <div className="px-5 py-3 border-t border-stone/20 dark:border-stone/15 bg-white/60 dark:bg-[#161B1E] flex items-center justify-between text-xs font-mono text-ink-4">
          <span>Operating System: <strong className="text-ink dark:text-white">{isMac ? 'macOS (⌘ Cmd)' : 'Windows / Linux (Ctrl)'}</strong></span>
          <span>Tip: Press <kbd className="px-1.5 py-0.5 rounded bg-stone/20 border border-stone/30">⌘K</kbd> / <kbd className="px-1.5 py-0.5 rounded bg-stone/20 border border-stone/30">Ctrl+K</kbd> to search</span>
        </div>
      </div>
    </div>
  );
}
