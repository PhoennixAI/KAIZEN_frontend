import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AccessibilitySettings } from './AccessibilitySettings';
import { ACCESSIBILITY_STORAGE_KEY } from '@/lib/accessibility';

const api = vi.hoisted(() => ({ put: vi.fn() }));
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock('@/lib/api', () => ({ default: api }));
vi.mock('@/lib/toast', () => ({ toast }));

beforeEach(() => {
  vi.clearAllMocks();
  api.put.mockResolvedValue({ data: { success: true } });
  localStorage.clear();
  const d = document.documentElement.dataset;
  delete d.contrast;
  delete d.reducedMotion;
  delete d.shortcutBadges;
  delete d.liveRegions;
});

const stored = () => JSON.parse(localStorage.getItem(ACCESSIBILITY_STORAGE_KEY) || 'null');

describe('AccessibilitySettings', () => {
  it('shows the design defaults', () => {
    render(<AccessibilitySettings />);
    expect(screen.getByRole('heading', { name: 'Accessibility' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Contrast mode: Standard/ })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('switch', { name: 'Reduced Motion' })).toHaveAttribute('aria-checked', 'false');
    expect(screen.getByRole('switch', { name: 'Keyboard Shortcuts Badges' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('switch', { name: 'Screen Reader Live Regions' })).toHaveAttribute('aria-checked', 'false');
  });

  it('switches to high contrast, applies it right away and saves it', async () => {
    render(<AccessibilitySettings />);
    await userEvent.click(screen.getByRole('button', { name: /Contrast mode: Standard/ }));
    expect(document.documentElement.dataset.contrast).toBe('high');
    expect(stored().contrast_mode).toBe('high');
    expect(api.put).toHaveBeenCalledWith('/users/me', { contrast_mode: 'high' });
    expect(await screen.findByRole('button', { name: /Contrast mode: High/ })).toHaveTextContent('High');
  });

  it('toggles each switch and saves false as well as true', async () => {
    render(<AccessibilitySettings />);
    await userEvent.click(screen.getByRole('switch', { name: 'Reduced Motion' }));
    expect(document.documentElement.dataset.reducedMotion).toBe('on');
    expect(api.put).toHaveBeenLastCalledWith('/users/me', { reduced_motion: true });

    await userEvent.click(screen.getByRole('switch', { name: 'Keyboard Shortcuts Badges' }));
    expect(document.documentElement.dataset.shortcutBadges).toBe('off');
    expect(api.put).toHaveBeenLastCalledWith('/users/me', { shortcut_badges: false });

    await userEvent.click(screen.getByRole('switch', { name: 'Screen Reader Live Regions' }));
    expect(document.documentElement.dataset.liveRegions).toBe('on');
    expect(stored()).toEqual({ contrast_mode: 'standard', reduced_motion: true, shortcut_badges: false, live_regions: true });
    await waitFor(() => expect(screen.getByRole('switch', { name: 'Screen Reader Live Regions' })).toHaveAttribute('aria-checked', 'true'));
  });

  it('keeps the change on this device when saving to the account fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    api.put.mockRejectedValue(new Error('offline'));
    render(<AccessibilitySettings />);
    await userEvent.click(screen.getByRole('switch', { name: 'Reduced Motion' }));
    expect(document.documentElement.dataset.reducedMotion).toBe('on');
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Not saved to your account', 'The change applies on this device only.'));
  });
});
