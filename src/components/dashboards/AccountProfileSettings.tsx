'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import api from '@/lib/api';
import { toast } from '@/lib/toast';
import { toAssetUrl } from '@/lib/assetUrl';
import { emitProfileUpdated } from '@/lib/profileEvents';

const LANGUAGE_OPTIONS = ['English (US)', 'English (UK)', 'French', 'German', 'Japanese'];
const DEFAULT_LANGUAGE = 'English (UK)';
// Must match the backend allow-list (src/utils/avatarUpload.js). No SVG: it can carry script.
const ACCEPTED_AVATAR_TYPES = 'image/jpeg,image/png,image/webp';

interface ProfileForm {
  fullName: string;
  jobTitle: string;
  email: string;
  preferredLanguage: string;
  timezone: string;
}

const labelClass = 'font-display text-[14px] leading-[1.55] tracking-[0.56px] uppercase text-ink';
const inputClass =
  'h-10 w-full rounded-lg border border-stone bg-white px-3 font-body text-[16px] leading-6 text-[#6B7477] outline-none transition-colors focus:border-slate disabled:cursor-not-allowed';

export function AccountProfileSettings() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<ProfileForm>({
    fullName: '',
    jobTitle: '',
    email: '',
    preferredLanguage: DEFAULT_LANGUAGE,
    timezone: '',
  });
  const [avatarSrc, setAvatarSrc] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  // Never allow editing/saving a form that wasn't populated from the server,
  // or Save would overwrite stored values with blanks.
  const isLocked = isLoading || loadFailed;

  // State updates happen only in the async callbacks, so this is safe to call from an effect.
  const loadProfile = useCallback(() => {
    api
      .get('/auth/me')
      .then((res) => {
        const u = res.data?.data?.user;
        if (!u) throw new Error('Profile response had no user');
        setForm({
          fullName: [u.first_name, u.last_name].filter(Boolean).join(' '),
          jobTitle: u.job_title || '',
          email: u.email || '',
          preferredLanguage: LANGUAGE_OPTIONS.includes(u.preferred_language) ? u.preferred_language : DEFAULT_LANGUAGE,
          timezone: u.timezone || '',
        });
        setAvatarSrc(toAssetUrl(u.avatar_url));
      })
      .catch((err) => {
        console.error('Failed to load profile', err);
        setLoadFailed(true);
      })
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const retryLoad = () => {
    setIsLoading(true);
    setLoadFailed(false);
    loadProfile();
  };

  const updateField = (field: keyof ProfileForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('avatar', file);

    try {
      const res = await api.post('/users/me/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data?.success) {
        setAvatarSrc(toAssetUrl(res.data.avatar_url));
        emitProfileUpdated({ avatar_url: res.data.avatar_url });
        toast.success('Photo updated');
      }
    } catch (err) {
      console.error('Avatar upload failed', err);
      const serverMessage = (err as { response?: { data?: { message?: string } } }).response?.data?.message;
      toast.error('Upload failed', serverMessage || 'Please try a different image.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async () => {
    const [firstName, ...rest] = form.fullName.trim().split(/\s+/);
    setIsSaving(true);
    try {
      await api.put('/users/me', {
        first_name: firstName || undefined,
        // Always send last_name (possibly '') so a one-word name clears the old surname
        last_name: firstName ? rest.join(' ') : undefined,
        job_title: form.jobTitle,
        preferred_language: form.preferredLanguage,
        timezone: form.timezone,
      });
      toast.success('Profile saved');
    } catch (err) {
      console.error('Failed to save profile', err);
      toast.error('Save failed', 'Your changes were not saved.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-12 p-6 sm:p-12 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex flex-col gap-3">
        <h2 className="font-display font-bold text-[26.667px] leading-8 text-ink dark:text-white">Account / Profile</h2>
        <p className="font-body text-[14px] leading-4 text-[#6B7477]">Your Identity and Profile Credentials Across Kaizen OS.</p>
      </div>

      {loadFailed && (
        <div role="alert" className="flex max-w-[800px] items-center justify-between gap-3 rounded-lg border border-[rgba(246,76,76,0.4)] bg-[rgba(246,76,76,0.06)] px-4 py-3">
          <p className="font-body text-[14px] text-ink">We couldn&apos;t load your profile, so editing is paused to avoid overwriting it.</p>
          <button
            type="button"
            onClick={retryLoad}
            className="h-8 shrink-0 rounded-[4.322px] border border-stone/50 bg-fog px-3 font-mono text-[11px] font-medium text-ink-2 transition-colors hover:bg-stone/40"
          >
            Retry
          </button>
        </div>
      )}

      <div className="flex flex-col gap-8 max-w-[800px]">
        {/* Profile Photo Row */}
        <div className="flex items-center gap-3">
          <div className="size-[70px] shrink-0 overflow-hidden rounded-full bg-fog">
            {avatarSrc && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatarSrc} alt="Profile photo" width={70} height={70} className="size-full object-cover" />
            )}
          </div>
          <div className="flex flex-1 flex-col gap-1 min-w-0">
            <div className="flex items-start gap-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="flex h-7 items-center justify-center gap-1.5 rounded-[4.322px] border border-stone/50 bg-fog px-3 font-mono text-[11px] font-medium text-ink-2 transition-colors hover:bg-stone/40 disabled:opacity-60"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/icons/settings/download-01.svg" alt="" className="size-3" />
                {isUploading ? 'Uploading…' : 'Change Photo'}
              </button>
              <button
                type="button"
                disabled
                title="Removing a photo is not available yet"
                className="flex h-7 items-center justify-center rounded-[4.322px] border border-[rgba(246,76,76,0.4)] px-3 font-mono text-[11px] font-medium text-[rgba(246,76,76,0.6)] disabled:cursor-not-allowed"
              >
                Remove
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_AVATAR_TYPES}
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>
            <p className="font-body text-[11px] leading-4 text-[#6B7477]">Recommended: 256 x 256px square JPEG, PNG or WebP, up to 2 MB.</p>
          </div>
        </div>

        {/* Profile Form */}
        <div className="flex flex-col gap-8">
          <div className="flex flex-col sm:flex-row gap-6">
            <label className="flex flex-1 flex-col gap-2">
              <span className={labelClass}>Full Name</span>
              <input type="text" value={form.fullName} onChange={updateField('fullName')} disabled={isLocked} className={inputClass} />
            </label>
            <label className="flex flex-1 flex-col gap-2">
              <span className={labelClass}>Job Title</span>
              <input type="text" value={form.jobTitle} onChange={updateField('jobTitle')} disabled={isLocked} className={inputClass} />
            </label>
          </div>

          <label className="flex flex-col gap-2">
            <span className={labelClass}>Email address</span>
            <input type="email" value={form.email} readOnly disabled className={inputClass} />
          </label>

          <div className="flex flex-col sm:flex-row gap-6">
            <label className="flex flex-1 flex-col gap-2">
              <span className={labelClass}>Preferred language</span>
              <div className="relative">
                <select
                  value={form.preferredLanguage}
                  onChange={updateField('preferredLanguage')}
                  disabled={isLocked}
                  className={`${inputClass} appearance-none pr-10 cursor-pointer`}
                >
                  {LANGUAGE_OPTIONS.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/icons/settings/chevron-down.svg"
                  alt=""
                  width={24}
                  height={24}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                />
              </div>
            </label>
            <label className="flex flex-1 flex-col gap-2">
              <span className={labelClass}>Timezone</span>
              <input type="text" value={form.timezone} onChange={updateField('timezone')} disabled={isLocked} placeholder="GMT +1" className={inputClass} />
            </label>
          </div>
        </div>

        {/* Profile Actions */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving || isLocked}
            className="h-12 rounded-[6.4px] bg-slate px-2 font-mono text-[16.8px] font-medium leading-none tracking-[-0.168px] text-white transition-colors hover:bg-slate-dark disabled:opacity-60"
          >
            {isSaving ? 'Saving…' : 'Save Profile'}
          </button>
          <button
            type="button"
            disabled
            title="Account deletion is not available yet"
            className="flex items-center justify-center gap-2 rounded-[4.322px] border-[1.274px] border-[rgba(246,76,76,0.4)] px-5 py-[13px] font-mono text-[14.32px] font-medium text-[rgba(246,76,76,0.6)] disabled:cursor-not-allowed"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons/settings/delete-01.svg" alt="" className="size-[15.4px]" />
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
}
