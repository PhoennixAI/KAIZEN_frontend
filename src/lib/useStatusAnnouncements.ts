'use client';

import { useEffect, useRef } from 'react';
import { announce } from './accessibility';

export interface StatusItem {
  id: string;
  name: string;
  status: string;
}

/**
 * Compares the previous statuses with the new list and describes what changed, e.g.
 * "Kairos AI is now Working on KZN-12". The first list (previous = null) and newly added
 * items aren't changes, so they say nothing.
 */
export const describeStatusChanges = (previous: Map<string, string> | null, items: StatusItem[]): string[] => {
  if (!previous) return [];
  return items
    .filter((item) => previous.has(item.id) && previous.get(item.id) !== item.status)
    .map((item) => `${item.name} is now ${item.status}`);
};

/**
 * Reads out status changes to screen readers (Settings > Accessibility > Screen Reader Live
 * Regions). Pass the latest list each time it's refreshed.
 */
export function useStatusAnnouncements(items: StatusItem[]) {
  const previous = useRef<Map<string, string> | null>(null);

  useEffect(() => {
    const changes = describeStatusChanges(previous.current, items);
    previous.current = new Map(items.map((item) => [item.id, item.status]));
    if (changes.length) announce(`${changes.join('. ')}.`);
  }, [items]);
}
