import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useKeyboardShortcuts } from './useKeyboardShortcuts';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => '/dashboard/admin' }));

const press = (init: KeyboardEventInit, target: EventTarget = window) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }));

beforeEach(() => {
  // jsdom reports a non-Mac platform, so the modifier is Ctrl
  document.body.innerHTML = '';
});

describe('Ctrl+B / Cmd+B', () => {
  it('toggles the sidebar and flashes the shortcut badge', () => {
    const onToggleSidebar = vi.fn();
    const onTriggerHUD = vi.fn();
    renderHook(() => useKeyboardShortcuts({ onToggleSidebar, onTriggerHUD }));
    press({ key: 'b', ctrlKey: true });
    expect(onToggleSidebar).toHaveBeenCalledTimes(1);
    expect(onTriggerHUD).toHaveBeenCalledWith({ keys: ['Ctrl', 'B'], title: 'Toggle Sidebar' });
  });

  it('leaves Ctrl+B alone while typing, so it still means bold', () => {
    const onToggleSidebar = vi.fn();
    renderHook(() => useKeyboardShortcuts({ onToggleSidebar }));
    const input = document.createElement('textarea');
    document.body.appendChild(input);
    press({ key: 'b', ctrlKey: true }, input);
    expect(onToggleSidebar).not.toHaveBeenCalled();
  });

  it('ignores B without the modifier, or with Shift', () => {
    const onToggleSidebar = vi.fn();
    renderHook(() => useKeyboardShortcuts({ onToggleSidebar }));
    press({ key: 'b' });
    press({ key: 'b', ctrlKey: true, shiftKey: true });
    expect(onToggleSidebar).not.toHaveBeenCalled();
  });

  it('still opens search with Ctrl+K', () => {
    const onOpenSearch = vi.fn();
    const onTriggerHUD = vi.fn();
    renderHook(() => useKeyboardShortcuts({ onOpenSearch, onTriggerHUD }));
    press({ key: 'k', ctrlKey: true });
    expect(onOpenSearch).toHaveBeenCalled();
    expect(onTriggerHUD).toHaveBeenCalledWith({ keys: ['Ctrl', 'K'], title: 'Global Search' });
  });
});
