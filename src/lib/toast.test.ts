import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('sweetalert2', () => ({ default: {} }));
vi.mock('sweetalert2-react-content', () => ({ default: () => ({ fire: vi.fn(() => Promise.resolve({})) }) }));

import { toast } from './toast';
import { DEFAULT_ACCESSIBILITY, applyAccessibility } from './accessibility';

const text = (politeness: string) => document.getElementById(`kz-live-${politeness}`)?.textContent;

beforeEach(() => {
  vi.useFakeTimers();
  document.getElementById('kz-live-polite')?.remove();
  document.getElementById('kz-live-assertive')?.remove();
});
afterEach(() => vi.useRealTimers());

describe('toasts and screen readers', () => {
  it('reads success and info politely and errors assertively when live regions are on', () => {
    applyAccessibility({ ...DEFAULT_ACCESSIBILITY, live_regions: true });
    toast.success('Password updated', 'Other sessions have been signed out.');
    vi.runAllTimers();
    expect(text('polite')).toBe('Password updated. Other sessions have been signed out.');

    toast.info('Heads up');
    vi.runAllTimers();
    expect(text('polite')).toBe('Heads up');

    toast.error('Sign out failed', 'Session not found.');
    vi.runAllTimers();
    expect(text('assertive')).toBe('Sign out failed. Session not found.');
  });

  it('announces nothing when live regions are off', () => {
    applyAccessibility(DEFAULT_ACCESSIBILITY);
    toast.success('Saved');
    toast.error('Failed');
    vi.runAllTimers();
    expect(text('polite')).toBeUndefined();
    expect(text('assertive')).toBeUndefined();
  });
});
