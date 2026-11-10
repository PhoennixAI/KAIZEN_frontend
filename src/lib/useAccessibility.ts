'use client';

// Kept apart from accessibility.ts so the root layout (a Server Component) can import the boot
// script from there without pulling in a React hook.
import { useSyncExternalStore } from 'react';
import { type AccessibilityPrefs, parseAccessibilitySnapshot } from './accessibility';

const WATCHED = ['data-contrast', 'data-reduced-motion', 'data-shortcut-badges', 'data-live-regions'];

const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: WATCHED });
  return () => observer.disconnect();
};

const snapshot = () => {
  const { contrast, reducedMotion, shortcutBadges, liveRegions } = document.documentElement.dataset;
  return `${contrast ?? ''}|${reducedMotion ?? ''}|${shortcutBadges ?? ''}|${liveRegions ?? ''}`;
};

// The preferences currently in effect. Defaults during server render and hydration.
export const useAccessibility = (): AccessibilityPrefs =>
  parseAccessibilitySnapshot(useSyncExternalStore(subscribe, snapshot, () => ''));
