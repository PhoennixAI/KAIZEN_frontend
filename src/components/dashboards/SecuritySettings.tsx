'use client';

import { useCallback, useEffect, useState } from 'react';
import { browserSupportsWebAuthn, startRegistration } from '@simplewebauthn/browser';
import api from '@/lib/api';
import { toast } from '@/lib/toast';

export interface SecuritySession {
  id: string;
  device: string;
  os: string;
  browser: string;
  type: 'desktop' | 'mobile' | 'tablet';
  ip_address: string | null;
  last_seen_at: string;
  is_current: boolean;
}

interface SecurityOverview {
  has_password: boolean;
  password_changed_at: string;
  two_factor_enabled: boolean;
  backup_codes_remaining: number;
  passkeys: Passkey[];
  api_keys: ApiKey[];
  sessions: SecuritySession[];
}

export interface ApiKey {
  id: string;
  name: string;
  key_prefix: string;
  created_at: string;
  expires_at: string;
  last_used_at: string | null;
  // Replaced by a newer key and working only until its grace window ends
  rotating: boolean;
}

export interface Passkey {
  id: string;
  name: string;
  created_at: string;
  last_used_at: string | null;
}

interface TwoFactorSetup {
  secret: string;
  qr_code: string;
}

const serverMessage = (err: unknown) =>
  (err as { response?: { data?: { message?: string } } }).response?.data?.message;

const DAY_MS = 24 * 60 * 60 * 1000;

export const daysAgoLabel = (iso: string, now = Date.now()) => {
  const days = Math.max(0, Math.floor((now - new Date(iso).getTime()) / DAY_MS));
  if (days === 0) return 'Last updated today';
  return `Last updated ${days} ${days === 1 ? 'day' : 'days'} ago`;
};

export const timeAgo = (iso: string, now = Date.now()) => {
  const minutes = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}min Ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}${hours === 1 ? 'hr' : 'hrs'} Ago`;
  const days = Math.floor(hours / 24);
  return `${days} ${days === 1 ? 'day' : 'days'} Ago`;
};

const HOUR_MS = 60 * 60 * 1000;

// "In 48 days", "In 1 day", "Today"
export const inDaysLabel = (iso: string, now = Date.now()) => {
  const days = Math.max(0, Math.floor((new Date(iso).getTime() - now) / DAY_MS));
  if (days === 0) return 'Today';
  return `In ${days} ${days === 1 ? 'day' : 'days'}`;
};

// "23 hrs", "1 hr" (never less than 1, so a key still working never reads as 0)
export const hoursLeftLabel = (iso: string, now = Date.now()) => {
  const hours = Math.max(1, Math.ceil((new Date(iso).getTime() - now) / HOUR_MS));
  return `${hours} ${hours === 1 ? 'hr' : 'hrs'}`;
};

// The next scheduled 90-day roll: the soonest expiry among keys that haven't been rotated yet
export const nextPolicyRoll = (keys: ApiKey[]) =>
  keys
    .filter((k) => !k.rotating)
    .map((k) => k.expires_at)
    .sort((a, b) => new Date(a).getTime() - new Date(b).getTime())[0] ?? null;

const cardClass = 'flex w-full flex-col gap-2.5 rounded-xl border border-stone/50 bg-white p-3 dark:border-stone/30 dark:bg-ink-2';
const headingClass = 'font-display font-bold text-[16px] leading-6 text-ink dark:text-off-white';
const descriptionClass = 'font-body text-[12px] leading-4 text-[#6B7477] dark:text-caption-dark';
const rowClass = 'flex w-full items-center gap-2 rounded-[6.4px] border-[0.8px] border-stone bg-stone/30 p-2 dark:border-stone/30 dark:bg-stone/10';
const smallButtonClass =
  'flex h-5 shrink-0 items-center justify-center gap-[3.981px] rounded-[4.977px] bg-fog px-[6.908px] font-mono text-[6.47px] font-medium text-ink-2 disabled:cursor-not-allowed disabled:opacity-60';
const fieldClass =
  'h-8 w-full rounded-[6.4px] border-[0.8px] border-stone bg-white px-2 font-body text-[12.8px] text-ink outline-none focus:border-slate';

function Toggle({
  checked,
  disabled,
  label,
  title,
  onClick,
}: {
  checked: boolean;
  disabled?: boolean;
  label: string;
  title?: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={`relative h-[18.235px] w-[30px] shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
        checked ? 'bg-slate' : 'bg-stone'
      }`}
    >
      <span
        className={`absolute top-[1.18px] size-[15.88px] rounded-full bg-white shadow-[0_1.76px_4.7px_rgba(0,0,0,0.15)] transition-[left] ${
          checked ? 'left-[12.94px]' : 'left-[1.18px]'
        }`}
      />
    </button>
  );
}

function ChangePasswordForm({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (next !== confirm) {
      setError('New passwords do not match.');
      return;
    }
    setError('');
    setIsSaving(true);
    try {
      await api.put('/users/me/password', { current_password: current, new_password: next });
      toast.success('Password updated', 'Other sessions have been signed out.');
      onDone();
    } catch (err) {
      setError(serverMessage(err) || 'Your password was not changed.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-2" aria-label="Change password">
      <label className="flex flex-col gap-1">
        <span className={descriptionClass}>Current password</span>
        <input type="password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} className={fieldClass} />
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="flex flex-1 flex-col gap-1">
          <span className={descriptionClass}>New password</span>
          <input type="password" autoComplete="new-password" required value={next} onChange={(e) => setNext(e.target.value)} className={fieldClass} />
        </label>
        <label className="flex flex-1 flex-col gap-1">
          <span className={descriptionClass}>Confirm new password</span>
          <input type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} className={fieldClass} />
        </label>
      </div>
      <p className="font-body text-[11px] leading-4 text-[#6B7477] dark:text-caption-dark">
        At least 8 characters, with an uppercase letter and a number. Other devices will be signed out.
      </p>
      {error && (
        <p role="alert" className="font-body text-[12px] text-[rgba(246,76,76,0.9)]">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isSaving}
          className="h-8 rounded-[6.4px] bg-slate px-3 font-mono text-[12px] font-medium text-white transition-colors hover:bg-slate-dark disabled:opacity-60"
        >
          {isSaving ? 'Updating…' : 'Update Password'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="h-8 rounded-[6.4px] border-[0.855px] border-stone px-3 font-mono text-[12px] font-medium text-ink-2 hover:bg-fog dark:border-stone/40 dark:text-off-white dark:hover:bg-stone/10"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

const codeFieldClass = `${fieldClass} max-w-[180px] font-mono tracking-[0.2em]`;
const primaryButtonClass =
  'h-8 rounded-[6.4px] bg-slate px-3 font-mono text-[12px] font-medium text-white transition-colors hover:bg-slate-dark disabled:opacity-60';
const secondaryButtonClass = 'h-8 rounded-[6.4px] border-[0.855px] border-stone px-3 font-mono text-[12px] font-medium text-ink-2 hover:bg-fog dark:border-stone/40 dark:text-off-white dark:hover:bg-stone/10';
// Same look as the Sign Out button on session rows
const rowButtonClass =
  'flex shrink-0 items-center justify-center rounded-[4.657px] border-[0.539px] border-stone px-[8.382px] py-[5.588px] font-mono text-[6.05px] font-medium text-ink-2 transition-colors hover:bg-fog disabled:opacity-60 dark:border-stone/40 dark:text-off-white dark:hover:bg-stone/10';

type TwoFactorStep = 'idle' | 'setup' | 'codes' | 'disable';

function BackupCodes({ codes, onDone }: { codes: string[]; onDone: () => void }) {
  const text = `Kaizen OS backup codes\nEach code works once.\n\n${codes.join('\n')}\n`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Backup codes copied');
    } catch {
      toast.error('Copy failed', 'Select the codes and copy them manually.');
    }
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'kaizen-backup-codes.txt';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex w-full flex-col gap-2" aria-label="Backup codes">
      <p className={descriptionClass}>
        Save these backup codes somewhere safe. Each one signs you in once if you lose your phone. They won&apos;t be shown again.
      </p>
      <ul className="grid grid-cols-2 gap-1 rounded-[6.4px] border-[0.8px] border-stone bg-stone/30 p-3 font-mono text-[12px] text-ink sm:grid-cols-5 dark:border-stone/30 dark:bg-stone/10 dark:text-off-white">
        {codes.map((code) => (
          <li key={code}>{code}</li>
        ))}
      </ul>
      <div className="flex gap-2">
        <button type="button" onClick={copy} className={secondaryButtonClass}>Copy</button>
        <button type="button" onClick={download} className={secondaryButtonClass}>Download</button>
        <button type="button" onClick={onDone} className={primaryButtonClass}>I&apos;ve saved them</button>
      </div>
    </div>
  );
}

function TwoFactorCard({ overview, onChanged }: { overview: SecurityOverview | null; onChanged: () => void }) {
  const [step, setStep] = useState<TwoFactorStep>('idle');
  const [setup, setSetup] = useState<TwoFactorSetup | null>(null);
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  const enabled = Boolean(overview?.two_factor_enabled);

  const reset = () => {
    setStep('idle');
    setSetup(null);
    setCode('');
    setPassword('');
    setError('');
  };

  const startSetup = async () => {
    setIsBusy(true);
    setError('');
    try {
      const res = await api.post('/users/me/2fa/setup');
      setSetup(res.data.data);
      setStep('setup');
    } catch (err) {
      toast.error('Could not start setup', serverMessage(err) || 'Please try again.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleToggle = () => {
    if (step !== 'idle') return;
    if (enabled) setStep('disable');
    else startSetup();
  };

  const submitEnable = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsBusy(true);
    setError('');
    try {
      const res = await api.post('/users/me/2fa/enable', { code });
      setBackupCodes(res.data.data.backup_codes);
      setSetup(null);
      setCode('');
      setStep('codes');
      onChanged();
    } catch (err) {
      setError(serverMessage(err) || 'Two-factor authentication was not turned on.');
    } finally {
      setIsBusy(false);
    }
  };

  const submitDisable = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsBusy(true);
    setError('');
    try {
      await api.post('/users/me/2fa/disable', { password, code });
      toast.success('Two-factor authentication is off');
      reset();
      onChanged();
    } catch (err) {
      setError(serverMessage(err) || 'Two-factor authentication is still on.');
    } finally {
      setIsBusy(false);
    }
  };

  const finishCodes = () => {
    setBackupCodes([]);
    setStep('idle');
    toast.success('Two-factor authentication is on', 'You\'ll be asked for a code when you sign in.');
  };

  const status = enabled
    ? `On. ${overview?.backup_codes_remaining ?? 0} backup ${overview?.backup_codes_remaining === 1 ? 'code' : 'codes'} left.`
    : 'Requires an authentication app confirmation on sign in';

  return (
    <section className={cardClass} aria-labelledby="security-mfa">
      <div className="flex w-full items-center gap-2.5">
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <h3 id="security-mfa" className={headingClass}>Multi-Factor Authentication (2FA)</h3>
          <p className={descriptionClass}>{status}</p>
        </div>
        <Toggle
          checked={enabled || step === 'codes'}
          disabled={!overview || isBusy || step !== 'idle'}
          label="Multi-factor authentication"
          onClick={handleToggle}
        />
      </div>

      {step === 'setup' && setup && (
        <form onSubmit={submitEnable} className="flex w-full flex-col gap-3" aria-label="Set up two-factor authentication">
          <p className={descriptionClass}>
            1. Scan this QR code with an authenticator app such as Google Authenticator, Microsoft Authenticator or 1Password.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={setup.qr_code} alt="QR code for your authenticator app" width={160} height={160} className="rounded-md border border-stone bg-white p-1" />
            <div className="flex min-w-0 flex-col gap-1">
              <p className={descriptionClass}>Can&apos;t scan it? Enter this key instead:</p>
              <code className="break-all rounded bg-stone/30 px-2 py-1 font-mono text-[12px] text-ink dark:bg-stone/10 dark:text-off-white" aria-label="Setup key">
                {setup.secret.match(/.{1,4}/g)?.join(' ')}
              </code>
            </div>
          </div>
          <label className="flex flex-col gap-1">
            <span className={descriptionClass}>2. Enter the 6-digit code from the app</span>
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              required
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              className={codeFieldClass}
            />
          </label>
          {error && (
            <p role="alert" className="font-body text-[12px] text-[rgba(246,76,76,0.9)]">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <button type="submit" disabled={isBusy || code.length !== 6} className={primaryButtonClass}>
              {isBusy ? 'Checking…' : 'Turn On'}
            </button>
            <button type="button" onClick={reset} className={secondaryButtonClass}>Cancel</button>
          </div>
        </form>
      )}

      {step === 'codes' && <BackupCodes codes={backupCodes} onDone={finishCodes} />}

      {step === 'disable' && (
        <form onSubmit={submitDisable} className="flex w-full flex-col gap-2" aria-label="Turn off two-factor authentication">
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="flex flex-1 flex-col gap-1">
              <span className={descriptionClass}>Password</span>
              <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={fieldClass} />
            </label>
            <label className="flex flex-1 flex-col gap-1">
              <span className={descriptionClass}>Authenticator or backup code</span>
              <input autoComplete="one-time-code" required value={code} onChange={(e) => setCode(e.target.value)} className={fieldClass} />
            </label>
          </div>
          {error && (
            <p role="alert" className="font-body text-[12px] text-[rgba(246,76,76,0.9)]">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <button type="submit" disabled={isBusy} className={primaryButtonClass}>
              {isBusy ? 'Turning off…' : 'Turn Off 2FA'}
            </button>
            <button type="button" onClick={reset} className={secondaryButtonClass}>Cancel</button>
          </div>
        </form>
      )}
    </section>
  );
}

// WebAuthn errors the user caused (closed the prompt, timed out) aren't failures worth alarming about
const isPasskeyCancel = (err: unknown) => (err as { name?: string })?.name === 'NotAllowedError' || (err as { name?: string })?.name === 'AbortError';

function PasskeysCard({ passkeys, onChanged }: { passkeys: Passkey[] | undefined; onChanged: () => void }) {
  const [isAdding, setIsAdding] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const supported = typeof window === 'undefined' || browserSupportsWebAuthn();

  const addPasskey = async () => {
    setIsAdding(true);
    try {
      const { data } = await api.post('/users/me/passkeys/register/options');
      const response = await startRegistration({ optionsJSON: data.data.options });
      const res = await api.post('/users/me/passkeys/register/verify', { challenge_id: data.data.challenge_id, response });
      toast.success('Passkey added', `${res.data.data.passkey.name}. You can now sign in with it.`);
      onChanged();
    } catch (err) {
      if (isPasskeyCancel(err)) return;
      const name = (err as { name?: string })?.name;
      if (name === 'InvalidStateError') {
        toast.error('Already added', 'This device already has a passkey for your account.');
      } else {
        toast.error('Passkey not added', serverMessage(err) || 'Your device could not create a passkey.');
      }
    } finally {
      setIsAdding(false);
    }
  };

  const removePasskey = async (passkey: Passkey) => {
    setRemovingId(passkey.id);
    try {
      await api.delete(`/users/me/passkeys/${passkey.id}`);
      toast.success('Passkey removed', passkey.name);
      onChanged();
    } catch (err) {
      toast.error('Remove failed', serverMessage(err) || 'The passkey is still active.');
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <section className={cardClass} aria-labelledby="security-passkeys">
      <div className="flex w-full items-center justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <h3 id="security-passkeys" className={headingClass}>Passkey Biometrics</h3>
          <p className={descriptionClass}>
            {supported ? 'Hardware tokens and device biometric credentials' : 'This browser does not support passkeys.'}
          </p>
        </div>
        <button type="button" onClick={addPasskey} disabled={!passkeys || isAdding || !supported} className={smallButtonClass}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/settings/plus-sign.svg" alt="" width={7.46} height={7.46} />
          {isAdding ? 'Waiting for device…' : 'Add Passkey'}
        </button>
      </div>
      {passkeys?.length === 0 && (
        <div className={`${rowClass} h-8`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/settings/finger-print.svg" alt="" width={11.08} height={11.08} className="shrink-0" />
          <p className="min-w-0 flex-1 font-body text-[12.8px] leading-[19.2px] text-[#A0A9AB] dark:text-caption-dark">No passkeys registered</p>
        </div>
      )}
      {passkeys?.map((passkey) => (
        <div key={passkey.id} className={rowClass} data-testid="passkey-row">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/settings/finger-print.svg" alt="" width={11.08} height={11.08} className="shrink-0" />
          <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 font-body">
            <p className="truncate text-[12.8px] leading-[19.2px] text-[#6B7477] dark:text-off-white">{passkey.name}</p>
            <p className="text-[8px] leading-3 text-[#A0A9AB] dark:text-caption-dark">
              {passkey.last_used_at ? `Last used ${timeAgo(passkey.last_used_at).toLowerCase()}` : 'Not used yet'}
            </p>
          </div>
          <p className="shrink-0 font-body text-[8px] leading-[19.2px] text-[#ABA944] dark:text-olive-bright">Active</p>
          <button
            type="button"
            onClick={() => removePasskey(passkey)}
            disabled={removingId === passkey.id}
            aria-label={`Remove passkey ${passkey.name}`}
            className="flex shrink-0 items-center justify-center rounded-[4.657px] border-[0.539px] border-[rgba(246,76,76,0.4)] px-[8.382px] py-[5.588px] font-mono text-[6.05px] font-medium text-[rgba(246,76,76,0.9)] transition-colors hover:bg-[rgba(246,76,76,0.06)] disabled:opacity-60 dark:text-danger-bright"
          >
            {removingId === passkey.id ? 'Removing…' : 'Remove'}
          </button>
        </div>
      ))}
    </section>
  );
}

interface RevealedKey {
  key: string;
  name: string;
  // When rotating: the old key's end of grace
  previousExpiresAt?: string;
}

function ApiKeysCard({ apiKeys, onChanged }: { apiKeys: ApiKey[] | undefined; onChanged: () => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<RevealedKey | null>(null);

  const activeCount = apiKeys?.length ?? 0;
  const nextRoll = apiKeys ? nextPolicyRoll(apiKeys) : null;

  const createKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    try {
      const res = await api.post('/users/me/api-keys', { name: name.trim() || undefined });
      setRevealed({ key: res.data.data.key, name: res.data.data.api_key.name });
      setName('');
      onChanged();
    } catch (err) {
      toast.error('Key not created', serverMessage(err) || 'Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const rotateKey = async (apiKey: ApiKey) => {
    setBusyId(apiKey.id);
    try {
      const res = await api.post(`/users/me/api-keys/${apiKey.id}/rotate`);
      setRevealed({ key: res.data.data.key, name: apiKey.name, previousExpiresAt: res.data.data.previous.expires_at });
      onChanged();
    } catch (err) {
      toast.error('Key not rotated', serverMessage(err) || 'Please try again.');
    } finally {
      setBusyId(null);
    }
  };

  const revokeKey = async (apiKey: ApiKey) => {
    setBusyId(apiKey.id);
    try {
      await api.delete(`/users/me/api-keys/${apiKey.id}`);
      toast.success('API key revoked', `${apiKey.name} no longer works.`);
      setConfirmingId(null);
      onChanged();
    } catch (err) {
      toast.error('Key not revoked', serverMessage(err) || 'It still works.');
    } finally {
      setBusyId(null);
    }
  };

  const copyKey = async () => {
    if (!revealed) return;
    try {
      await navigator.clipboard.writeText(revealed.key);
      toast.success('API key copied');
    } catch {
      toast.error('Copy failed', 'Select the key and copy it manually.');
    }
  };

  const keyStatus = (apiKey: ApiKey) => {
    if (apiKey.rotating) {
      return `Rotating out: stops working in ${hoursLeftLabel(apiKey.expires_at)}`;
    }
    const used = apiKey.last_used_at ? `Last used ${timeAgo(apiKey.last_used_at).toLowerCase()}` : 'Not used yet';
    return `${used} - Rolls ${inDaysLabel(apiKey.expires_at).toLowerCase()}`;
  };

  return (
    <section className={cardClass} aria-labelledby="security-api-keys">
      <div className="flex w-full items-center justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <h3 id="security-api-keys" className={headingClass}>API Keys &amp; Cryptographic Rotation</h3>
          <p className={descriptionClass}>Zero-downtime dual-key rotation grace windows, scheduled 90-day rolls, and MCP servers.</p>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          disabled={!apiKeys}
          aria-expanded={isOpen}
          aria-controls="security-api-keys-panel"
          className={smallButtonClass}
        >
          {isOpen ? 'Done' : 'Manage Keys'}
        </button>
      </div>
      <div className={`${rowClass} text-center font-mono text-[7px] font-medium`}>
        <p className="flex-1">
          <span className="text-[#BABABA] dark:text-caption-dark">Active Secrets:</span>{' '}
          <span className="text-[#6B7477] dark:text-off-white" data-testid="api-keys-active">
            {apiKeys ? `${activeCount} ${activeCount === 1 ? 'Token' : 'Tokens'}` : '—'}
          </span>
        </p>
        <p className="flex-1">
          <span className="text-[#BABABA] dark:text-caption-dark">Next Policy Roll:</span>{' '}
          <span className="text-[#6B7477] dark:text-off-white" data-testid="api-keys-next-roll">{nextRoll ? inDaysLabel(nextRoll) : '—'}</span>
        </p>
        <p className="flex-1">
          <span className="text-[#BABABA] dark:text-caption-dark">Zero - </span>
          <span className="text-[#ABA944] dark:text-olive-bright">Downtime</span>
        </p>
      </div>

      {revealed && (
        <div role="status" className="flex w-full flex-col gap-2 rounded-[6.4px] border-[0.8px] border-[#ABA944]/60 bg-[#ABA944]/10 p-3" aria-label="New API key">
          <p className="font-body text-[12px] leading-4 text-ink dark:text-off-white">
            <strong>{revealed.name}</strong>: copy this key now. It won&apos;t be shown again.
          </p>
          <code className="break-all rounded bg-white px-2 py-1 font-mono text-[12px] text-ink dark:bg-ink dark:text-off-white" data-testid="api-key-secret">
            {revealed.key}
          </code>
          {revealed.previousExpiresAt && (
            <p className={descriptionClass}>
              The old key keeps working until {new Date(revealed.previousExpiresAt).toLocaleString()}, so you can switch over without downtime.
            </p>
          )}
          <div className="flex gap-2">
            <button type="button" onClick={copyKey} className={secondaryButtonClass}>Copy</button>
            <button type="button" onClick={() => setRevealed(null)} className={primaryButtonClass}>I&apos;ve saved it</button>
          </div>
        </div>
      )}

      {isOpen && (
        <div id="security-api-keys-panel" className="flex w-full flex-col gap-2.5">
          <p className={descriptionClass}>
            Use a key as <code className="font-mono">Authorization: Bearer &lt;key&gt;</code>{' '}
            from scripts, integrations and MCP servers. It acts as you, except that it can&apos;t change security settings. Keys roll every 90 days; rotating one keeps the old key working for 24 hours.
          </p>
          <form onSubmit={createKey} className="flex w-full flex-col gap-2 sm:flex-row sm:items-end" aria-label="Create API key">
            <label className="flex flex-1 flex-col gap-1">
              <span className={descriptionClass}>Key name</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
                placeholder="e.g. CI pipeline, MCP server"
                className={fieldClass}
              />
            </label>
            <button type="submit" disabled={isCreating} className={primaryButtonClass}>
              {isCreating ? 'Creating…' : 'Create Key'}
            </button>
          </form>

          {apiKeys?.length === 0 && (
            <div className={`${rowClass} h-8`}>
              <p className="font-body text-[12.8px] leading-[19.2px] text-[#A0A9AB] dark:text-caption-dark">No API keys yet</p>
            </div>
          )}
          {apiKeys?.map((apiKey) => (
            <div key={apiKey.id} className={rowClass} data-testid="api-key-row">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/icons/settings/key-01.svg" alt="" width={11.08} height={11.08} className="shrink-0 dark:invert" />
              <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 font-body">
                <p className="truncate text-[12.8px] leading-[19.2px] text-[#6B7477] dark:text-off-white">
                  {apiKey.name} <span className="font-mono text-[10px] text-[#A0A9AB] dark:text-caption-dark">{apiKey.key_prefix}…</span>
                </p>
                <p className="text-[8px] leading-3 text-[#A0A9AB] dark:text-caption-dark">{keyStatus(apiKey)}</p>
              </div>
              {confirmingId === apiKey.id ? (
                <>
                  <button
                    type="button"
                    onClick={() => revokeKey(apiKey)}
                    disabled={busyId === apiKey.id}
                    aria-label={`Confirm revoking ${apiKey.name}`}
                    className="flex shrink-0 items-center justify-center rounded-[4.657px] bg-[rgba(246,76,76,0.9)] px-[8.382px] py-[5.588px] font-mono text-[6.05px] font-medium text-white disabled:opacity-60"
                  >
                    {busyId === apiKey.id ? 'Revoking…' : 'Revoke Now'}
                  </button>
                  <button type="button" onClick={() => setConfirmingId(null)} className={rowButtonClass}>
                    Keep
                  </button>
                </>
              ) : (
                <>
                  {!apiKey.rotating && (
                    <button
                      type="button"
                      onClick={() => rotateKey(apiKey)}
                      disabled={busyId === apiKey.id}
                      aria-label={`Rotate ${apiKey.name}`}
                      className={rowButtonClass}
                    >
                      {busyId === apiKey.id ? 'Rotating…' : 'Rotate'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setConfirmingId(apiKey.id)}
                    aria-label={`Revoke ${apiKey.name}`}
                    className="flex shrink-0 items-center justify-center rounded-[4.657px] border-[0.539px] border-[rgba(246,76,76,0.4)] px-[8.382px] py-[5.588px] font-mono text-[6.05px] font-medium text-[rgba(246,76,76,0.9)] transition-colors hover:bg-[rgba(246,76,76,0.06)] dark:text-danger-bright"
                  >
                    Revoke
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function SecuritySettings() {
  const [overview, setOverview] = useState<SecurityOverview | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  // State updates happen only in the async callbacks, so this is safe to call from an effect.
  const loadOverview = useCallback(() => {
    api
      .get('/users/me/security')
      .then((res) => {
        setOverview(res.data.data);
        setLoadFailed(false);
      })
      .catch((err) => {
        console.error('Failed to load security settings', err);
        setLoadFailed(true);
      });
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleSignOut = async (session: SecuritySession) => {
    setRevokingId(session.id);
    try {
      await api.delete(`/users/me/sessions/${session.id}`);
      setOverview((prev) => prev && { ...prev, sessions: prev.sessions.filter((s) => s.id !== session.id) });
      toast.success('Session signed out', `${session.device} - ${session.os}`);
    } catch (err) {
      toast.error('Sign out failed', serverMessage(err) || 'The session is still active.');
    } finally {
      setRevokingId(null);
    }
  };

  const handlePasswordChanged = () => {
    setIsChangingPassword(false);
    loadOverview();
  };

  return (
    <div className="flex flex-col gap-12 p-6 sm:p-12 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex flex-col gap-3">
        <h2 className="font-display font-bold text-[26.667px] leading-8 text-ink dark:text-white">Security</h2>
        <p className="font-body text-[14px] leading-4 text-[#6B7477] dark:text-caption-dark">Manage passwords, passkey, sessions and multifactor authentication.</p>
      </div>

      {loadFailed && (
        <div role="alert" className="flex max-w-[800px] items-center justify-between gap-3 rounded-lg border border-[rgba(246,76,76,0.4)] bg-[rgba(246,76,76,0.06)] px-4 py-3">
          <p className="font-body text-[14px] text-ink dark:text-off-white">We couldn&apos;t load your security settings.</p>
          <button
            type="button"
            onClick={loadOverview}
            className="h-8 shrink-0 rounded-[4.322px] border border-stone/50 bg-fog px-3 font-mono text-[11px] font-medium text-ink-2 transition-colors hover:bg-stone/40"
          >
            Retry
          </button>
        </div>
      )}

      <div className="flex max-w-[800px] flex-col gap-8">
        {/* Master Password */}
        <section className={cardClass} aria-labelledby="security-password">
          <div className="flex w-full flex-col gap-3">
            <div className="flex w-full items-center gap-3">
              <h3 id="security-password" className={`flex-1 ${headingClass}`}>Master Password</h3>
              {overview?.has_password && (
                <span className="flex h-[19.016px] items-center rounded-[3.901px] bg-[rgba(171,169,68,0.3)] px-[4.876px] font-mono text-[7.674px] leading-[1.55] tracking-[0.0767px] text-[#ABA944] dark:bg-[rgba(171,169,68,0.2)] dark:text-olive-bright">
                  {daysAgoLabel(overview.password_changed_at)}
                </span>
              )}
            </div>
            {isChangingPassword ? (
              <ChangePasswordForm onDone={handlePasswordChanged} onCancel={() => setIsChangingPassword(false)} />
            ) : (
              <div className="flex w-full items-center gap-3">
                <div className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-[6.4px] border-[0.8px] border-stone bg-stone/30 p-2 font-body leading-[19.2px] dark:border-stone/30 dark:bg-stone/10">
                  <p className="min-w-0 flex-1 truncate text-[12.8px] text-[#A0A9AB] dark:text-caption-dark" aria-label="Password hidden">
                    {overview?.has_password === false ? 'No password set' : 'xxxxxxxxxxxxxxxxxxxxx'}
                  </p>
                  <p className="shrink-0 text-[6.4px] text-ink-2 dark:text-caption-dark">Stored as a bcrypt hash</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsChangingPassword(true)}
                  disabled={!overview?.has_password}
                  className="flex shrink-0 items-center justify-center gap-[5.91px] rounded-[7.387px] border-[0.855px] border-fog px-[13.297px] py-[8.865px] font-mono text-[9.604px] font-medium text-ink-2 transition-colors hover:bg-fog dark:border-stone/40 dark:text-off-white dark:hover:bg-stone/10 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/icons/settings/key-01.svg" alt="" width={11.08} height={11.08} className="dark:invert" />
                  Change
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Multi-Factor Authentication */}
        <TwoFactorCard overview={overview} onChanged={loadOverview} />

        {/* Passkeys */}
        <PasskeysCard passkeys={overview?.passkeys} onChanged={loadOverview} />

        {/* Active Sessions */}
        <section className={cardClass} aria-labelledby="security-sessions">
          <h3 id="security-sessions" className={`w-full ${headingClass}`}>Active Sessions</h3>
          {overview?.sessions.length === 0 && (
            <div className={rowClass}>
              <p className="font-body text-[12.8px] leading-[19.2px] text-[#A0A9AB] dark:text-caption-dark">No other active sessions</p>
            </div>
          )}
          {overview?.sessions.map((session) => (
            <div key={session.id} className={rowClass} data-testid="session-row">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={session.type === 'desktop' ? '/icons/settings/laptop.svg' : '/icons/settings/smart-phone.svg'}
                alt=""
                width={11.08}
                height={11.08}
                className="shrink-0"
              />
              <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 font-body">
                <p className="text-[12.8px] leading-[19.2px] text-[#6B7477] dark:text-off-white">
                  {session.device} - {session.os}
                </p>
                <p className="text-[8px] leading-3 text-[#A0A9AB] dark:text-caption-dark">
                  {session.is_current
                    ? `Current Session - ${session.browser}`
                    : [session.browser, session.ip_address, timeAgo(session.last_seen_at)].filter(Boolean).join(' - ')}
                </p>
              </div>
              {session.is_current ? (
                <p className="shrink-0 font-body text-[8px] leading-[19.2px] text-[#ABA944] dark:text-olive-bright">Online</p>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSignOut(session)}
                  disabled={revokingId === session.id}
                  aria-label={`Sign out ${session.device} - ${session.os}`}
                  className="flex shrink-0 items-center justify-center gap-[3.725px] rounded-[4.657px] border-[0.539px] border-stone px-[8.382px] py-[5.588px] font-mono text-[6.05px] font-medium text-ink-2 transition-colors hover:bg-fog dark:border-stone/40 dark:text-off-white dark:hover:bg-stone/10 disabled:opacity-60"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/icons/settings/logout-03.svg" alt="" width={6.98} height={6.98} className="dark:invert" />
                  {revokingId === session.id ? 'Signing Out…' : 'Sign Out'}
                </button>
              )}
            </div>
          ))}
        </section>

        {/* API Keys */}
        <ApiKeysCard apiKeys={overview?.api_keys} onChanged={loadOverview} />
      </div>
    </div>
  );
}
