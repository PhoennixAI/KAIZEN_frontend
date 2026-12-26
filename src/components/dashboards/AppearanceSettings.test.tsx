import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppearanceSettings } from './AppearanceSettings';
import { readStoredAppearance } from '@/lib/appearance';

const api = vi.hoisted(() => ({ put: vi.fn() }));
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
const themeState = vi.hoisted(() => ({ theme: 'light', setTheme: vi.fn() }));
vi.mock('@/lib/api', () => ({ default: api }));
vi.mock('@/lib/toast', () => ({ toast }));
vi.mock('next-themes', () => ({ useTheme: () => themeState }));

beforeEach(() => {
  vi.clearAllMocks();
  api.put.mockResolvedValue({ data: { success: true } });
  themeState.theme = 'light';
  localStorage.clear();
  const d = document.documentElement.dataset;
  delete d.accent;
  delete d.textSize;
  delete d.density;
});

const group = (name: string) => screen.getByRole('radiogroup', { name });

describe('AppearanceSettings', () => {
  it('shows the current theme and defaults', () => {
    render(<AppearanceSettings />);
    expect(within(group('Interface theme')).getByRole('radio', { name: 'Light' })).toHaveAttribute('aria-checked', 'true');
    expect(within(group('Accent palette')).getByRole('radio', { name: 'Slate' })).toHaveAttribute('aria-checked', 'true');
    expect(within(group('Text size')).getByRole('radio', { name: 'Default' })).toHaveAttribute('aria-checked', 'true');
    expect(within(group('Workspace density')).getByRole('radio', { name: 'Comfortable' })).toHaveAttribute('aria-checked', 'true');
  });

  it('switches the theme and saves it', async () => {
    render(<AppearanceSettings />);
    await userEvent.click(within(group('Interface theme')).getByRole('radio', { name: 'System' }));
    expect(themeState.setTheme).toHaveBeenCalledWith('system');
    expect(api.put).toHaveBeenCalledWith('/users/me', { theme_preference: 'system' });
  });

  it('applies, remembers and saves accent, text size and density', async () => {
    render(<AppearanceSettings />);
    await userEvent.click(within(group('Accent palette')).getByRole('radio', { name: 'Olive' }));
    await userEvent.click(within(group('Text size')).getByRole('radio', { name: 'Large' }));
    await userEvent.click(within(group('Workspace density')).getByRole('radio', { name: 'Compact' }));

    expect(document.documentElement.dataset).toMatchObject({ accent: 'olive', textSize: 'large', density: 'compact' });
    expect(readStoredAppearance()).toEqual({ accent_color: 'olive', text_size: 'large', density: 'compact' });
    expect(api.put).toHaveBeenCalledWith('/users/me', { accent_color: 'olive' });
    expect(api.put).toHaveBeenCalledWith('/users/me', { text_size: 'large' });
    expect(api.put).toHaveBeenCalledWith('/users/me', { density: 'compact' });

    await waitFor(() =>
      expect(within(group('Workspace density')).getByRole('radio', { name: 'Compact' })).toHaveAttribute('aria-checked', 'true')
    );
    expect(screen.getByText(/selected text size \(large\) and density \(compact\)/)).toBeInTheDocument();
  });

  it('keeps the change locally and warns when saving to the account fails', async () => {
    api.put.mockRejectedValue(new Error('offline'));
    render(<AppearanceSettings />);
    await userEvent.click(within(group('Text size')).getByRole('radio', { name: 'Small' }));
    expect(document.documentElement.dataset.textSize).toBe('small');
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Not saved to your account', 'The change applies on this device only.'));
  });

  it('selects no theme segment for the legacy grey theme', () => {
    themeState.theme = 'grey';
    render(<AppearanceSettings />);
    for (const radio of within(group('Interface theme')).getAllByRole('radio')) {
      expect(radio).toHaveAttribute('aria-checked', 'false');
    }
  });
});
