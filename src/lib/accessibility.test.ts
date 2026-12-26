import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ACCESSIBILITY_BOOT_SCRIPT,
  ACCESSIBILITY_STORAGE_KEY,
  DEFAULT_ACCESSIBILITY,
  adoptServerAccessibility,
  announce,
  applyAccessibility,
  normalizeAccessibility,
  parseAccessibilitySnapshot,
  readStoredAccessibility,
} from './accessibility';

const clearHtml = () => {
  const d = document.documentElement.dataset;
  delete d.contrast;
  delete d.reducedMotion;
  delete d.shortcutBadges;
  delete d.liveRegions;
};

beforeEach(() => {
  localStorage.clear();
  clearHtml();
  document.getElementById('kz-live-polite')?.remove();
  document.getElementById('kz-live-assertive')?.remove();
});
afterEach(() => vi.useRealTimers());

describe('accessibility preferences', () => {
  it('keeps valid values, treats null as the default and keeps false', () => {
    expect(normalizeAccessibility({ contrast_mode: 'extreme', reduced_motion: null, shortcut_badges: false, live_regions: 'yes' })).toEqual({
      contrast_mode: 'standard',
      reduced_motion: false,
      shortcut_badges: false,
      live_regions: false,
    });
    expect(normalizeAccessibility(undefined)).toEqual(DEFAULT_ACCESSIBILITY);
  });

  it('applies preferences as data attributes on <html> and reads them back', () => {
    const prefs = { contrast_mode: 'high' as const, reduced_motion: true, shortcut_badges: false, live_regions: true };
    applyAccessibility(prefs);
    expect(document.documentElement.dataset).toMatchObject({ contrast: 'high', reducedMotion: 'on', shortcutBadges: 'off', liveRegions: 'on' });
    expect(parseAccessibilitySnapshot('high|on|off|on')).toEqual(prefs);
    expect(parseAccessibilitySnapshot('')).toEqual(DEFAULT_ACCESSIBILITY);
  });

  it('adopts server preferences only when nothing is stored locally, unless forced', () => {
    adoptServerAccessibility({ contrast_mode: 'high', reduced_motion: true });
    expect(readStoredAccessibility()).toMatchObject({ contrast_mode: 'high', reduced_motion: true });

    adoptServerAccessibility({ contrast_mode: 'standard' });
    expect(readStoredAccessibility()?.contrast_mode).toBe('high');

    adoptServerAccessibility({ contrast_mode: 'standard' }, { force: true });
    expect(readStoredAccessibility()?.contrast_mode).toBe('standard');
    expect(document.documentElement.dataset.contrast).toBe('standard');
  });

  it('boot script applies stored preferences before the app loads', () => {
    localStorage.setItem(ACCESSIBILITY_STORAGE_KEY, JSON.stringify({ contrast_mode: 'high', reduced_motion: true, shortcut_badges: false, live_regions: false }));
    new Function(ACCESSIBILITY_BOOT_SCRIPT)();
    expect(document.documentElement.dataset).toMatchObject({ contrast: 'high', reducedMotion: 'on', shortcutBadges: 'off', liveRegions: 'off' });
  });
});

describe('announce', () => {
  it('says nothing while live regions are off', () => {
    vi.useFakeTimers();
    announce('Saved');
    vi.runAllTimers();
    expect(document.getElementById('kz-live-polite')).toBeNull();
  });

  it('writes into a polite or assertive live region when they are on', () => {
    vi.useFakeTimers();
    applyAccessibility({ ...DEFAULT_ACCESSIBILITY, live_regions: true });
    announce('Saved');
    announce('Failed', 'assertive');
    vi.runAllTimers();
    const polite = document.getElementById('kz-live-polite');
    const assertive = document.getElementById('kz-live-assertive');
    expect(polite).toHaveAttribute('aria-live', 'polite');
    expect(polite).toHaveTextContent('Saved');
    expect(assertive).toHaveAttribute('aria-live', 'assertive');
    expect(assertive).toHaveTextContent('Failed');
  });
});

describe('scrollBehavior', () => {
  it('glides normally and jumps when Reduced Motion is on', async () => {
    const { scrollBehavior, isReducedMotion } = await import('./accessibility');
    applyAccessibility(DEFAULT_ACCESSIBILITY);
    expect(isReducedMotion()).toBe(false);
    expect(scrollBehavior()).toBe('smooth');
    applyAccessibility({ ...DEFAULT_ACCESSIBILITY, reduced_motion: true });
    expect(isReducedMotion()).toBe(true);
    expect(scrollBehavior()).toBe('auto');
  });
});
