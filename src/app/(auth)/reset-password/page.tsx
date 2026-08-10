'use client';

import { useState, useEffect, Suspense } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { authApi } from '@/lib/auth';
import { AxiosError } from 'axios';
import { Layers } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

// ── Schema ─────────────────────────────────────────────────────────────────────
const schema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter.')
      .regex(/[0-9]/, 'Must contain at least one number.')
      .regex(/[^A-Za-z0-9]/, 'Must contain at least one special character.'),
    confirm_password: z.string(),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: 'Passwords do not match.',
    path: ['confirm_password'],
  });

type Form = z.infer<typeof schema>;

// ── Password condition row ─────────────────────────────────────────────────────
function Condition({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={`w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0 transition-all duration-200 ${
          ok
            ? 'bg-[#5A7A52] border-[#5A7A52]'
            : 'bg-transparent border-stone'
        }`}
      >
        {ok && (
          <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 12 12" fill="none">
            <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <span className={`font-mono text-[11px] transition-colors duration-200 ${ok ? 'text-[#5A7A52]' : 'text-ink-4'}`}>
        {label}
      </span>
    </div>
  );
}

// ── Main form ──────────────────────────────────────────────────────────────────
function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState(false);
  const [successRole, setSuccessRole] = useState('internal');
  const [isLoading, setIsLoading] = useState(false);
  const [phase, setPhase] = useState<'set' | 'updated'>('set');

  useEffect(() => {
    if (!token) {
      setServerError('Missing or invalid reset link. Please request a new one.');
    }
  }, [token]);

  // Advance from PASSWORD_SET → PASSWORD_UPDATED after 1.5 s
  useEffect(() => {
    if (!success) return;
    const t = setTimeout(() => setPhase('updated'), 1500);
    return () => clearTimeout(t);
  }, [success]);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<Form>({ resolver: zodResolver(schema) });

  const password = watch('password', '');

  const conditions = [
    { label: 'At least 8 characters',       ok: password.length >= 8 },
    { label: 'At least one uppercase letter', ok: /[A-Z]/.test(password) },
    { label: 'At least one number',          ok: /[0-9]/.test(password) },
    { label: 'At least one special character', ok: /[^A-Za-z0-9]/.test(password) },
  ];

  const onSubmit = async (data: Form) => {
    if (!token) return;
    setIsLoading(true);
    setServerError('');
    try {
      await authApi.resetPassword({ token, password: data.password });

      // Read role from the reset token so we can pre-select the right login tab
      let roleTab = 'internal';
      try {
        const payload = JSON.parse(atob(token.split('.')[1] ?? ''));
        const role: string = payload?.role ?? '';
        if (role === 'client')  roleTab = 'client';
        else if (role === 'partner') roleTab = 'partner';
      } catch { /* token is not a JWT — that's fine, ignore */ }

      setSuccessRole(roleTab);
      setSuccess(true);
      // Redirect after 4 s with role tab hint
      setTimeout(() => router.push(`/login?tab=${roleTab}`), 4000);
    } catch (err) {
      const error = err as AxiosError<{ message: string }>;
      setServerError(
        error.response?.data?.message || 'Failed to reset password. Try requesting a new link.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // ── Success state ────────────────────────────────────────────────────────────
  if (success) {
    const tabLabel =
      successRole === 'client' ? 'Client' :
      successRole === 'partner' ? 'Partner' : 'Internal';

    return (
      <div className="min-h-screen w-full bg-off-white dark:bg-ink flex flex-col justify-center items-center px-4 py-12 relative">
        {/* Theme toggle — top right */}
        <div className="absolute top-5 right-5">
          <ThemeToggle />
        </div>

        <div className="w-full max-w-[440px]">
          {/* Brand Header */}
          <div className="flex items-center justify-center gap-3 mb-8">
            <Layers className="w-8 h-8 text-slate-dark dark:text-white" strokeWidth={1.5} />
            <span className="font-display text-3xl uppercase tracking-tight text-ink dark:text-off-white">KAIZEN OS</span>
          </div>

          <div className="bg-white dark:bg-ink-2 rounded-2xl border border-stone/60 shadow-sm p-7 sm:p-8">
            <div
              style={{ background: 'rgb(239, 240, 234)', borderLeft: '4px solid rgb(85, 105, 112)', borderRadius: '0px 6px 6px 0px', padding: '20px 24px' }}
              className="mb-5"
            >
              <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-4 mb-3">PASSWORD_SET</div>
              <p className="font-display text-xl uppercase tracking-tight text-ink mb-1">Password Updated</p>
              <p className="font-body text-sm text-ink-4">Your credentials have been replaced. Returning you to sign in.</p>
            </div>

            <div
              style={{ background: 'rgb(239, 240, 234)', borderLeft: '4px solid rgb(85, 105, 112)', borderRadius: '0px 6px 6px 0px', padding: '20px 24px', transition: 'opacity 0.5s ease', opacity: phase === 'updated' ? 1 : 0 }}
              className="mb-6"
            >
              <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-4 mb-2">PASSWORD_UPDATED</div>
              <p className="font-mono text-sm text-ink leading-relaxed">Password updated. Token burned. Redirecting to sign in&hellip;</p>
              {phase === 'updated' && (
                <div className="mt-3 space-y-1 font-mono text-[11px] text-ink-4">
                  <p><span className="text-olive">&gt;</span> role claim read from token &rarr;{' '}<span className="font-medium text-ink">PUB-001 · {tabLabel} tab pre-selected.</span></p>
                  <p><span className="text-olive">&gt;</span> Redirecting to{' '}<Link href={`/login?tab=${successRole}`} className="underline underline-offset-2 hover:text-ink">/login</Link><span className="animate-pulse ml-1">_</span></p>
                </div>
              )}
            </div>

            <Link href={`/login?tab=${successRole}`} className="font-mono text-xs text-ink-4 hover:text-ink italic transition-colors uppercase tracking-wider block text-center">
              Return to System Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ── Main card ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen w-full bg-off-white dark:bg-ink flex flex-col justify-center items-center px-4 py-12 relative">
      {/* Theme toggle — top right */}
      <div className="absolute top-5 right-5">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-[440px]">
        

        <div className="bg-white dark:bg-ink-2 rounded-2xl border border-stone/60 shadow-sm p-7 sm:p-8">
          {/* Header */}
          <div className="mb-6 text-center">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-olive flex items-center justify-center gap-2 mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-olive animate-pulse" />
              TOKEN_VALID
            </div>
            <h2 className="font-display text-3xl uppercase tracking-tight text-ink dark:text-off-white leading-none mb-2">Set a New Password</h2>
            <p className="font-body italic text-xs text-ink-4 leading-snug">Choose a new password for your account. This link can only be used once.</p>
          </div>

          {/* Error alert */}
          {serverError && (
            <div className="mb-6 p-4 border border-[#C0392B]/20 bg-[#C0392B]/5 text-[#C0392B] text-sm rounded-lg flex items-start gap-3 text-left">
              <span className="font-mono text-xs mt-0.5 shrink-0">ERR</span>
              <span className="font-body leading-snug">
                {serverError}
                {(serverError.includes('expired') || serverError.includes('invalid') || serverError.includes('Invalid')) && (
                  <Link href="/forgot-password" className="block mt-1 font-mono text-[11px] underline underline-offset-2 text-[#C0392B]/80 hover:text-[#C0392B]">
                    Request a new reset link →
                  </Link>
                )}
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            {/* New Password */}
            <div className="text-left">
              <label htmlFor="reset-password" className="input-label">New Password</label>
              <input id="reset-password" type="password" autoComplete="new-password" placeholder="••••••••" {...register('password')} disabled={!token} className="input-field w-full" />
              <div className="mt-3 space-y-1.5">
                {conditions.map((c) => (<Condition key={c.label} ok={c.ok} label={c.label} />))}
              </div>
              {errors.password && <p className="mt-1.5 text-xs text-red-500 font-body">{errors.password.message}</p>}
            </div>

            {/* Confirm Password */}
            <div className="text-left">
              <label htmlFor="reset-confirm" className="input-label">Confirm New Password</label>
              <input id="reset-confirm" type="password" autoComplete="new-password" placeholder="••••••••" {...register('confirm_password')} disabled={!token} className="input-field w-full" />
              {errors.confirm_password && <p className="mt-1.5 text-xs text-red-500 font-body">{errors.confirm_password.message}</p>}
            </div>

            <div className="pt-1">
              <button id="reset-password-submit" type="submit" disabled={isLoading || !token} className="btn-primary w-full">
                {isLoading ? 'Processing...' : 'Set Password & Continue →'}
              </button>
            </div>
          </form>

          <div className="mt-6 pt-5 border-t border-stone/40">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-4/60 text-center leading-relaxed">
              TOKEN_VALID · expires in 60 min from issue · single-use
            </p>
          </div>

          
        </div>
      </div>
   <div className="mt-4 text-center">
            <Link href="/login" className="font-mono text-xs text-ink-4 hover:text-ink  transition-colors uppercase tracking-wider">
              Return to System Login
            </Link>
          </div>
    </div>
  );
}

// ── Page export with Suspense boundary (required for useSearchParams) ──────────
export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex w-full min-h-screen bg-off-white dark:bg-ink items-center justify-center">
          <div className="card w-full max-w-md shadow-sm text-center">
            <p className="font-mono text-xs text-ink-4 uppercase tracking-wider animate-pulse">Loading…</p>
          </div>
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
