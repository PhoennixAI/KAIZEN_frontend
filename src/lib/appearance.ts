// Settings > Appearance preferences that aren't the colour theme (next-themes owns that).
// Applied as data attributes on <html>; globals.css maps them to CSS variables.

export const ACCENT_OPTIONS = ['slate', 'olive'] as const;
export const TEXT_SIZE_OPTIONS = ['small', 'default', 'large'] as const;
export const DENSITY_OPTIONS = ['comfortable', 'compact'] as const;

export type AccentColor = (typeof ACCENT_OPTIONS)[number];
export type TextSize = (typeof TEXT_SIZE_OPTIONS)[number];
export type Density = (typeof DENSITY_OPTIONS)[number];

export interface AppearancePrefs {
  accent_color: AccentColor;
  text_size: TextSize;
  density: Density;
}

export const DEFAULT_APPEARANCE: AppearancePrefs = {
  accent_color: 'slate',
  text_size: 'default',
  density: 'comfortable',
};

export const APPEARANCE_STORAGE_KEY = 'kaizen-appearance';

const pick = <T extends string>(options: readonly T[], value: unknown, fallback: T): T =>
  options.includes(value as T) ? (value as T) : fallback;

// Accepts anything (server user, parsed localStorage) and returns only valid values
export const normalizeAppearance = (raw: Partial<Record<keyof AppearancePrefs, unknown>> | null | undefined): AppearancePrefs => ({
  accent_color: pick(ACCENT_OPTIONS, raw?.accent_color, DEFAULT_APPEARANCE.accent_color),
  text_size: pick(TEXT_SIZE_OPTIONS, raw?.text_size, DEFAULT_APPEARANCE.text_size),
  density: pick(DENSITY_OPTIONS, raw?.density, DEFAULT_APPEARANCE.density),
});

export const applyAppearance = (prefs: AppearancePrefs) => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.accent = prefs.accent_color;
  root.dataset.textSize = prefs.text_size;
  root.dataset.density = prefs.density;
};

export const readStoredAppearance = (): AppearancePrefs | null => {
  try {
    const raw = localStorage.getItem(APPEARANCE_STORAGE_KEY);
    return raw ? normalizeAppearance(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
};

export const storeAppearance = (prefs: AppearancePrefs) => {
  try {
    localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Private mode or storage disabled: the attributes still apply for this page view
  }
};

// Server preferences win when signing in (force), otherwise only when this browser has no
// local choice yet: the same rules the app uses for the theme
export const adoptServerAppearance = (user: Partial<Record<keyof AppearancePrefs, unknown>>, { force = false } = {}) => {
  if (!force && readStoredAppearance()) return;
  const prefs = normalizeAppearance(user);
  storeAppearance(prefs);
  applyAppearance(prefs);
};

// Runs in <head> before first paint so a saved preference doesn't flash the default
export const APPEARANCE_BOOT_SCRIPT = `(function(){try{var p=JSON.parse(localStorage.getItem('${APPEARANCE_STORAGE_KEY}')||'null');if(!p)return;var d=document.documentElement;if(p.accent_color)d.dataset.accent=p.accent_color;if(p.text_size)d.dataset.textSize=p.text_size;if(p.density)d.dataset.density=p.density;}catch(e){}})();`;
