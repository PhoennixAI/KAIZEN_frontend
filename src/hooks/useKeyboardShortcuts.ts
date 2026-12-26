'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { ShortcutHUDData } from '@/components/dashboards/KeyboardShortcutHUD';

interface KeyboardShortcutsOptions {
  onOpenShortcuts?: () => void;
  onOpenSettings?: () => void;
  onOpenSearch?: () => void;
  onToggleKairos?: () => void;
  onToggleSidebar?: () => void;
  onCloseModals?: () => void;
  onTriggerHUD?: (hud: ShortcutHUDData) => void;
}

export function useKeyboardShortcuts({
  onOpenShortcuts,
  onOpenSettings,
  onOpenSearch,
  onToggleKairos,
  onToggleSidebar,
  onCloseModals,
  onTriggerHUD
}: KeyboardShortcutsOptions = {}) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMac = /Mac|iPod|iPhone|iPad/.test(window.navigator?.platform || window.navigator?.userAgent || '');
      const modifierKey = isMac ? e.metaKey : e.ctrlKey;
      const modLabel = isMac ? '⌘' : 'Ctrl';
      const key = e.key.toLowerCase();

      // Determine active role base path
      const isStaff = pathname?.startsWith('/dashboard/staff');
      const basePath = isStaff ? '/dashboard/staff' : '/dashboard/admin';

      // Check if user is typing in an input/textarea/editable element
      const target = e.target as HTMLElement | null;
      const isEditing = target && (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable
      );

      // Helper to flash HUD
      const flash = (keys: string[], title: string) => {
        if (onTriggerHUD) {
          onTriggerHUD({ keys, title });
        }
      };

      // 1. ESC closes open modals
      if (key === 'escape') {
        if (onCloseModals) onCloseModals();
        return;
      }

      // 2. Global Search: Cmd+K / Ctrl+K
      if (modifierKey && key === 'k' && !e.shiftKey) {
        e.preventDefault();
        e.stopPropagation();
        flash([modLabel, 'K'], 'Global Search');
        if (onOpenSearch) onOpenSearch();
        return;
      }

      // 3. Open Keyboard Shortcuts Modal: Cmd+/ or Ctrl+/ or ? (when not typing)
      if ((modifierKey && key === '/') || (!isEditing && e.shiftKey && key === '?')) {
        e.preventDefault();
        flash([modLabel, '/'], 'Keyboard Shortcuts');
        if (onOpenShortcuts) onOpenShortcuts();
        return;
      }

      // 4. Open Settings: Cmd+, or Ctrl+,
      if (modifierKey && key === ',') {
        e.preventDefault();
        flash([modLabel, ','], 'Settings');
        if (onOpenSettings) onOpenSettings();
        else router.push(`${basePath}/settings`);
        return;
      }

      // Avoid executing navigation shortcuts while actively typing in text fields
      if (isEditing) return;

      // Collapse / expand the sidebar: Cmd+B / Ctrl+B (after the typing check, so it stays "bold" in editors)
      if (modifierKey && !e.shiftKey && !e.altKey && key === 'b' && onToggleSidebar) {
        e.preventDefault();
        flash([modLabel, 'B'], 'Toggle Sidebar');
        onToggleSidebar();
        return;
      }

      // Safe alternative for Teams: Cmd+Option+T / Ctrl+Alt+T
      if (modifierKey && e.altKey && key === 't') {
        e.preventDefault();
        e.stopPropagation();
        flash([modLabel, '⌥', 'T'], 'Teams');
        router.push(`${basePath}/users`);
        return;
      }

      // 5. Navigate with Ctrl+Shift / Cmd+Shift combinations
      if (modifierKey && e.shiftKey) {
        switch (key) {
          case 'h': // Home
            e.preventDefault();
            flash([modLabel, 'Shift', 'H'], 'Home');
            router.push(basePath);
            break;
          case 'i': // Inbox
            e.preventDefault();
            flash([modLabel, 'Shift', 'I'], 'Inbox');
            router.push('/dashboard/admin/inbox');
            break;
          case 'r': // Rituals
            e.preventDefault();
            flash([modLabel, 'Shift', 'R'], 'Ritual');
            router.push(isStaff ? `${basePath}/calendar` : '/dashboard/admin/ritual');
            break;
          case 'd': // Documents
            e.preventDefault();
            flash([modLabel, 'Shift', 'D'], 'Documents');
            router.push(isStaff ? '/dashboard/staff/policies' : '/dashboard/admin/documents');
            break;
          case 'p': // Pipeline / Policies
            e.preventDefault();
            flash([modLabel, 'Shift', 'P'], 'Pipeline');
            router.push(`${basePath}/policies`);
            break;
          case 'c': // Clients (Filter by client role)
            e.preventDefault();
            flash([modLabel, 'Shift', 'C'], 'Clients');
            router.push(`${basePath}/users?role=client`);
            break;
          case 't': // Teams
            e.preventDefault();
            e.stopPropagation();
            flash([modLabel, 'Shift', 'T'], 'Teams');
            router.push(`${basePath}/users`);
            break;
          case 'u': // Teams / Team Directory (Safe browser alternative for Cmd+Shift+T)
            e.preventDefault();
            e.stopPropagation();
            flash([modLabel, 'Shift', 'U'], 'Team Directory');
            router.push(`${basePath}/users`);
            break;
          case 'm': // Messages
            e.preventDefault();
            flash([modLabel, 'Shift', 'M'], 'Messages');
            router.push(`${basePath}/messages`);
            break;
          case 'k': // Kairos Agent
            e.preventDefault();
            flash([modLabel, 'Shift', 'K'], 'Kairos');
            if (onToggleKairos) onToggleKairos();
            else router.push(`${basePath}/kairos`);
            break;
          case 's': // Scout / Search Agent
            e.preventDefault();
            flash([modLabel, 'Shift', 'S'], 'Scout');
            if (onOpenSearch) onOpenSearch();
            break;
          case 'l': // Calendar Quick Access
            e.preventDefault();
            flash([modLabel, 'Shift', 'L'], 'Calendar');
            router.push(`${basePath}/calendar`);
            break;
          default:
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [router, pathname, onOpenShortcuts, onOpenSettings, onOpenSearch, onToggleKairos, onToggleSidebar, onCloseModals, onTriggerHUD]);
}
