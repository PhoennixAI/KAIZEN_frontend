import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SecuritySettings, daysAgoLabel, timeAgo } from './SecuritySettings';

const api = vi.hoisted(() => ({ get: vi.fn(), put: vi.fn(), delete: vi.fn() }));
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock('@/lib/api', () => ({ default: api }));
vi.mock('@/lib/toast', () => ({ toast }));

const NOW = new Date('2026-10-29T12:00:00Z').getTime();
const overview = {
  has_password: true,
  password_changed_at: new Date(NOW - 42 * 24 * 60 * 60 * 1000).toISOString(),
  sessions: [
    { id: 's1', device: 'Mac', os: 'macOS', browser: 'Chrome 128', type: 'desktop', ip_address: '127.0.0.1', last_seen_at: new Date().toISOString(), is_current: true },
    { id: 's2', device: 'iPhone', os: 'iOS 18', browser: 'Safari 18', type: 'mobile', ip_address: '10.0.0.2', last_seen_at: new Date(Date.now() - 2 * 3600000).toISOString(), is_current: false },
  ],
};

beforeEach(() => {
  vi.clearAllMocks();
  api.get.mockResolvedValue({ data: { data: overview } });
});

describe('labels', () => {
  it('formats password age and last-seen times', () => {
    expect(daysAgoLabel(overview.password_changed_at, NOW)).toBe('Last updated 42 days ago');
    expect(daysAgoLabel(new Date(NOW).toISOString(), NOW)).toBe('Last updated today');
    expect(timeAgo(new Date(NOW - 2 * 3600000).toISOString(), NOW)).toBe('2hrs Ago');
    expect(timeAgo(new Date(NOW - 30 * 1000).toISOString(), NOW)).toBe('Just now');
  });
});

describe('SecuritySettings', () => {
  it('shows the current session as online and lets other sessions be signed out', async () => {
    api.delete.mockResolvedValue({ data: { success: true } });
    render(<SecuritySettings />);

    const rows = await screen.findAllByTestId('session-row');
    expect(within(rows[0]).getByText('Online')).toBeInTheDocument();
    expect(within(rows[0]).getByText('Current Session - Chrome 128')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Sign out iPhone - iOS 18' }));
    expect(api.delete).toHaveBeenCalledWith('/users/me/sessions/s2');
    await waitFor(() => expect(screen.getAllByTestId('session-row')).toHaveLength(1));
  });

  it('keeps the session listed when sign out fails', async () => {
    api.delete.mockRejectedValue({ response: { data: { message: 'Session not found.' } } });
    render(<SecuritySettings />);

    await userEvent.click(await screen.findByRole('button', { name: 'Sign out iPhone - iOS 18' }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Sign out failed', 'Session not found.'));
    expect(screen.getAllByTestId('session-row')).toHaveLength(2);
  });

  it('changes the password and blocks mismatched confirmation', async () => {
    api.put.mockResolvedValue({ data: { success: true } });
    render(<SecuritySettings />);

    await userEvent.click(await screen.findByRole('button', { name: 'Change' }));
    await userEvent.type(screen.getByLabelText('Current password'), 'OldPassword1');
    await userEvent.type(screen.getByLabelText('New password'), 'NewPassword1');
    await userEvent.type(screen.getByLabelText('Confirm new password'), 'NewPassword2');
    await userEvent.click(screen.getByRole('button', { name: 'Update Password' }));
    expect(screen.getByRole('alert')).toHaveTextContent('New passwords do not match.');
    expect(api.put).not.toHaveBeenCalled();

    await userEvent.clear(screen.getByLabelText('Confirm new password'));
    await userEvent.type(screen.getByLabelText('Confirm new password'), 'NewPassword1');
    await userEvent.click(screen.getByRole('button', { name: 'Update Password' }));
    expect(api.put).toHaveBeenCalledWith('/users/me/password', { current_password: 'OldPassword1', new_password: 'NewPassword1' });
    await waitFor(() => expect(screen.queryByLabelText('Current password')).not.toBeInTheDocument());
  });

  it('shows the server error when the current password is wrong', async () => {
    api.put.mockRejectedValue({ response: { data: { message: 'Current password is incorrect.' } } });
    render(<SecuritySettings />);

    await userEvent.click(await screen.findByRole('button', { name: 'Change' }));
    await userEvent.type(screen.getByLabelText('Current password'), 'wrong');
    await userEvent.type(screen.getByLabelText('New password'), 'NewPassword1');
    await userEvent.type(screen.getByLabelText('Confirm new password'), 'NewPassword1');
    await userEvent.click(screen.getByRole('button', { name: 'Update Password' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Current password is incorrect.');
  });

  it('shows 2FA, passkeys and API keys as not yet available', async () => {
    render(<SecuritySettings />);
    await screen.findAllByTestId('session-row');
    expect(screen.getByRole('switch', { name: 'Multi-factor authentication' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Add Passkey' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Manage Keys' })).toBeDisabled();
  });

  it('offers a retry when loading fails', async () => {
    api.get.mockRejectedValueOnce(new Error('network'));
    render(<SecuritySettings />);
    await userEvent.click(await screen.findByRole('button', { name: 'Retry' }));
    expect(await screen.findAllByTestId('session-row')).toHaveLength(2);
  });
});
