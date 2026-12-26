import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { describeStatusChanges, useStatusAnnouncements, type StatusItem } from './useStatusAnnouncements';
import { DEFAULT_ACCESSIBILITY, applyAccessibility } from './accessibility';

const kairos = (status: string): StatusItem => ({ id: 'tm-kairos', name: 'Kairos AI', status });
const region = () => document.getElementById('kz-live-polite');

beforeEach(() => {
  vi.useFakeTimers();
  region()?.remove();
  applyAccessibility({ ...DEFAULT_ACCESSIBILITY, live_regions: true });
});
afterEach(() => vi.useRealTimers());

describe('describeStatusChanges', () => {
  it('reports only items whose status changed', () => {
    const previous = new Map([['tm-kairos', 'Monitoring'], ['tm-scout', 'Idle']]);
    expect(describeStatusChanges(previous, [kairos('Working on KZN-12'), { id: 'tm-scout', name: 'Scout', status: 'Idle' }])).toEqual([
      'Kairos AI is now Working on KZN-12',
    ]);
  });

  it('says nothing on the first load or for newly added items', () => {
    expect(describeStatusChanges(null, [kairos('Monitoring')])).toEqual([]);
    expect(describeStatusChanges(new Map(), [kairos('Monitoring')])).toEqual([]);
  });
});

describe('useStatusAnnouncements', () => {
  it('announces a change after the first poll, and nothing when unchanged', () => {
    const { rerender } = renderHook(({ items }) => useStatusAnnouncements(items), { initialProps: { items: [kairos('Monitoring')] } });
    vi.runAllTimers();
    expect(region()).toBeNull();

    rerender({ items: [kairos('Monitoring')] });
    vi.runAllTimers();
    expect(region()).toBeNull();

    rerender({ items: [kairos('Working on KZN-12')] });
    vi.runAllTimers();
    expect(region()).toHaveTextContent('Kairos AI is now Working on KZN-12.');
  });

  it('stays silent when Screen Reader Live Regions is off', () => {
    applyAccessibility(DEFAULT_ACCESSIBILITY);
    const { rerender } = renderHook(({ items }) => useStatusAnnouncements(items), { initialProps: { items: [kairos('Monitoring')] } });
    rerender({ items: [kairos('Working on KZN-12')] });
    vi.runAllTimers();
    expect(region()).toBeNull();
  });
});
