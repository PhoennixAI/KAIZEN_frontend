'use client';

import { useState, useEffect, Suspense } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { authApi } from '@/lib/auth';
import { AxiosError } from 'axios';
import { Layers, X } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

// Schema for invite flow (no email field — it's pre-filled from token)
const inviteSchema = z.object({
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter.')
    .regex(/[0-9]/, 'Must contain at least one number.')
    .regex(/[^A-Za-z0-9]/, 'Must contain at least one special character.'),
  confirm_password: z.string(),
}).refine((data) => data.password === data.confirm_password, {
  message: "Passwords don't match.",
  path: ['confirm_password'],
});

// Schema for standard registration
const registerSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  first_name: z.string().min(1, 'First name is required.'),
  last_name: z.string().min(1, 'Last name is required.'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter.')
    .regex(/[0-9]/, 'Must contain at least one number.'),
  confirm_password: z.string(),
}).refine((data) => data.password === data.confirm_password, {
  message: "Passwords don't match.",
  path: ['confirm_password'],
});

type InviteForm = z.infer<typeof inviteSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

// ── Left Brand Panel (shared) ──────────────────────────────────────────────────
function LeftPanel({ isInvite }: { isInvite: boolean }) {
  return (
    <div className="hidden lg:flex w-[45%] bg-slate-dark text-white p-12 flex-col justify-between">
      <div className="flex flex-col gap-6 mt-12">
        <div className="flex items-center gap-4">
          <Layers className="w-10 h-10 text-white" strokeWidth={1.5} />
          <h1 className="font-display text-5xl uppercase tracking-tight text-white">KAIZEN OS</h1>
        </div>
        <div>
          <div className="font-mono text-xs uppercase text-slate-light mb-8">
            {isInvite ? 'INVITATION · REGISTRATION' : 'CLIENT · REGISTRATION'}
          </div>
          <p className="font-body italic text-white/80 text-xl leading-relaxed max-w-md">
            {isInvite
              ? 'Welcome. Your account is awaiting activation — set your password to get started.'
              : 'Initialize your KAIZEN OS access and join your workspace.'}
          </p>
        </div>
      </div>

      <div>
        <hr className="border-white/10 mb-4" />
        <p className="font-mono text-[10px] text-white/25 mb-3">© PHOENNIXAI LTD (UK)</p>
        <div className="font-mono text-xs text-slate-light flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-olive animate-pulse" />
          System Online. Awaiting registration.
        </div>
      </div>
    </div>
  );
}

// ── Password condition row (shared) ──────────────────────────────────────────────
function Condition({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0 transition-all duration-200 ${ok ? 'bg-[#5A7A52] border-[#5A7A52]' : 'bg-transparent border-stone'
        }`}>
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

// ── Invite (token) registration flow ──────────────────────────────────────────────
function InviteRegisterForm({ inviteToken, inviteEmail: emailFromUrl }: { inviteToken: string; inviteEmail: string }) {
  const router = useRouter();
  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [inviteEmail, setInviteEmail] = useState(emailFromUrl);
  const [emailLoading, setEmailLoading] = useState(!emailFromUrl);

  // If email wasn't in the URL, fetch it from the token
  useEffect(() => {
    if (emailFromUrl || !inviteToken) return;
    const apiBase = typeof window !== 'undefined' ? '/api' : (process.env.NEXT_PRIVATE_API_URL || 'http://localhost:3002/api');
    fetch(`${apiBase}/auth/invite/${inviteToken}`, {
      headers: { 'Content-Type': 'application/json' }
    })
      .then(r => r.json())
      .then(data => {
        if (data?.success && data?.data?.email) {
          setInviteEmail(data.data.email);
        }
      })
      .catch(() => { })
      .finally(() => setEmailLoading(false));
  }, [inviteToken, emailFromUrl]);

  const { register, handleSubmit, watch, formState: { errors } } = useForm<InviteForm>({
    resolver: zodResolver(inviteSchema),
  });

  const password = watch('password', '');
  const conditions = [
    { label: 'At least 8 characters', ok: password.length >= 8 },
    { label: 'At least one number', ok: /[0-9]/.test(password) },
    { label: 'At least one uppercase letter', ok: /[A-Z]/.test(password) },
    { label: 'At least one special character', ok: /[^A-Za-z0-9]/.test(password) },
  ];

  const onSubmit = async (data: InviteForm) => {
    setIsLoading(true);
    setServerError('');
    try {
      await authApi.registerViaInvite({
        token: inviteToken,
        password: data.password,
        first_name: '',
        last_name: '',
      });
      router.push('/welcome');
    } catch (err) {
      const error = err as AxiosError<{ message: string }>;
      setServerError(error.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex w-full min-h-screen bg-off-white dark:bg-ink">
      <LeftPanel isInvite={true} />

      <div className="relative w-full lg:w-[55%] bg-off-white dark:bg-ink flex flex-col justify-center px-6 sm:px-12 lg:px-16 py-12">
        {/* Theme toggle — top right */}
        <div className="absolute top-5 right-5">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-[420px] mx-auto">

          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-10 lg:hidden">
            <Layers className="w-7 h-7 text-slate-dark" strokeWidth={1.5} />
            <span className="font-display text-2xl uppercase tracking-tight text-ink">KAIZEN OS</span>
          </div>

          <div className="bg-white dark:bg-ink-2 rounded-2xl border border-stone/60 shadow-sm p-7">
            <div className="mb-6">
              <h2 className="font-display text-3xl uppercase tracking-tight text-ink dark:text-off-white">Accept Invitation</h2>
              <div className="font-mono text-[10px] uppercase tracking-wider text-ink-4 flex items-center gap-2 mt-2">
                <span className="w-1.5 h-1.5 rounded-full bg-olive animate-pulse" />
                Set up your security credentials
              </div>
            </div>

            {serverError && (
              <div className="mb-5 p-4 border border-[#C0392B]/20 bg-[#C0392B]/5 text-[#C0392B] text-sm rounded-lg flex items-start gap-3 relative">
                <span className="font-mono text-xs mt-0.5 shrink-0">ERR</span>
                <span className="font-body leading-snug">{serverError}</span>
                <button type="button" onClick={() => setServerError('')} className="absolute top-3 right-3 text-[#C0392B]/50 hover:text-[#C0392B] transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">

              {/* Email — disabled, pre-filled from invite */}
              <div>
                <label htmlFor="invite-email" className="input-label">Email Address</label>
                <input
                  id="invite-email"
                  type="email"
                  value={emailLoading ? '' : inviteEmail}
                  placeholder={emailLoading ? 'Loading...' : ''}
                  disabled
                  readOnly
                  className={`input-field w-full cursor-not-allowed bg-fog dark:bg-ink-2 text-ink dark:text-off-white ${emailLoading ? 'animate-pulse text-ink-4 dark:text-slate-light' : 'opacity-70'}`}
                />
              </div>

              {/* Password */}
              <div>
                <label htmlFor="invite-password" className="input-label">Security Passkey</label>
                <input
                  id="invite-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="••••••••"
                  {...register('password')}
                  className="input-field w-full"
                />
                <div className="mt-3 space-y-1.5">
                  {conditions.map((c) => (
                    <Condition key={c.label} ok={c.ok} label={c.label} />
                  ))}
                </div>
                {errors.password && <p className="mt-1.5 text-xs text-red-500 font-body">{errors.password.message}</p>}
              </div>

              {/* Confirm password */}
              <div>
                <label htmlFor="invite-confirm" className="input-label">Confirm Passkey</label>
                <input
                  id="invite-confirm"
                  type="password"
                  autoComplete="new-password"
                  placeholder="••••••••"
                  {...register('confirm_password')}
                  className="input-field w-full"
                />
                {errors.confirm_password && <p className="mt-1 text-xs text-red-500 font-body">{errors.confirm_password.message}</p>}
              </div>

              <div className="pt-1">
                <button type="submit" disabled={isLoading} className="btn-primary w-full">
                  {isLoading ? 'Processing...' : 'COMPLETE REGISTRATION →'}
                </button>
              </div>
            </form>
          </div>

          <div className="mt-6 text-center">
            <Link href="/login" className="font-mono text-xs text-ink-4 hover:text-ink transition-colors uppercase tracking-wider">
              Return to Login Gateway
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Standard registration flow ─────────────────────────────────────────────────
function StandardRegisterForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    setServerError('');
    try {
      await authApi.register({
        email: data.email,
        password: data.password,
        first_name: data.first_name,
        last_name: data.last_name,
      });
      router.push('/welcome');
    } catch (err) {
      const error = err as AxiosError<{ message: string }>;
      setServerError(error.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex w-full min-h-screen bg-off-white dark:bg-ink">
      <LeftPanel isInvite={false} />

      <div className="relative w-full lg:w-[55%] bg-off-white dark:bg-ink flex flex-col justify-center px-6 sm:px-12 lg:px-16 py-12">
        {/* Theme toggle — top right */}
        <div className="absolute top-5 right-5">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-[420px] mx-auto">

          <div className="flex items-center gap-3 mb-10 lg:hidden">
            <Layers className="w-7 h-7 text-slate-dark" strokeWidth={1.5} />
            <span className="font-display text-2xl uppercase tracking-tight text-ink">KAIZEN OS</span>
          </div>

          <div className="bg-white dark:bg-ink-2 rounded-2xl border border-stone/60 shadow-sm p-7">
            <div className="mb-6">
              <h2 className="font-display text-3xl uppercase tracking-tight text-ink dark:text-off-white">Create Account</h2>
              <div className="font-mono text-[10px] uppercase tracking-wider text-ink-4 flex items-center gap-2 mt-2">
                <span className="w-1.5 h-1.5 rounded-full bg-olive animate-pulse" />
                Initialize your KAIZEN OS access
              </div>
            </div>

            {serverError && (
              <div className="mb-5 p-4 border border-[#C0392B]/20 bg-[#C0392B]/5 text-[#C0392B] text-sm rounded-lg flex items-start gap-3 relative">
                <span className="font-mono text-xs mt-0.5 shrink-0">ERR</span>
                <span className="font-body leading-snug">{serverError}</span>
                <button type="button" onClick={() => setServerError('')} className="absolute top-3 right-3 text-[#C0392B]/50 hover:text-[#C0392B] transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
              <div>
                <label htmlFor="reg-email" className="input-label">Email Address</label>
                <input id="reg-email" type="email" autoComplete="email" placeholder="you@company.com" {...register('email')} className="input-field w-full" />
                {errors.email && <p className="mt-1 text-xs text-red-500 font-body">{errors.email.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="first_name" className="input-label">First Name</label>
                  <input id="first_name" type="text" placeholder="Jane" {...register('first_name')} className="input-field w-full" />
                  {errors.first_name && <p className="mt-1 text-xs text-red-500 font-body">{errors.first_name.message}</p>}
                </div>
                <div>
                  <label htmlFor="last_name" className="input-label">Last Name</label>
                  <input id="last_name" type="text" placeholder="Doe" {...register('last_name')} className="input-field w-full" />
                  {errors.last_name && <p className="mt-1 text-xs text-red-500 font-body">{errors.last_name.message}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="reg-password" className="input-label">Security Passkey</label>
                <input id="reg-password" type="password" autoComplete="new-password" placeholder="••••••••" {...register('password')} className="input-field w-full" />
                {errors.password && <p className="mt-1 text-xs text-red-500 font-body">{errors.password.message}</p>}
              </div>

              <div>
                <label htmlFor="confirm_password" className="input-label">Confirm Passkey</label>
                <input id="confirm_password" type="password" autoComplete="new-password" placeholder="••••••••" {...register('confirm_password')} className="input-field w-full" />
                {errors.confirm_password && <p className="mt-1 text-xs text-red-500 font-body">{errors.confirm_password.message}</p>}
              </div>

              <div className="pt-1">
                <button type="submit" disabled={isLoading} className="btn-primary w-full">
                  {isLoading ? 'Processing...' : 'INITIALIZE ACCOUNT →'}
                </button>
              </div>
            </form>
          </div>

          <div className="mt-6 text-center">
            <Link href="/login" className="font-mono text-xs text-ink-4 hover:text-ink transition-colors uppercase tracking-wider">
              Return to Login Gateway
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Router ─────────────────────────────────────────────────────────────────────
function RegisterFormContent() {
  const searchParams = useSearchParams();
  const inviteToken = searchParams?.get('token');
  const inviteEmail = searchParams?.get('email') || '';

  if (inviteToken) {
    return <InviteRegisterForm inviteToken={inviteToken} inviteEmail={inviteEmail} />;
  }
  return <StandardRegisterForm />;
}

export default function RegisterPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-off-white dark:bg-ink font-mono text-sm text-ink-4 uppercase tracking-widest animate-pulse">
        Loading...
      </div>
    }>
      <RegisterFormContent />
    </Suspense>
  );
}
