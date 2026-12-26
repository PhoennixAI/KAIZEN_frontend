'use client';

import { useEffect, useRef, useState } from 'react';
import api from '@/lib/api';
import { toast } from '@/lib/toast';

// Must match the backend allow-list (src/utils/avatarUpload.js). No SVG: it can carry script.
export const ACCEPTED_AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
// Must match AVATAR_PRESETS in the backend (src/modules/users/avatarPresets.js).
export const AVATAR_PRESETS = [1, 2, 3, 4].map((n) => ({
  id: `executive-${n}`,
  label: `Executive ${n}`,
  src: `/avatars/presets/executive-${n}.png`,
}));

const TYPE_ERROR = 'Profile photo must be a JPEG, PNG or WebP image.';
const SIZE_ERROR = 'Profile photo must be 2 MB or smaller.';

const serverMessage = (err: unknown) =>
  (err as { response?: { data?: { message?: string } } }).response?.data?.message;

interface ChangeAvatarModalProps {
  isOpen: boolean;
  onClose: () => void;
  name: string;
  email: string;
  avatarSrc: string | null;
  /** Called with the backend's avatar_url after a successful upload or preset change. */
  onAvatarChange: (avatarUrl: string) => void;
}

const captionText = 'text-[#6B7477] dark:text-caption-dark';

export function ChangeAvatarModal({ isOpen, onClose, name, email, avatarSrc, onAvatarChange }: ChangeAvatarModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const uploadFile = async (file: File | undefined) => {
    if (!file || isBusy) return;
    if (!ACCEPTED_AVATAR_TYPES.includes(file.type)) return setError(TYPE_ERROR);
    if (file.size > MAX_AVATAR_BYTES) return setError(SIZE_ERROR);

    setError('');
    setIsBusy(true);
    const formData = new FormData();
    formData.append('avatar', file);
    try {
      const res = await api.post('/users/me/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      onAvatarChange(res.data.avatar_url);
      toast.success('Photo updated');
    } catch (err) {
      console.error('Avatar upload failed', err);
      setError(serverMessage(err) || 'Upload failed. Please try a different image.');
    } finally {
      setIsBusy(false);
    }
  };

  // Preset buttons are disabled while busy, so no re-entry guard is needed here.
  const choosePreset = async (presetId: string) => {
    setError('');
    setIsBusy(true);
    try {
      const res = await api.put('/users/me/avatar/preset', { preset: presetId });
      onAvatarChange(res.data.avatar_url);
      toast.success('Avatar updated');
    } catch (err) {
      console.error('Avatar preset failed', err);
      setError(serverMessage(err) || 'Could not update your avatar. Please try again.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    uploadFile(e.dataTransfer.files[0]);
  };

  return (
    <div
      className="fixed inset-0 z-70 flex items-center justify-center p-4 bg-ink/50 dark:bg-black/70 backdrop-blur-xs animate-fadeIn"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="change-avatar-title"
        aria-busy={isBusy}
        className="flex w-full max-w-[440px] flex-col gap-3 overflow-hidden rounded-[12px] bg-white outline-none shadow-2xl dark:border dark:border-stone/20 dark:bg-[#1A1F22] animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex h-[61px] shrink-0 items-center justify-between border-b-[0.5px] border-stone px-5 dark:border-stone/20">
          <h2 id="change-avatar-title" className="font-body text-[16px] leading-[1.5] text-ink dark:text-off-white">
            Change Profile Avatar
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-8 items-center justify-center rounded-lg border border-stone transition-colors hover:bg-fog dark:border-stone/30 dark:hover:bg-stone/10"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons/settings/cancel-01.svg" alt="" width={20} height={20} className="dark:invert" />
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-col gap-6 px-4 py-2.5 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate font-mono text-[13px] font-medium text-white">
              {avatarSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatarSrc} alt="Current avatar" width={40} height={40} className="size-full object-cover" />
              ) : (
                <span aria-hidden="true">{initials}</span>
              )}
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <div className={`font-body text-[13px] leading-[18px] ${captionText}`}>
                <p className="truncate font-semibold">{name}</p>
                <p className="truncate font-light">{email}</p>
              </div>
              <p className="font-body text-[11px] leading-[14px] text-[#ABA944]">
                Recommended: 256 x 256px square JPEG, PNG or WebP, up to 2 MB.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              aria-describedby={error ? 'change-avatar-error' : undefined}
              className={`flex w-full flex-col items-center gap-3 rounded-lg border p-5 text-center transition-colors focus-visible:border-[#ABA944] focus-visible:outline-none disabled:cursor-progress disabled:opacity-70 ${
                isDragging
                  ? 'border-solid border-[#ABA944] bg-[#ABA944]/10'
                  : 'border-dashed border-stone bg-[#F9F9F9] hover:border-[#ABA944] dark:border-stone/30 dark:bg-[#252C30]'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/icons/settings/upload-01.svg" alt="" width={20} height={20} />
              <span className={`font-body text-[13px] leading-[18px] ${captionText}`}>
                <span className="block font-semibold">{isBusy ? 'Saving…' : 'Click to upload New Image'}</span>
                <span className="block font-light">Drag and drop or browse from file system</span>
              </span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED_AVATAR_TYPES.join(',')}
              className="hidden"
              data-testid="avatar-file-input"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                uploadFile(file);
              }}
            />
            {error && (
              <p id="change-avatar-error" role="alert" className="font-body text-[12px] leading-4 text-[#C2413B] dark:text-[#F28B85]">
                {error}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-3">
            <p className={`font-mono text-[12px] font-medium leading-[14px] ${captionText}`}>Or choose executive avatar preset:</p>
            <div role="radiogroup" aria-label="Executive avatar presets" className="grid grid-cols-4 gap-2 sm:gap-3">
              {AVATAR_PRESETS.map((preset) => {
                const selected = avatarSrc === preset.src;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={isBusy}
                    onClick={() => choosePreset(preset.id)}
                    className={`flex min-w-0 flex-col items-center gap-1 rounded-[4px] border-[1.5px] bg-[rgba(249,249,249,0.95)] p-1.5 transition-colors disabled:cursor-progress dark:bg-[#252C30] ${
                      selected ? 'border-[#ABA944]' : 'border-transparent hover:border-stone dark:hover:border-stone/40'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={preset.src} alt="" width={32} height={32} className="size-8 rounded-full" />
                    <span className={`whitespace-nowrap font-mono text-[10px] font-medium leading-[14px] sm:text-[11px] ${captionText}`}>
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex h-[61px] shrink-0 items-center justify-end border-t-[0.5px] border-stone px-5 dark:border-stone/20">
          <button
            type="button"
            onClick={onClose}
            className={`h-[29px] min-w-[77px] rounded-[4.8px] border-[0.6px] border-stone px-3 font-body text-[12px] font-semibold transition-colors hover:bg-fog dark:border-stone/30 dark:hover:bg-stone/10 ${captionText}`}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
