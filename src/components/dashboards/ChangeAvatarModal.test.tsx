import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AVATAR_PRESETS, ChangeAvatarModal, MAX_AVATAR_BYTES } from './ChangeAvatarModal';

const api = vi.hoisted(() => ({ post: vi.fn(), put: vi.fn() }));
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock('@/lib/api', () => ({ default: api }));
vi.mock('@/lib/toast', () => ({ toast }));

const file = (type = 'image/png', size = 16, name = 'me.png') => {
  const f = new File([new Uint8Array(16)], name, { type });
  Object.defineProperty(f, 'size', { value: size });
  return f;
};

const setup = (props: Partial<React.ComponentProps<typeof ChangeAvatarModal>> = {}) => {
  const onClose = vi.fn();
  const onAvatarChange = vi.fn();
  const utils = render(
    <ChangeAvatarModal
      isOpen
      onClose={onClose}
      onAvatarChange={onAvatarChange}
      name="Ada King Lovelace"
      email="ada@phoennixai.com"
      avatarSrc={null}
      {...props}
    />
  );
  return { ...utils, onClose, onAvatarChange };
};

const dropZone = () => screen.getByRole('button', { name: /click to upload new image|saving/i });
const fileInput = () => screen.getByTestId('avatar-file-input') as HTMLInputElement;
const preset = (label: string) => screen.getByRole('radio', { name: label });

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('ChangeAvatarModal: rendering', () => {
  it('renders nothing when closed', () => {
    const { container } = setup({ isOpen: false });
    expect(container).toBeEmptyDOMElement();
  });

  it('shows the Figma layout: title, user, guidance, upload area, presets, Close', () => {
    setup();
    expect(screen.getByRole('dialog', { name: 'Change Profile Avatar' })).toHaveFocus();
    expect(screen.getByText('Ada King Lovelace')).toBeInTheDocument();
    expect(screen.getByText('ada@phoennixai.com')).toBeInTheDocument();
    expect(screen.getByText('Recommended: 256 x 256px square JPEG, PNG or WebP, up to 2 MB.')).toBeInTheDocument();
    expect(screen.getByText('Drag and drop or browse from file system')).toBeInTheDocument();
    expect(screen.getByText('Or choose executive avatar preset:')).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(4);
    expect(fileInput()).toHaveAttribute('accept', 'image/jpeg,image/png,image/webp');
  });

  it('shows up to two initials when there is no avatar', () => {
    setup();
    expect(screen.getByText('AK')).toBeInTheDocument();
    expect(screen.queryByAltText('Current avatar')).not.toBeInTheDocument();
  });

  it('shows the current avatar and marks a matching preset as selected', () => {
    setup({ avatarSrc: '/avatars/presets/executive-3.png' });
    expect(screen.getByAltText('Current avatar')).toHaveAttribute('src', '/avatars/presets/executive-3.png');
    expect(preset('Executive 3')).toHaveAttribute('aria-checked', 'true');
    expect(preset('Executive 1')).toHaveAttribute('aria-checked', 'false');
  });

  it('presets match the backend allow-list and the assets in public/', () => {
    expect(AVATAR_PRESETS).toEqual([1, 2, 3, 4].map((n) => ({ id: `executive-${n}`, label: `Executive ${n}`, src: `/avatars/presets/executive-${n}.png` })));
  });
});

describe('ChangeAvatarModal: closing', () => {
  it.each([
    // Both the header X (aria-label) and the footer button are named "Close"; the X comes first.
    ['the X button', () => userEvent.click(screen.getAllByRole('button', { name: 'Close' })[0])],
    ['the footer Close button', () => userEvent.click(screen.getAllByRole('button', { name: 'Close' })[1])],
    ['Escape', () => userEvent.keyboard('{Escape}')],
    ['clicking the backdrop', () => userEvent.click(screen.getByRole('dialog').parentElement!)],
  ])('closes via %s', async (_label, act) => {
    const { onClose } = setup();
    await act();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not close when clicking inside the dialog or pressing other keys', async () => {
    const { onClose } = setup();
    await userEvent.click(screen.getByText('Change Profile Avatar'));
    await userEvent.keyboard('{Enter}');
    expect(onClose).not.toHaveBeenCalled();
  });

  it('stops listening for Escape once closed', async () => {
    const { onClose, rerender } = setup();
    rerender(<ChangeAvatarModal isOpen={false} onClose={onClose} onAvatarChange={vi.fn()} name="" email="" avatarSrc={null} />);
    await userEvent.keyboard('{Escape}');
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe('ChangeAvatarModal: upload', () => {
  it('opens the file picker from the upload area', async () => {
    setup();
    const click = vi.spyOn(fileInput(), 'click');
    await userEvent.click(dropZone());
    expect(click).toHaveBeenCalled();
  });

  it('uploads a chosen file and reports the new avatar', async () => {
    api.post.mockResolvedValueOnce({ data: { success: true, avatar_url: '/uploads/avatar-new.png' } });
    const { onAvatarChange } = setup();

    await userEvent.upload(fileInput(), file());

    await waitFor(() => expect(onAvatarChange).toHaveBeenCalledWith('/uploads/avatar-new.png'));
    const [url, body, config] = api.post.mock.calls[0];
    expect(url).toBe('/users/me/avatar');
    expect((body as FormData).get('avatar')).toBeInstanceOf(File);
    expect(config).toEqual({ headers: { 'Content-Type': 'multipart/form-data' } });
    expect(toast.success).toHaveBeenCalledWith('Photo updated');
    expect(fileInput().value).toBe('');
  });

  it('uploads a dropped file, highlighting the area while dragging', async () => {
    api.post.mockResolvedValueOnce({ data: { success: true, avatar_url: '/uploads/dropped.webp' } });
    const { onAvatarChange } = setup();

    fireEvent.dragOver(dropZone());
    expect(dropZone().className).toContain('border-solid');
    fireEvent.dragLeave(dropZone());
    expect(dropZone().className).toContain('border-dashed');
    fireEvent.dragOver(dropZone());
    fireEvent.drop(dropZone(), { dataTransfer: { files: [file('image/webp', 16, 'a.webp')] } });

    expect(dropZone().className).toContain('border-dashed');
    await waitFor(() => expect(onAvatarChange).toHaveBeenCalledWith('/uploads/dropped.webp'));
  });

  it('shows Saving… and locks the controls while uploading; ignores drops meanwhile', async () => {
    let resolve!: (v: unknown) => void;
    api.post.mockReturnValueOnce(new Promise((r) => (resolve = r)));
    setup();

    await userEvent.upload(fileInput(), file());
    expect(dropZone()).toHaveTextContent('Saving…');
    expect(dropZone()).toBeDisabled();
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-busy', 'true');
    for (const r of screen.getAllByRole('radio')) expect(r).toBeDisabled();

    fireEvent.drop(dropZone(), { dataTransfer: { files: [file()] } });
    expect(api.post).toHaveBeenCalledTimes(1);

    resolve({ data: { success: true, avatar_url: '/uploads/x.png' } });
    await waitFor(() => expect(dropZone()).toBeEnabled());
    expect(dropZone()).toHaveTextContent('Click to upload New Image');
  });

  it.each([
    ['an SVG', file('image/svg+xml', 16, 'x.svg'), 'Profile photo must be a JPEG, PNG or WebP image.'],
    ['a GIF', file('image/gif', 16, 'x.gif'), 'Profile photo must be a JPEG, PNG or WebP image.'],
    ['a file over 2 MB', file('image/png', MAX_AVATAR_BYTES + 1), 'Profile photo must be 2 MB or smaller.'],
  ])('rejects %s before uploading', async (_label, f, message) => {
    setup();
    fireEvent.drop(dropZone(), { dataTransfer: { files: [f] } });

    expect(screen.getByRole('alert')).toHaveTextContent(message);
    expect(dropZone()).toHaveAttribute('aria-describedby', 'change-avatar-error');
    expect(api.post).not.toHaveBeenCalled();
  });

  it('accepts a file of exactly 2 MB', async () => {
    api.post.mockResolvedValueOnce({ data: { success: true, avatar_url: '/uploads/max.png' } });
    const { onAvatarChange } = setup();
    fireEvent.drop(dropZone(), { dataTransfer: { files: [file('image/png', MAX_AVATAR_BYTES)] } });
    await waitFor(() => expect(onAvatarChange).toHaveBeenCalledWith('/uploads/max.png'));
  });

  it('clears a previous error on the next valid attempt', async () => {
    api.post.mockResolvedValueOnce({ data: { success: true, avatar_url: '/uploads/ok.png' } });
    setup();
    fireEvent.drop(dropZone(), { dataTransfer: { files: [file('image/gif')] } });
    expect(screen.getByRole('alert')).toBeInTheDocument();

    await userEvent.upload(fileInput(), file());
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
  });

  it('ignores an empty selection or drop', () => {
    setup();
    fireEvent.change(fileInput(), { target: { files: [] } });
    fireEvent.drop(dropZone(), { dataTransfer: { files: [] } });
    expect(api.post).not.toHaveBeenCalled();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it("shows the server's rejection reason", async () => {
    api.post.mockRejectedValueOnce({ response: { data: { message: 'Profile photo must be a JPEG, PNG or WebP image.' } } });
    const { onAvatarChange } = setup();
    await userEvent.upload(fileInput(), file());

    expect(await screen.findByRole('alert')).toHaveTextContent('Profile photo must be a JPEG, PNG or WebP image.');
    expect(onAvatarChange).not.toHaveBeenCalled();
  });

  it('falls back to a generic message on network errors', async () => {
    api.post.mockRejectedValueOnce(new Error('Network Error'));
    setup();
    await userEvent.upload(fileInput(), file());

    expect(await screen.findByRole('alert')).toHaveTextContent('Upload failed. Please try a different image.');
  });
});

describe('ChangeAvatarModal: presets', () => {
  it('saves a preset immediately', async () => {
    api.put.mockResolvedValueOnce({ data: { success: true, avatar_url: '/avatars/presets/executive-2.png' } });
    const { onAvatarChange } = setup();

    await userEvent.click(preset('Executive 2'));

    await waitFor(() => expect(onAvatarChange).toHaveBeenCalledWith('/avatars/presets/executive-2.png'));
    expect(api.put).toHaveBeenCalledWith('/users/me/avatar/preset', { preset: 'executive-2' });
    expect(toast.success).toHaveBeenCalledWith('Avatar updated');
  });

  it("shows the server's message if a preset is rejected", async () => {
    api.put.mockRejectedValueOnce({ response: { data: { message: 'preset must be one of: executive-1' } } });
    setup();
    await userEvent.click(preset('Executive 4'));

    expect(await screen.findByRole('alert')).toHaveTextContent('preset must be one of: executive-1');
    expect(preset('Executive 4')).toBeEnabled();
  });

  it('falls back to a generic message if saving a preset fails', async () => {
    api.put.mockRejectedValueOnce(new Error('Network Error'));
    const { onAvatarChange } = setup();
    await userEvent.click(preset('Executive 1'));

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not update your avatar. Please try again.');
    expect(onAvatarChange).not.toHaveBeenCalled();
  });
});
