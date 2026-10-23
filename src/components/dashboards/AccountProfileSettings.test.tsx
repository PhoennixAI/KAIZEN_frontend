import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { AccountProfileSettings } from './AccountProfileSettings';
import { useProfileUpdates } from './useProfileUpdates';
import type { User } from './types';

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn() }));
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock('@/lib/api', () => ({ default: api }));
vi.mock('@/lib/toast', () => ({ toast }));

const profile = {
  first_name: 'Admin',
  last_name: 'Staff',
  job_title: 'Operations Lead',
  email: 'admin@phoennixai.com',
  preferred_language: 'French',
  timezone: 'Europe/London',
  avatar_url: '/uploads/avatar-old.png',
};
const meResponse = (user: object | undefined) => ({ data: { data: { user } } });

const fields = () => ({
  fullName: screen.getByLabelText('Full Name') as HTMLInputElement,
  jobTitle: screen.getByLabelText('Job Title') as HTMLInputElement,
  email: screen.getByLabelText('Email address') as HTMLInputElement,
  language: screen.getByLabelText('Preferred language') as HTMLSelectElement,
  timezone: screen.getByLabelText('Timezone') as HTMLInputElement,
  save: screen.getByRole('button', { name: /save profile|saving/i }),
});
const profileImg = () => screen.queryByAltText('Profile photo') as HTMLImageElement | null;
const pngFile = () => new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], 'me.png', { type: 'image/png' });

const renderLoaded = async (user: object = profile) => {
  api.get.mockResolvedValueOnce(meResponse(user));
  const utils = render(<AccountProfileSettings />);
  await waitFor(() => expect(fields().fullName).toBeEnabled());
  return utils;
};

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('AccountProfileSettings: loading', () => {
  it('populates the form from /auth/me', async () => {
    await renderLoaded();
    const f = fields();
    expect(api.get).toHaveBeenCalledWith('/auth/me');
    expect(f.fullName).toHaveValue('Admin Staff');
    expect(f.jobTitle).toHaveValue('Operations Lead');
    expect(f.email).toHaveValue('admin@phoennixai.com');
    expect(f.language).toHaveValue('French');
    expect(f.timezone).toHaveValue('Europe/London');
    expect(profileImg()).toHaveAttribute('src', '/uploads/avatar-old.png');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('falls back to defaults for missing or unknown values', async () => {
    await renderLoaded({ first_name: 'Solo', preferred_language: 'Klingon' });
    const f = fields();
    expect(f.fullName).toHaveValue('Solo');
    expect(f.jobTitle).toHaveValue('');
    expect(f.email).toHaveValue('');
    expect(f.language).toHaveValue('English (UK)');
    expect(f.timezone).toHaveValue('');
    expect(profileImg()).toBeNull();
  });

  it('keeps the form locked while loading', () => {
    api.get.mockReturnValueOnce(new Promise(() => {}));
    render(<AccountProfileSettings />);
    const f = fields();
    expect(f.fullName).toBeDisabled();
    expect(f.save).toBeDisabled();
  });

  it.each([
    ['the request fails', () => api.get.mockRejectedValueOnce(new Error('500'))],
    ['the response has no user', () => api.get.mockResolvedValueOnce(meResponse(undefined))],
    ['the response has no body', () => api.get.mockResolvedValueOnce({})],
  ])('locks editing and offers Retry when %s (finding #2)', async (_label, arrange) => {
    arrange();
    render(<AccountProfileSettings />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/couldn.t load your profile/i);
    const f = fields();
    for (const el of [f.fullName, f.jobTitle, f.language, f.timezone, f.save]) expect(el).toBeDisabled();
    expect(console.error).toHaveBeenCalledWith('Failed to load profile', expect.any(Error));
    expect(api.put).not.toHaveBeenCalled();
  });

  it('recovers when Retry succeeds', async () => {
    api.get.mockRejectedValueOnce(new Error('network')).mockResolvedValueOnce(meResponse(profile));
    render(<AccountProfileSettings />);

    await userEvent.click(within(await screen.findByRole('alert')).getByRole('button', { name: 'Retry' }));

    await waitFor(() => expect(fields().fullName).toHaveValue('Admin Staff'));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(fields().save).toBeEnabled();
    expect(api.get).toHaveBeenCalledTimes(2);
  });
});

describe('AccountProfileSettings: saving', () => {
  it('saves edited fields, splitting the full name', async () => {
    api.put.mockResolvedValueOnce({ data: { success: true } });
    await renderLoaded();
    const f = fields();

    await userEvent.clear(f.fullName);
    await userEvent.type(f.fullName, '  Ada   King Lovelace ');
    await userEvent.clear(f.jobTitle);
    await userEvent.type(f.jobTitle, 'Engineer');
    await userEvent.selectOptions(f.language, 'German');
    await userEvent.clear(f.timezone);
    await userEvent.type(f.timezone, 'Europe/Berlin');
    await userEvent.click(f.save);

    await waitFor(() => expect(toast.success).toHaveBeenCalledWith('Profile saved'));
    expect(api.put).toHaveBeenCalledWith('/users/me', {
      first_name: 'Ada',
      last_name: 'King Lovelace',
      job_title: 'Engineer',
      preferred_language: 'German',
      timezone: 'Europe/Berlin',
    });
  });

  it('clears the last name when the full name is a single word', async () => {
    api.put.mockResolvedValueOnce({ data: { success: true } });
    await renderLoaded();
    await userEvent.clear(fields().fullName);
    await userEvent.type(fields().fullName, 'Admin');
    await userEvent.click(fields().save);

    await waitFor(() => expect(api.put).toHaveBeenCalled());
    expect(api.put.mock.calls[0][1]).toMatchObject({ first_name: 'Admin', last_name: '' });
  });

  it('leaves names untouched when the full name is blank', async () => {
    api.put.mockResolvedValueOnce({ data: { success: true } });
    await renderLoaded();
    await userEvent.clear(fields().fullName);
    await userEvent.click(fields().save);

    await waitFor(() => expect(api.put).toHaveBeenCalled());
    expect(api.put.mock.calls[0][1]).toMatchObject({ first_name: undefined, last_name: undefined });
  });

  it('shows Saving… while the request is in flight', async () => {
    let resolve!: (v: unknown) => void;
    api.put.mockReturnValueOnce(new Promise((r) => (resolve = r)));
    await renderLoaded();
    await userEvent.click(fields().save);

    expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled();
    resolve({ data: { success: true } });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Save Profile' })).toBeEnabled());
  });

  it('reports a failed save', async () => {
    api.put.mockRejectedValueOnce(new Error('boom'));
    await renderLoaded();
    await userEvent.click(fields().save);

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Save failed', 'Your changes were not saved.'));
    expect(fields().save).toBeEnabled();
  });
});

describe('AccountProfileSettings: Change Photo', () => {
  it('opens the Change Profile Avatar modal with the user details', async () => {
    await renderLoaded();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText(/JPEG, PNG or WebP, up to 2 MB/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Change Photo' }));

    const dialog = screen.getByRole('dialog', { name: 'Change Profile Avatar' });
    expect(within(dialog).getByText('Admin Staff')).toBeInTheDocument();
    expect(within(dialog).getByText('admin@phoennixai.com')).toBeInTheDocument();
    expect(within(dialog).getByAltText('Current avatar')).toHaveAttribute('src', '/uploads/avatar-old.png');
  });

  it('closes the modal', async () => {
    await renderLoaded();
    await userEvent.click(screen.getByRole('button', { name: 'Change Photo' }));
    await userEvent.click(within(screen.getByRole('dialog')).getAllByRole('button', { name: 'Close' })[1]);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('is disabled until the profile has loaded', async () => {
    api.get.mockRejectedValueOnce(new Error('500'));
    render(<AccountProfileSettings />);
    await screen.findByRole('alert');
    expect(screen.getByRole('button', { name: 'Change Photo' })).toBeDisabled();
  });

  it('shows a photo uploaded in the modal', async () => {
    api.post.mockResolvedValueOnce({ data: { success: true, avatar_url: '/uploads/avatar-new.png' } });
    await renderLoaded();
    await userEvent.click(screen.getByRole('button', { name: 'Change Photo' }));

    await userEvent.upload(screen.getByTestId('avatar-file-input'), pngFile());

    await waitFor(() => expect(profileImg()).toHaveAttribute('src', '/uploads/avatar-new.png'));
    expect(within(screen.getByRole('dialog')).getByAltText('Current avatar')).toHaveAttribute('src', '/uploads/avatar-new.png');
  });
});

// Integration: the settings page and an independently mounted "shell" avatar
// (same wiring as useAuthUser) stay in sync without a reload. Finding #3.
function ShellAvatar() {
  const [user, setUser] = useState<User | null>({
    id: 'u1', first_name: 'Admin', last_name: 'Staff', email: 'admin@phoennixai.com',
    roles: ['admin'], permissions: [], avatar_url: '/uploads/avatar-old.png',
  });
  useProfileUpdates(setUser);
  // eslint-disable-next-line @next/next/no-img-element
  return <img alt="Sidebar avatar" src={user?.avatar_url ?? ''} />;
}

describe('AccountProfileSettings + shell avatar (integration)', () => {
  const renderWithShell = async () => {
    api.get.mockResolvedValueOnce(meResponse(profile));
    render(
      <>
        <ShellAvatar />
        <AccountProfileSettings />
      </>
    );
    await waitFor(() => expect(fields().fullName).toBeEnabled());
    expect(screen.getByAltText('Sidebar avatar')).toHaveAttribute('src', '/uploads/avatar-old.png');
    await userEvent.click(screen.getByRole('button', { name: 'Change Photo' }));
  };

  it('updates the sidebar avatar as soon as a new photo is uploaded', async () => {
    api.post.mockResolvedValueOnce({ data: { success: true, avatar_url: '/uploads/avatar-new.png' } });
    await renderWithShell();

    await userEvent.upload(screen.getByTestId('avatar-file-input'), pngFile());

    await waitFor(() => expect(screen.getByAltText('Sidebar avatar')).toHaveAttribute('src', '/uploads/avatar-new.png'));
    expect(profileImg()).toHaveAttribute('src', '/uploads/avatar-new.png');
  });

  it('updates the sidebar avatar and selection when a preset is chosen', async () => {
    api.put.mockResolvedValueOnce({ data: { success: true, avatar_url: '/avatars/presets/executive-3.png' } });
    await renderWithShell();

    await userEvent.click(screen.getByRole('radio', { name: 'Executive 3' }));

    await waitFor(() => expect(screen.getByAltText('Sidebar avatar')).toHaveAttribute('src', '/avatars/presets/executive-3.png'));
    expect(profileImg()).toHaveAttribute('src', '/avatars/presets/executive-3.png');
    expect(screen.getByRole('radio', { name: 'Executive 3' })).toHaveAttribute('aria-checked', 'true');
  });
});
