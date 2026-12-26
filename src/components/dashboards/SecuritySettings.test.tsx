import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SecuritySettings, daysAgoLabel, hoursLeftLabel, inDaysLabel, nextPolicyRoll, timeAgo, type ApiKey } from './SecuritySettings';

const api = vi.hoisted(() => ({ get: vi.fn(), put: vi.fn(), post: vi.fn(), delete: vi.fn() }));
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock('@/lib/api', () => ({ default: api }));
vi.mock('@/lib/toast', () => ({ toast }));
const webauthn = vi.hoisted(() => ({ startRegistration: vi.fn(), browserSupportsWebAuthn: vi.fn(() => true) }));
vi.mock('@simplewebauthn/browser', () => webauthn);

const NOW = new Date('2026-10-29T12:00:00Z').getTime();
const overview = {
  has_password: true,
  two_factor_enabled: false,
  backup_codes_remaining: 0,
  passkeys: [] as { id: string; name: string; created_at: string; last_used_at: string | null }[],
  api_keys: [] as ApiKey[],
  password_changed_at: new Date(NOW - 42 * 24 * 60 * 60 * 1000).toISOString(),
  sessions: [
    { id: 's1', device: 'Mac', os: 'macOS', browser: 'Chrome 128', type: 'desktop', ip_address: '127.0.0.1', last_seen_at: new Date().toISOString(), is_current: true },
    { id: 's2', device: 'iPhone', os: 'iOS 18', browser: 'Safari 18', type: 'mobile', ip_address: '10.0.0.2', last_seen_at: new Date(Date.now() - 2 * 3600000).toISOString(), is_current: false },
  ],
};

const DAY = 24 * 60 * 60 * 1000;
const apiKey = (overrides: Partial<ApiKey> = {}): ApiKey => ({
  id: 'k1',
  name: 'CI pipeline',
  key_prefix: 'kz_AbCd1234',
  created_at: new Date(Date.now() - DAY).toISOString(),
  expires_at: new Date(Date.now() + 48.5 * DAY).toISOString(),
  last_used_at: null,
  rotating: false,
  ...overrides,
});
const withKeys = (keys: ApiKey[]) => api.get.mockResolvedValue({ data: { data: { ...overview, api_keys: keys } } });
const SECRET = `kz_${'x'.repeat(43)}`;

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

  it('formats API key roll dates and grace windows', () => {
    expect(inDaysLabel(new Date(NOW + 48.5 * DAY).toISOString(), NOW)).toBe('In 48 days');
    expect(inDaysLabel(new Date(NOW + 1.2 * DAY).toISOString(), NOW)).toBe('In 1 day');
    expect(inDaysLabel(new Date(NOW + 3600000).toISOString(), NOW)).toBe('Today');
    expect(hoursLeftLabel(new Date(NOW + 23.5 * 3600000).toISOString(), NOW)).toBe('24 hrs');
    expect(hoursLeftLabel(new Date(NOW + 60000).toISOString(), NOW)).toBe('1 hr');
  });

  it('takes the next policy roll from keys that are not already rotating out', () => {
    const keys = [
      apiKey({ id: 'a', expires_at: new Date(NOW + 80 * DAY).toISOString() }),
      apiKey({ id: 'b', expires_at: new Date(NOW + 20 * DAY).toISOString() }),
      apiKey({ id: 'c', expires_at: new Date(NOW + DAY).toISOString(), rotating: true }),
    ];
    expect(nextPolicyRoll(keys)).toBe(keys[1].expires_at);
    expect(nextPolicyRoll([])).toBeNull();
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

  it('enables every card once loaded', async () => {
    render(<SecuritySettings />);
    await screen.findAllByTestId('session-row');
    expect(screen.getByRole('switch', { name: 'Multi-factor authentication' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Add Passkey' })).toBeEnabled();
    expect(screen.getByText('No passkeys registered')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Manage Keys' })).toBeEnabled();
  });

  it('offers a retry when loading fails', async () => {
    api.get.mockRejectedValueOnce(new Error('network'));
    render(<SecuritySettings />);
    await userEvent.click(await screen.findByRole('button', { name: 'Retry' }));
    expect(await screen.findAllByTestId('session-row')).toHaveLength(2);
  });

  describe('two-factor authentication', () => {
    const switch2fa = () => screen.getByRole('switch', { name: 'Multi-factor authentication' });

    it('turns 2FA on: QR code, confirm code, then backup codes once', async () => {
      api.post.mockImplementation(async (url: string) => {
        if (url === '/users/me/2fa/setup') return { data: { data: { secret: 'JBSWY3DPEHPK3PXP', qr_code: 'data:image/png;base64,AAAA' } } };
        if (url === '/users/me/2fa/enable') return { data: { data: { backup_codes: ['aaaaa-bbbbb', 'ccccc-ddddd'] } } };
        throw new Error(url);
      });
      render(<SecuritySettings />);
      await screen.findAllByTestId('session-row');

      await userEvent.click(switch2fa());
      expect(await screen.findByAltText('QR code for your authenticator app')).toHaveAttribute('src', 'data:image/png;base64,AAAA');
      expect(screen.getByLabelText('Setup key')).toHaveTextContent('JBSW Y3DP EHPK 3PXP');

      await userEvent.type(screen.getByLabelText(/Enter the 6-digit code/), '12a3456');
      await userEvent.click(screen.getByRole('button', { name: 'Turn On' }));
      expect(api.post).toHaveBeenCalledWith('/users/me/2fa/enable', { code: '123456' });

      const codes = await screen.findByLabelText('Backup codes');
      expect(within(codes).getByText('aaaaa-bbbbb')).toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: /saved them/ }));
      expect(screen.queryByLabelText('Backup codes')).not.toBeInTheDocument();
    });

    it('keeps 2FA off and shows the error when the code is wrong', async () => {
      api.post.mockImplementation(async (url: string) => {
        if (url === '/users/me/2fa/setup') return { data: { data: { secret: 'JBSWY3DPEHPK3PXP', qr_code: 'data:image/png;base64,AAAA' } } };
        throw { response: { data: { message: 'That code is not valid.' } } };
      });
      render(<SecuritySettings />);
      await screen.findAllByTestId('session-row');
      await userEvent.click(switch2fa());
      await userEvent.type(await screen.findByLabelText(/Enter the 6-digit code/), '000000');
      await userEvent.click(screen.getByRole('button', { name: 'Turn On' }));
      expect(await screen.findByRole('alert')).toHaveTextContent('That code is not valid.');
      expect(screen.queryByLabelText('Backup codes')).not.toBeInTheDocument();
    });

    it('turns 2FA off with password and code', async () => {
      api.get.mockResolvedValue({ data: { data: { ...overview, two_factor_enabled: true, backup_codes_remaining: 9 } } });
      api.post.mockResolvedValue({ data: { success: true } });
      render(<SecuritySettings />);
      expect(await screen.findByText('On. 9 backup codes left.')).toBeInTheDocument();
      expect(switch2fa()).toHaveAttribute('aria-checked', 'true');

      await userEvent.click(switch2fa());
      await userEvent.type(screen.getByLabelText('Password'), 'Password1');
      await userEvent.type(screen.getByLabelText('Authenticator or backup code'), '123456');
      await userEvent.click(screen.getByRole('button', { name: 'Turn Off 2FA' }));
      expect(api.post).toHaveBeenCalledWith('/users/me/2fa/disable', { password: 'Password1', code: '123456' });
      await waitFor(() => expect(toast.success).toHaveBeenCalledWith('Two-factor authentication is off'));
    });
  });

  describe('passkeys', () => {
    it('adds a passkey through the browser prompt', async () => {
      api.post.mockImplementation(async (url: string) => {
        if (url === '/users/me/passkeys/register/options') return { data: { data: { options: { challenge: 'c' }, challenge_id: 'ch-1' } } };
        if (url === '/users/me/passkeys/register/verify') return { data: { data: { passkey: { id: 'p1', name: 'Chrome on macOS' } } } };
        throw new Error(url);
      });
      webauthn.startRegistration.mockResolvedValue({ id: 'cred-1' });
      render(<SecuritySettings />);
      await screen.findAllByTestId('session-row');

      await userEvent.click(screen.getByRole('button', { name: 'Add Passkey' }));
      expect(webauthn.startRegistration).toHaveBeenCalledWith({ optionsJSON: { challenge: 'c' } });
      expect(api.post).toHaveBeenCalledWith('/users/me/passkeys/register/verify', { challenge_id: 'ch-1', response: { id: 'cred-1' } });
      await waitFor(() => expect(toast.success).toHaveBeenCalledWith('Passkey added', 'Chrome on macOS. You can now sign in with it.'));
      expect(api.get).toHaveBeenCalledTimes(2); // reloads the list
    });

    it('stays quiet when the user closes the browser prompt', async () => {
      api.post.mockResolvedValue({ data: { data: { options: {}, challenge_id: 'ch-1' } } });
      webauthn.startRegistration.mockRejectedValue(Object.assign(new Error('cancelled'), { name: 'NotAllowedError' }));
      render(<SecuritySettings />);
      await screen.findAllByTestId('session-row');
      await userEvent.click(screen.getByRole('button', { name: 'Add Passkey' }));
      await waitFor(() => expect(screen.getByRole('button', { name: 'Add Passkey' })).toBeEnabled());
      expect(toast.error).not.toHaveBeenCalled();
    });

    it('lists passkeys and removes one', async () => {
      api.get.mockResolvedValue({
        data: { data: { ...overview, passkeys: [{ id: 'p1', name: 'Safari on iOS 18', created_at: new Date().toISOString(), last_used_at: null }] } },
      });
      api.delete.mockResolvedValue({ data: { success: true } });
      render(<SecuritySettings />);
      const row = await screen.findByTestId('passkey-row');
      expect(within(row).getByText('Safari on iOS 18')).toBeInTheDocument();
      expect(within(row).getByText('Not used yet')).toBeInTheDocument();

      await userEvent.click(screen.getByRole('button', { name: 'Remove passkey Safari on iOS 18' }));
      expect(api.delete).toHaveBeenCalledWith('/users/me/passkeys/p1');
      await waitFor(() => expect(toast.success).toHaveBeenCalledWith('Passkey removed', 'Safari on iOS 18'));
    });

    it('disables Add Passkey in browsers without WebAuthn', async () => {
      webauthn.browserSupportsWebAuthn.mockReturnValue(false);
      render(<SecuritySettings />);
      await screen.findAllByTestId('session-row');
      expect(screen.getByRole('button', { name: 'Add Passkey' })).toBeDisabled();
      expect(screen.getByText('This browser does not support passkeys.')).toBeInTheDocument();
      webauthn.browserSupportsWebAuthn.mockReturnValue(true);
    });
  });
});

describe('API keys', () => {
  it('shows active secrets and the next policy roll on the card', async () => {
    withKeys([apiKey(), apiKey({ id: 'k2', name: 'MCP server', expires_at: new Date(Date.now() + 80 * DAY).toISOString() })]);
    render(<SecuritySettings />);
    await waitFor(() => expect(screen.getByTestId('api-keys-active')).toHaveTextContent('2 Tokens'));
    expect(screen.getByTestId('api-keys-next-roll')).toHaveTextContent('In 48 days');
  });

  it('creates a key and shows it once', async () => {
    render(<SecuritySettings />);
    await userEvent.click(await screen.findByRole('button', { name: 'Manage Keys' }));
    expect(screen.getByText('No API keys yet')).toBeInTheDocument();

    api.post.mockResolvedValue({ data: { data: { key: SECRET, api_key: apiKey() } } });
    await userEvent.type(screen.getByLabelText('Key name'), 'CI pipeline');
    await userEvent.click(screen.getByRole('button', { name: 'Create Key' }));
    expect(api.post).toHaveBeenCalledWith('/users/me/api-keys', { name: 'CI pipeline' });
    expect(await screen.findByTestId('api-key-secret')).toHaveTextContent(SECRET);
    expect(api.get).toHaveBeenCalledTimes(2);

    await userEvent.click(screen.getByRole('button', { name: "I've saved it" }));
    expect(screen.queryByTestId('api-key-secret')).not.toBeInTheDocument();
  });

  it('rotates a key and explains the grace window', async () => {
    withKeys([apiKey()]);
    const graceEnds = new Date(Date.now() + DAY).toISOString();
    api.post.mockResolvedValue({ data: { data: { key: SECRET, api_key: apiKey({ id: 'k2' }), previous: apiKey({ rotating: true, expires_at: graceEnds }) } } });
    render(<SecuritySettings />);
    await userEvent.click(await screen.findByRole('button', { name: 'Manage Keys' }));
    await userEvent.click(screen.getByRole('button', { name: 'Rotate CI pipeline' }));
    expect(api.post).toHaveBeenCalledWith('/users/me/api-keys/k1/rotate');
    expect(await screen.findByTestId('api-key-secret')).toHaveTextContent(SECRET);
    expect(screen.getByText(/The old key keeps working until/)).toBeInTheDocument();
  });

  it('shows a rotating key as on its way out, without a second rotate', async () => {
    withKeys([apiKey({ rotating: true, expires_at: new Date(Date.now() + 5 * 3600000).toISOString() })]);
    render(<SecuritySettings />);
    await userEvent.click(await screen.findByRole('button', { name: 'Manage Keys' }));
    expect(screen.getByText('Rotating out: stops working in 5 hrs')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Rotate CI pipeline' })).not.toBeInTheDocument();
  });

  it('asks for confirmation before revoking', async () => {
    withKeys([apiKey()]);
    api.delete.mockResolvedValue({ data: { success: true } });
    render(<SecuritySettings />);
    await userEvent.click(await screen.findByRole('button', { name: 'Manage Keys' }));

    await userEvent.click(screen.getByRole('button', { name: 'Revoke CI pipeline' }));
    expect(api.delete).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Keep' }));
    expect(screen.getByRole('button', { name: 'Revoke CI pipeline' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Revoke CI pipeline' }));
    await userEvent.click(screen.getByRole('button', { name: 'Confirm revoking CI pipeline' }));
    expect(api.delete).toHaveBeenCalledWith('/users/me/api-keys/k1');
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith('API key revoked', 'CI pipeline no longer works.'));
  });

  it('shows the server message when a key cannot be created', async () => {
    api.post.mockRejectedValue({ response: { data: { message: 'You can have up to 10 API keys. Revoke one first.' } } });
    render(<SecuritySettings />);
    await userEvent.click(await screen.findByRole('button', { name: 'Manage Keys' }));
    await userEvent.click(screen.getByRole('button', { name: 'Create Key' }));
    expect(api.post).toHaveBeenCalledWith('/users/me/api-keys', { name: undefined });
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Key not created', 'You can have up to 10 API keys. Revoke one first.'));
  });
});
