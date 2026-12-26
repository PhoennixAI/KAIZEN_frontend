import { beforeEach, describe, expect, it } from 'vitest';
import { APPEARANCE_STORAGE_KEY, adoptServerAppearance, applyAppearance, normalizeAppearance, readStoredAppearance } from './appearance';

beforeEach(() => {
  localStorage.clear();
  const d = document.documentElement.dataset;
  delete d.accent;
  delete d.textSize;
  delete d.density;
});

describe('appearance preferences', () => {
  it('drops unknown values and fills defaults', () => {
    expect(normalizeAppearance({ accent_color: 'olive', text_size: 'huge', density: null })).toEqual({
      accent_color: 'olive',
      text_size: 'default',
      density: 'comfortable',
    });
    expect(normalizeAppearance(undefined)).toEqual({ accent_color: 'slate', text_size: 'default', density: 'comfortable' });
  });

  it('applies preferences as data attributes on <html>', () => {
    applyAppearance({ accent_color: 'olive', text_size: 'large', density: 'compact' });
    expect(document.documentElement.dataset).toMatchObject({ accent: 'olive', textSize: 'large', density: 'compact' });
  });

  it('adopts server preferences only when nothing is stored locally, unless forced', () => {
    adoptServerAppearance({ accent_color: 'olive', text_size: 'small', density: 'compact' });
    expect(readStoredAppearance()).toEqual({ accent_color: 'olive', text_size: 'small', density: 'compact' });

    adoptServerAppearance({ accent_color: 'slate' });
    expect(readStoredAppearance()?.accent_color).toBe('olive');

    adoptServerAppearance({ accent_color: 'slate' }, { force: true });
    expect(readStoredAppearance()?.accent_color).toBe('slate');
    expect(document.documentElement.dataset.accent).toBe('slate');
  });

  it('ignores corrupt stored values', () => {
    localStorage.setItem(APPEARANCE_STORAGE_KEY, '{not json');
    expect(readStoredAppearance()).toBeNull();
  });
});
