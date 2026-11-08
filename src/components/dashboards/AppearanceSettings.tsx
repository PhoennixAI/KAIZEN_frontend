'use client';

import { useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import { Eye } from 'lucide-react';
import api from '@/lib/api';
import { toast } from '@/lib/toast';
import {
  type AppearancePrefs,
  DEFAULT_APPEARANCE,
  applyAppearance,
  normalizeAppearance,
  storeAppearance,
} from '@/lib/appearance';

type ThemeChoice = 'light' | 'dark' | 'system';

const THEME_OPTIONS: { value: ThemeChoice; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];
const ACCENTS: { value: AppearancePrefs['accent_color']; label: string; swatch: string }[] = [
  { value: 'slate', label: 'Slate', swatch: 'bg-[#556970]' },
  { value: 'olive', label: 'Olive', swatch: 'bg-[#ABA944]' },
];
const TEXT_SIZES: { value: AppearancePrefs['text_size']; label: string }[] = [
  { value: 'small', label: 'Small' },
  { value: 'default', label: 'Default' },
  { value: 'large', label: 'Large' },
];
const DENSITIES: { value: AppearancePrefs['density']; label: string }[] = [
  { value: 'comfortable', label: 'Comfortable' },
  { value: 'compact', label: 'Compact' },
];

// The current preferences live on <html> (set before paint by the boot script), so read them from there
const subscribeToHtml = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-accent', 'data-text-size', 'data-density'] });
  return () => observer.disconnect();
};
const htmlSnapshot = () => {
  const { accent, textSize, density } = document.documentElement.dataset;
  return `${accent ?? ''}|${textSize ?? ''}|${density ?? ''}`;
};
const noSubscribe = () => () => {};

const fieldLabelClass = 'font-display text-[14px] leading-6 text-ink dark:text-off-white';

function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T | undefined;
  onChange: (value: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex h-12 w-fit items-center rounded-[7.385px] bg-white p-[3px] dark:bg-ink-2">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={`flex h-full items-center justify-center rounded-[3.692px] px-[18.462px] font-mono text-[18px] leading-none tracking-[-0.18px] transition-colors ${
              selected
                ? 'bg-olive text-white drop-shadow-[0_12px_15px_rgba(0,0,0,0.12)]'
                : 'text-[#6B7477] hover:text-ink dark:text-caption-dark dark:hover:text-off-white'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function AppearanceSettings() {
  const { theme, setTheme } = useTheme();
  // false during server render and hydration, so selections only show once the browser values are known
  const mounted = useSyncExternalStore(noSubscribe, () => true, () => false);
  const snapshot = useSyncExternalStore(subscribeToHtml, htmlSnapshot, () => '');
  const [accent_color, text_size, density] = snapshot.split('|');
  const prefs = mounted ? normalizeAppearance({ accent_color, text_size, density }) : DEFAULT_APPEARANCE;

  const save = async (body: Record<string, string>) => {
    try {
      await api.put('/users/me', body);
    } catch (err) {
      console.error('Failed to save appearance preference', err);
      toast.error('Not saved to your account', 'The change applies on this device only.');
    }
  };

  const handleTheme = (next: ThemeChoice) => {
    setTheme(next);
    save({ theme_preference: next });
  };

  const updatePref = <K extends keyof AppearancePrefs>(key: K, value: AppearancePrefs[K]) => {
    const next = { ...prefs, [key]: value };
    applyAppearance(next);
    storeAppearance(next);
    save({ [key]: value });
  };

  const currentTheme = mounted ? (THEME_OPTIONS.some((o) => o.value === theme) ? (theme as ThemeChoice) : undefined) : undefined;
  const textSizeLabel = TEXT_SIZES.find((o) => o.value === prefs.text_size)?.label.toLowerCase();
  const densityLabel = DENSITIES.find((o) => o.value === prefs.density)?.label.toLowerCase();

  return (
    <div className="flex flex-col gap-12 p-6 sm:p-12 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex flex-col gap-3">
        <h2 className="font-display font-bold text-[26.667px] leading-8 text-ink dark:text-white">Appearance &amp; Theme</h2>
        <p className="font-body text-[14px] leading-4 text-[#6B7477] dark:text-caption-dark">Customize the interface theme, accent colour, text scaling and density.</p>
      </div>

      <div className="flex max-w-[800px] flex-col gap-8">
        <div className="flex flex-col gap-2">
          <p className={fieldLabelClass}>Interface Theme</p>
          <SegmentedControl label="Interface theme" options={THEME_OPTIONS} value={currentTheme} onChange={handleTheme} />
        </div>

        <div className="flex flex-col gap-2">
          <p className={fieldLabelClass}>Accent Palette</p>
          <div role="radiogroup" aria-label="Accent palette" className="flex items-center gap-6">
            {ACCENTS.map((accent) => {
              const selected = accent.value === prefs.accent_color;
              return (
                <button
                  key={accent.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={accent.label}
                  onClick={() => updatePref('accent_color', accent.value)}
                  className={`flex size-12 items-center justify-center rounded-lg ${accent.swatch} transition-transform hover:scale-105`}
                >
                  {selected && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src="/icons/settings/tick-01.svg" alt="" width={20.19} height={20.19} />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <p className={fieldLabelClass}>Text size scaling</p>
          <SegmentedControl label="Text size" options={TEXT_SIZES} value={mounted ? prefs.text_size : undefined} onChange={(v) => updatePref('text_size', v)} />
        </div>

        <div className="flex flex-col gap-2">
          <p className={fieldLabelClass}>Workspace Density</p>
          <SegmentedControl label="Workspace density" options={DENSITIES} value={mounted ? prefs.density : undefined} onChange={(v) => updatePref('density', v)} />
        </div>

        {/* Live Preview: sample content that re-renders with the current settings */}
        <div className="flex flex-col gap-2">
          <p className={`flex items-center gap-1.5 ${fieldLabelClass}`}>
            Live Visual Preview
            <Eye className="size-3.5 text-[#6B7477] dark:text-caption-dark" aria-hidden="true" />
          </p>
          <div className="flex w-full flex-col gap-3 rounded-xl border border-stone/50 bg-white p-3 dark:bg-ink-2" aria-label="Live preview">
            <div className="flex w-full items-center gap-3">
              <p className="flex-1 font-display font-bold text-[16px] leading-6 text-ink dark:text-off-white">Sprint 14 Mobile Navigation &amp; Agent Terminal</p>
              <span className="flex h-[19.016px] items-center rounded-[3.901px] bg-stone/50 px-[4.876px] font-mono text-[7.674px] leading-[1.55] tracking-[0.0767px] text-[#6B7477] dark:bg-stone/20 dark:text-off-white">
                In Progress
              </span>
            </div>
            <p className="font-body text-[12px] leading-4 text-[#6B7477] dark:text-caption-dark">
              This live preview showcases how typography, line height, paddings, and data grids visually scale across Kaizen OS based on your selected text
              size ({textSizeLabel}) and density ({densityLabel}).
            </p>
            <div className="flex w-full gap-3">
              {[
                { label: 'Task Score', value: '18 / 24', color: 'text-ink-2 dark:text-off-white' },
                { label: 'Velocity', value: '+14% Target', color: 'text-[#47B881] dark:text-success-bright' },
                { label: 'Authority', value: '82% Autonomous', color: 'text-[#ABA944] dark:text-olive-bright' },
              ].map((metric) => (
                <div key={metric.label} className="flex min-w-0 flex-1 flex-col gap-1 rounded-[6.4px] border-[0.8px] border-stone bg-stone/30 p-2 font-body dark:border-stone/30 dark:bg-stone/10">
                  <p className="text-[10px] leading-[19.2px] text-[#A0A9AB] dark:text-caption-dark">{metric.label}</p>
                  <p className={`text-[12px] font-bold leading-4 ${metric.color}`}>{metric.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
