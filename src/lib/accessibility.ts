// Settings > Accessibility. Works like src/lib/appearance.ts: the preferences are applied as data
// attributes on <html> (globals.css styles them), kept in localStorage for this browser and saved
// to the account. A separate storage key keeps the two pages from overwriting each other.

export const CONTRAST_OPTIONS = ['standard', 'high'] as const;
export type ContrastMode = (typeof CONTRAST_OPTIONS)[number];

export interface AccessibilityPrefs {
  contrast_mode: ContrastMode;
  reduced_motion: boolean;
  shortcut_badges: boolean;
  live_regions: boolean;
}

export const DEFAULT_ACCESSIBILITY: AccessibilityPrefs = {
  contrast_mode: 'standard',
  reduced_motion: false,
  shortcut_badges: true,
  live_regions: false,
};

export const ACCESSIBILITY_STORAGE_KEY = 'kaizen-accessibility';

type RawPrefs = Partial<Record<keyof AccessibilityPrefs, unknown>> | null | undefined;

const bool = (value: unknown, fallback: boolean) => (typeof value === 'boolean' ? value : fallback);

// Accepts anything (server user, parsed localStorage); null from the server means "use the default"
export const normalizeAccessibility = (raw: RawPrefs): AccessibilityPrefs => ({
  contrast_mode: CONTRAST_OPTIONS.includes(raw?.contrast_mode as ContrastMode)
    ? (raw?.contrast_mode as ContrastMode)
    : DEFAULT_ACCESSIBILITY.contrast_mode,
  reduced_motion: bool(raw?.reduced_motion, DEFAULT_ACCESSIBILITY.reduced_motion),
  shortcut_badges: bool(raw?.shortcut_badges, DEFAULT_ACCESSIBILITY.shortcut_badges),
  live_regions: bool(raw?.live_regions, DEFAULT_ACCESSIBILITY.live_regions),
});

const onOff = (value: boolean) => (value ? 'on' : 'off');

export const applyAccessibility = (prefs: AccessibilityPrefs) => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.contrast = prefs.contrast_mode;
  root.dataset.reducedMotion = onOff(prefs.reduced_motion);
  root.dataset.shortcutBadges = onOff(prefs.shortcut_badges);
  root.dataset.liveRegions = onOff(prefs.live_regions);
};

export const readStoredAccessibility = (): AccessibilityPrefs | null => {
  try {
    const raw = localStorage.getItem(ACCESSIBILITY_STORAGE_KEY);
    return raw ? normalizeAccessibility(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
};

export const storeAccessibility = (prefs: AccessibilityPrefs) => {
  try {
    localStorage.setItem(ACCESSIBILITY_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Private mode or storage disabled: the attributes still apply for this page view
  }
};

// Same rules as appearance: the account's choice wins at sign-in (force), otherwise only fills in
// when this browser has no choice of its own yet
export const adoptServerAccessibility = (user: RawPrefs, { force = false } = {}) => {
  if (!force && readStoredAccessibility()) return;
  const prefs = normalizeAccessibility(user);
  storeAccessibility(prefs);
  applyAccessibility(prefs);
};

// Runs in <head> before first paint, so a saved preference never flashes the default (or animates)
export const ACCESSIBILITY_BOOT_SCRIPT = `(function(){try{var p=JSON.parse(localStorage.getItem('${ACCESSIBILITY_STORAGE_KEY}')||'null');if(!p)return;var d=document.documentElement;if(p.contrast_mode)d.dataset.contrast=p.contrast_mode;if(typeof p.reduced_motion==='boolean')d.dataset.reducedMotion=p.reduced_motion?'on':'off';if(typeof p.shortcut_badges==='boolean')d.dataset.shortcutBadges=p.shortcut_badges?'on':'off';if(typeof p.live_regions==='boolean')d.dataset.liveRegions=p.live_regions?'on':'off';}catch(e){}})();`;

// ─── Reading the current preferences (the hook is in useAccessibility.ts) ────

export const parseAccessibilitySnapshot = (value: string): AccessibilityPrefs => {
  const [contrast, reducedMotion, shortcutBadges, liveRegions] = value.split('|');
  const flag = (v: string | undefined) => (v === 'on' ? true : v === 'off' ? false : undefined);
  return normalizeAccessibility({
    contrast_mode: contrast,
    reduced_motion: flag(reducedMotion),
    shortcut_badges: flag(shortcutBadges),
    live_regions: flag(liveRegions),
  });
};

// ─── Reduced Motion for motion started from code ─────────────────────────────

// CSS stops animations and transitions, but scrolls and timers started from JavaScript need to ask
export const isReducedMotion = () =>
  typeof document !== 'undefined' && document.documentElement.dataset.reducedMotion === 'on';

// Use for scrollIntoView / scrollTo: jumps instead of gliding when Reduced Motion is on
export const scrollBehavior = (): ScrollBehavior => (isReducedMotion() ? 'auto' : 'smooth');

// ─── Screen reader announcements ─────────────────────────────────────────────

const liveRegion = (politeness: 'polite' | 'assertive') => {
  const id = `kz-live-${politeness}`;
  let region = document.getElementById(id);
  if (!region) {
    region = document.createElement('div');
    region.id = id;
    region.setAttribute('aria-live', politeness);
    region.setAttribute('aria-atomic', 'true');
    region.setAttribute('role', politeness === 'assertive' ? 'alert' : 'status');
    region.className = 'sr-only';
    document.body.appendChild(region);
  }
  return region;
};

/**
 * Reads a message out to screen readers, when Screen Reader Live Regions is on.
 * Use it for things that change without the user moving focus: toasts, agent status changes.
 */
export const announce = (message: string, politeness: 'polite' | 'assertive' = 'polite') => {
  if (typeof document === 'undefined' || !message.trim()) return;
  if (document.documentElement.dataset.liveRegions !== 'on') return;
  const region = liveRegion(politeness);
  // Clear first so repeating the same message is still announced
  region.textContent = '';
  window.setTimeout(() => {
    region.textContent = message;
  }, 50);
};
