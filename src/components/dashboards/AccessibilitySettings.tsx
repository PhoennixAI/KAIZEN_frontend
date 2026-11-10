'use client';

import api from '@/lib/api';
import { toast } from '@/lib/toast';
import { Toggle } from '@/components/Toggle';
import {
  type AccessibilityPrefs,
  announce,
  applyAccessibility,
  storeAccessibility,
} from '@/lib/accessibility';
import { useAccessibility } from '@/lib/useAccessibility';

type SwitchKey = 'reduced_motion' | 'shortcut_badges' | 'live_regions';

const SWITCHES: { key: SwitchKey; title: string; description: string }[] = [
  { key: 'reduced_motion', title: 'Reduced Motion', description: 'Turn off spring animations and slide transitions.' },
  { key: 'shortcut_badges', title: 'Keyboard Shortcuts Badges', description: 'Show Ctrl K, Ctrl B and tooltips shortcut indicators.' },
  { key: 'live_regions', title: 'Screen Reader Live Regions', description: 'Announce asynchronous toasts and agent status changes.' },
];

const rowClass = 'flex w-full items-center justify-between gap-4 border-b border-stone/50 pb-[5px] last:border-b-0 dark:border-stone/30';
const headingClass = 'font-display font-bold text-[16px] leading-6 text-ink dark:text-off-white';
const descriptionClass = 'font-body text-[12px] leading-4 text-[#6B7477] dark:text-caption-dark';

export function AccessibilitySettings() {
  const prefs = useAccessibility();

  const update = async <K extends keyof AccessibilityPrefs>(key: K, value: AccessibilityPrefs[K], spoken: string) => {
    const next = { ...prefs, [key]: value };
    applyAccessibility(next);
    storeAccessibility(next);
    // Says nothing unless live regions are on, which includes the moment they're switched on
    announce(spoken);
    try {
      await api.put('/users/me', { [key]: value });
    } catch (err) {
      console.error('Failed to save accessibility preference', err);
      toast.error('Not saved to your account', 'The change applies on this device only.');
    }
  };

  const highContrast = prefs.contrast_mode === 'high';

  return (
    <div className="flex flex-col gap-12 p-6 sm:p-12 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex flex-col gap-3">
        <h2 className="font-display font-bold text-[26.667px] leading-8 text-ink dark:text-white">Accessibility</h2>
        <p className="font-body text-[14px] leading-4 text-[#6B7477] dark:text-caption-dark">
          Contrasts, motion, keyboard shortcuts, and screen reader announcements.
        </p>
      </div>

      <section
        aria-label="Accessibility settings"
        className="flex w-full max-w-[800px] flex-col gap-2.5 rounded-xl border border-stone/50 bg-white p-3 dark:border-stone/30 dark:bg-ink-2"
      >
        <div className={rowClass}>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h3 className={headingClass}>Contrast Mode</h3>
            <p className={descriptionClass}>High contrast borders and enhanced typography weights.</p>
          </div>
          <button
            type="button"
            aria-pressed={highContrast}
            aria-label={`Contrast mode: ${highContrast ? 'High' : 'Standard'}. Switch to ${highContrast ? 'standard' : 'high'} contrast`}
            onClick={() => update('contrast_mode', highContrast ? 'standard' : 'high', highContrast ? 'Standard contrast' : 'High contrast')}
            className={`flex w-[65.84px] shrink-0 items-center justify-center rounded-[4.657px] border-[0.539px] px-[8.382px] py-[5.588px] font-mono text-[6.053px] font-medium transition-colors ${
              highContrast
                ? 'border-slate bg-slate text-white'
                : 'border-stone/50 bg-stone/50 text-ink-2 hover:bg-stone/70 dark:border-stone/30 dark:bg-stone/20 dark:text-off-white'
            }`}
          >
            {highContrast ? 'High' : 'Standard'}
          </button>
        </div>

        {SWITCHES.map((item) => (
          <div key={item.key} className={rowClass}>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <h3 className={headingClass}>{item.title}</h3>
              <p className={descriptionClass}>{item.description}</p>
            </div>
            <Toggle
              checked={prefs[item.key]}
              label={item.title}
              onClick={() => update(item.key, !prefs[item.key], `${item.title} ${prefs[item.key] ? 'off' : 'on'}`)}
            />
          </div>
        ))}
      </section>
    </div>
  );
}
