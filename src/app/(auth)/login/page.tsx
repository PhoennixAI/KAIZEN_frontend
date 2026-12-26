'use client';

import { useState, useEffect, Suspense } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { authApi, isTwoFactorChallenge } from '@/lib/auth';
import { AxiosError } from 'axios';
import { Layers, X } from 'lucide-react';
import { useTheme } from 'next-themes';
import { adoptServerPreferences } from '@/lib/preferences';
import { ThemeToggle } from '@/components/ThemeToggle';

// ── Schemas ────────────────────────────────────────────────────────────────────
const staffLoginSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

const clientLoginSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

const partnerLoginSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  passkey: z.string().min(1, 'Passkey is required.'),
});

type StaffLoginForm = z.infer<typeof staffLoginSchema>;
type ClientLoginForm = z.infer<typeof clientLoginSchema>;
type PartnerLoginForm = z.infer<typeof partnerLoginSchema>;
type Tab = 'internal' | 'client' | 'partner';

// ── Small reusable error alert ─────────────────────────────────────────────────
function ErrorAlert({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <div className="mb-6 p-4 border border-[#C0392B]/20 bg-[#C0392B]/5 text-[#C0392B] text-sm rounded-lg flex items-start gap-3 relative">
      <span className="font-mono text-xs mt-0.5 shrink-0">ERR</span>
      <span className="font-body leading-snug">{message}</span>
      <button
        type="button"
        onClick={onClose}
        className="absolute top-3 right-3 text-[#C0392B]/50 hover:text-[#C0392B] transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

function SystemAlert({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="bg-fog border-l-4 border-olive rounded-r-md p-5 text-left mb-6 font-mono text-sm text-ink leading-relaxed relative">
      <button type="button" onClick={onClose} className="absolute top-4 right-4 text-ink-4 hover:text-ink">
        <X className="w-4 h-4" />
      </button>
      <div className="text-[9px] uppercase tracking-[0.16em] text-ink-4 mb-3">SYSTEM · RESPONSE</div>
      {children}
    </div>
  );
}

// Wrong-tab alert — amber / warning tone
function WrongTabAlert({
  message,
  correctTab,
  onSwitch,
  onClose,
}: {
  message: string;
  correctTab: string | null;
  onSwitch: (tab: Tab) => void;
  onClose: () => void;
}) {
  const tabLabels: Record<string, string> = {
    internal: 'Internal',
    client: 'Client',
    partner: 'Partner',
  };
  return (
    <div className="mb-6 p-4 border border-[#B7891A]/30 bg-[#B7891A]/8 rounded-lg relative">
      <button
        type="button"
        onClick={onClose}
        className="absolute top-3 right-3 text-[#B7891A]/60 hover:text-[#B7891A] transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
      <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#B7891A] mb-2">PORTAL · MISMATCH</div>
      <p className="font-body text-sm text-ink leading-snug mb-3">{message}</p>
      {correctTab && tabLabels[correctTab] && (
        <button
          type="button"
          onClick={() => onSwitch(correctTab as Tab)}
          className="font-mono text-[11px] uppercase tracking-wider px-4 py-2 bg-[#B7891A]/15 border border-[#B7891A]/30 text-[#B7891A] hover:bg-[#B7891A]/25 transition-colors rounded"
        >
          Switch to {tabLabels[correctTab]} tab &rarr;
        </button>
      )}
    </div>
  );
}

// ── Tab button ─────────────────────────────────────────────────────────────────
function TabBtn({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 py-3 text-[11px] font-mono uppercase tracking-wider transition-all border-b-2 ${
        active
          ? 'border-olive text-ink font-medium'
          : 'border-transparent text-ink-4 hover:text-ink-2 hover:border-stone'
      }`}
    >
      {label}
    </button>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────
type SignedInUser = {
  roles?: string[];
  theme_preference?: string;
  accent_color?: string;
  text_size?: string;
  density?: string;
  contrast_mode?: string;
  reduced_motion?: boolean | null;
  shortcut_badges?: boolean | null;
  live_regions?: boolean | null;
};

function TwoFactorPrompt({
  challengeToken,
  onCancel,
  onSuccess,
}: {
  challengeToken: string;
  onCancel: () => void;
  onSuccess: (user: SignedInUser) => void;
}) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsBusy(true);
    setError('');
    try {
      const res = await authApi.verifyTwoFactor({ challenge_token: challengeToken, code });
      onSuccess(res.data.user as unknown as SignedInUser);
    } catch (err) {
      const data = (err as AxiosError<{ message?: string; error?: string }>).response?.data;
      if (data?.error === 'TWO_FACTOR_CHALLENGE_EXPIRED') {
        setError('This sign-in attempt expired. Close this and enter your password again.');
      } else {
        setError(data?.message || 'That code is not valid. Try again.');
      }
      setCode('');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-xs" role="dialog" aria-modal="true" aria-labelledby="two-factor-title">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-stone/50 bg-white p-6 shadow-2xl dark:border-stone/20 dark:bg-ink-2">
        <h2 id="two-factor-title" className="font-display text-2xl text-ink dark:text-off-white">Two-factor authentication</h2>
        <p className="mt-2 font-body text-sm text-ink-4 dark:text-off-white/70">
          Enter the 6-digit code from your authenticator app, or one of your backup codes.
        </p>
        <input
          autoFocus
          autoComplete="one-time-code"
          aria-label="Authentication code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="input-field mt-4 w-full font-mono tracking-[0.2em]"
          placeholder="123456"
        />
        {error && (
          <p role="alert" className="mt-2 font-body text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <div className="mt-5 flex gap-2">
          <button type="submit" disabled={isBusy || !code.trim()} className="btn-primary flex-1 disabled:opacity-60">
            {isBusy ? 'Verifying…' : 'Verify'}
          </button>
          <button type="button" onClick={onCancel} className="btn-ghost">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setTheme } = useTheme();

  // Always start with 'internal' (matches SSR output).
  // Apply the ?tab= param in useEffect (client-only) to avoid hydration mismatch.
  const [activeTab, setActiveTab] = useState<Tab>('internal');

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t === 'client' || t === 'partner') setActiveTab(t as Tab);
  }, [searchParams]);
  const [isLoading, setIsLoading] = useState(false);

  // Internal (staff) error state
  type StaffState = 'default' | 'error-creds-email' | 'error-creds-password' | 'error-server' | 'error-no-invite' | 'error-suspended' | 'error-wrong-tab';
  const [staffState, setStaffState] = useState<StaffState>('default');
  const [staffWrongTab, setStaffWrongTab] = useState<string | null>(null);

  // Client error state
  type ClientState = 'default' | 'error-creds-email' | 'error-creds-password' | 'error-server' | 'error-wrong-tab';
  const [clientState, setClientState] = useState<ClientState>('default');
  const [clientWrongTab, setClientWrongTab] = useState<string | null>(null);

  // Partner error state
  type PartnerState = 'default' | 'error-creds' | 'error-server' | 'error-wrong-tab';
  const [partnerState, setPartnerState] = useState<PartnerState>('default');
  const [partnerWrongTab, setPartnerWrongTab] = useState<string | null>(null);

  const [passkeyError, setPasskeyError] = useState('');

  const onPasskeySignIn = async () => {
    setIsLoading(true);
    setPasskeyError('');
    try {
      const res = await authApi.passkeyLogin(activeTab);
      const user = res.data.user as unknown as SignedInUser;
      if (user?.theme_preference) setTheme(user.theme_preference);
      adoptServerPreferences(user, { force: true });
      routeByRole(user?.roles?.[0] || (activeTab === 'internal' ? 'staff' : activeTab));
    } catch (err) {
      const name = (err as { name?: string })?.name;
      if (name === 'NotAllowedError' || name === 'AbortError') return; // closed the prompt
      const data = (err as AxiosError<{ message?: string; error?: string }>).response?.data;
      setPasskeyError(data?.message || 'Your device could not sign in with a passkey.');
    } finally {
      setIsLoading(false);
    }
  };

  // Set when the password was right but the account needs a 2FA code
  const [twoFactor, setTwoFactor] = useState<{ challengeToken: string; fallbackRole: string } | null>(null);

  // Forms
  const {
    register: regStaff,
    handleSubmit: submitStaff,
    formState: { errors: staffErrors },
  } = useForm<StaffLoginForm>({ resolver: zodResolver(staffLoginSchema) });

  const {
    register: regClient,
    handleSubmit: submitClient,
    formState: { errors: clientErrors },
  } = useForm<ClientLoginForm>({ resolver: zodResolver(clientLoginSchema) });

  const {
    register: regPartner,
    handleSubmit: submitPartner,
    formState: { errors: partnerErrors },
  } = useForm<PartnerLoginForm>({ resolver: zodResolver(partnerLoginSchema) });

  // ── Submit handlers ──────────────────────────────────────────────────────────
  const onStaffSubmit = async (data: StaffLoginForm) => {
    setIsLoading(true);
    setStaffState('default');
    setStaffWrongTab(null);
    try {
      const res = await authApi.login({ email: data.email, password: data.password, login_context: 'internal' });
      if (isTwoFactorChallenge(res)) {
        setTwoFactor({ challengeToken: res.data.challenge_token, fallbackRole: 'staff' });
        return;
      }
      // authApi.login returns { success, message, data: { user, accessToken } }
      const user = (res as any)?.data?.user;
      if (user?.theme_preference) {
        setTheme(user.theme_preference);
      }
      if (user) adoptServerPreferences(user, { force: true });
      const roles: string[] = user?.roles ?? [];
      const role = roles[0] || 'staff';
      routeByRole(role);
    } catch (err) {
      const error = err as AxiosError<{ message: string; error?: string; correct_tab?: string }>;
      const msg  = error.response?.data?.message || '';
      const code = error.response?.data?.error || '';
      if (code === 'WRONG_TAB') {
        setStaffWrongTab(error.response?.data?.correct_tab || null);
        setStaffState('error-wrong-tab');
      } else if (msg.includes('suspended')) setStaffState('error-suspended');
      else if (msg.includes('inactive') || msg.includes('invite')) setStaffState('error-no-invite');
      else if (msg.includes('Credentials do not match')) setStaffState('error-creds-email');
      else if (msg.includes('Incorrect credentials')) setStaffState('error-creds-password');
      else setStaffState('error-server');
    } finally {
      setIsLoading(false);
    }
  };

  const onClientSubmit = async (data: ClientLoginForm) => {
    setIsLoading(true);
    setClientState('default');
    setClientWrongTab(null);
    try {
      const res = await authApi.login({ email: data.email, password: data.password, login_context: 'client' });
      if (isTwoFactorChallenge(res)) {
        setTwoFactor({ challengeToken: res.data.challenge_token, fallbackRole: 'client' });
        return;
      }
      const user = (res as any)?.data?.user;
      if (user?.theme_preference) {
        setTheme(user.theme_preference);
      }
      if (user) adoptServerPreferences(user, { force: true });
      const roles = user?.roles || [];
      const role = roles[0] || 'client';
      routeByRole(role);
    } catch (err) {
      const error = err as AxiosError<{ message: string; error?: string; correct_tab?: string }>;
      const msg  = error.response?.data?.message || '';
      const code = error.response?.data?.error || '';
      if (code === 'WRONG_TAB') {
        setClientWrongTab(error.response?.data?.correct_tab || null);
        setClientState('error-wrong-tab');
      } else if (msg.includes('Credentials do not match')) setClientState('error-creds-email');
      else if (msg.includes('Incorrect credentials')) setClientState('error-creds-password');
      else setClientState('error-server');
    } finally {
      setIsLoading(false);
    }
  };

  const onPartnerSubmit = async (data: PartnerLoginForm) => {
    setIsLoading(true);
    setPartnerState('default');
    setPartnerWrongTab(null);
    try {
      // Partners authenticate with email + passkey (passkey treated as password for now)
      const res = await authApi.login({ email: data.email, password: data.passkey, login_context: 'partner' });
      if (isTwoFactorChallenge(res)) {
        setTwoFactor({ challengeToken: res.data.challenge_token, fallbackRole: 'partner' });
        return;
      }
      const user = (res as any)?.data?.user;
      if (user?.theme_preference) {
        setTheme(user.theme_preference);
      }
      if (user) adoptServerPreferences(user, { force: true });
      const roles = user?.roles || [];
      const role = roles[0] || 'partner';
      routeByRole(role);
    } catch (err) {
      const error = err as AxiosError<{ message: string; error?: string; correct_tab?: string }>;
      const msg  = error.response?.data?.message || '';
      const code = error.response?.data?.error || '';
      if (code === 'WRONG_TAB') {
        setPartnerWrongTab(error.response?.data?.correct_tab || null);
        setPartnerState('error-wrong-tab');
      } else if (msg.includes('Credentials do not match') || msg.includes('Incorrect credentials'))
        setPartnerState('error-creds');
      else setPartnerState('error-server');
    } finally {
      setIsLoading(false);
    }
  };

  const routeByRole = (role: string) => {
    switch (role) {
      case 'admin':
        router.push('/dashboard/admin');
        break;
      case 'client':
        router.push('/dashboard/client');
        break;
      case 'partner':
        router.push('/dashboard/partner');
        break;
      default:
        // staff (and any unrecognised role)
        router.push('/dashboard/staff');
    }
  };

  const switchTab = (tab: Tab) => {
    setActiveTab(tab);
    setPasskeyError('');
    setStaffState('default');
    setStaffWrongTab(null);
    setClientState('default');
    setClientWrongTab(null);
    setPartnerState('default');
    setPartnerWrongTab(null);
  };

  return (
    <div className="flex w-full min-h-screen bg-off-white dark:bg-ink">
      {twoFactor && (
        <TwoFactorPrompt
          challengeToken={twoFactor.challengeToken}
          onCancel={() => setTwoFactor(null)}
          onSuccess={(user) => {
            setTwoFactor(null);
            if (user?.theme_preference) setTheme(user.theme_preference);
            adoptServerPreferences(user, { force: true });
            routeByRole(user?.roles?.[0] || twoFactor.fallbackRole);
          }}
        />
      )}
      {/* ── Left Brand Panel ─────────────────────────────────────────────────── */}
      <div className="hidden lg:flex w-[45%] bg-slate-dark text-white p-12 flex-col justify-between">
        <div className="flex flex-col gap-6 mt-12">
          <div className="flex items-center gap-4">
            <Layers className="w-10 h-10 text-white" strokeWidth={1.5} />
            <h1 className="font-display text-5xl uppercase tracking-tight text-white">KAIZEN OS</h1>
          </div>

          <div>
            <div className="font-mono text-xs uppercase text-slate-light mb-8">
              Internal Operations & Client Portal
            </div>
            <p className="font-body italic text-white/80 text-xl leading-relaxed max-w-md">
              Every project, every person, every conversation and progress all in one place.
            </p>
          </div>


        </div>

        <div>
          <hr className="border-white/10 mb-4" />
          <div className="font-mono text-xs text-slate-light flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-olive animate-pulse" />
            System Online. Agents idle.
          </div>
          <p className="font-mono text-[10px] text-white/25 mt-5">© PHOENNIXAI LTD (UK)</p>
        </div>
      </div>

      {/* ── Right Form Panel ──────────────────────────────────────────────────── */}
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

          {/* ── White Card wrapping heading + tabs + form ─────────────────── */}
          <div className="bg-white dark:bg-ink-2 rounded-2xl border border-stone/60 shadow-sm p-7">

            {/* Heading inside card */}
            <div className="mb-6"> 
            <div className="font-mono text-[10px] uppercase tracking-wider text-ink-4 flex items-center gap-2 mt-2">
                <span className="w-1.5 h-1.5 rounded-full bg-olive animate-pulse" />
                KAIZEN OS · AUTH GATEWAY
              </div>
              <h2 className="font-display text-3xl uppercase tracking-tight text-ink">System Access</h2>
             
            </div>

            {/* ── Tabs inside card ─────────────────────────────────────────── */}
            <div className="flex border-b border-stone mb-6">
              <TabBtn
                active={activeTab === 'internal'}
                onClick={() => switchTab('internal')}
                label="Internal"
              />
              <TabBtn
                active={activeTab === 'client'}
                onClick={() => switchTab('client')}
                label="Client"
              />
              <TabBtn
                active={activeTab === 'partner'}
                onClick={() => switchTab('partner')}
                label="Partner"
              />
            </div>

            {/* ── INTERNAL (Staff) TAB ────────────────────────────────────── */}
            {activeTab === 'internal' && (
              <>
                {staffState === 'error-no-invite' && (
                  <SystemAlert onClose={() => setStaffState('default')}>
                    <span className="font-medium">INVITE_REQUIRED</span> / Access is by invitation only.
                    Contact <span className="text-slate">admin@phoennixai.com</span> to request access.
                    <button
                      onClick={() => switchTab('client')}
                      className="mt-4 px-5 py-2 bg-off-white text-ink-4 border border-stone hover:bg-fog transition-colors font-mono text-xs uppercase tracking-wider block"
                    >
                      Switch to Client Access
                    </button>
                  </SystemAlert>
                )}

                {staffState === 'error-suspended' && (
                  <SystemAlert onClose={() => setStaffState('default')}>
                    <span className="font-medium">ACCESS_SUSPENDED</span> / Your account has been suspended. Contact admin.
                  </SystemAlert>
                )}

                {staffState === 'error-wrong-tab' && (
                  <WrongTabAlert
                    message={`This account cannot sign in via the Internal portal. Please use the correct tab.`}
                    correctTab={staffWrongTab}
                    onSwitch={switchTab}
                    onClose={() => setStaffState('default')}
                  />
                )}

                {staffState === 'error-creds-email' && (
                  <ErrorAlert
                    message="Credentials do not match our records. Please check your email."
                    onClose={() => setStaffState('default')}
                  />
                )}
                {staffState === 'error-creds-password' && (
                  <ErrorAlert
                    message="Incorrect password. Please try again."
                    onClose={() => setStaffState('default')}
                  />
                )}
                {staffState === 'error-server' && (
                  <ErrorAlert
                    message="Connection error. Please try again."
                    onClose={() => setStaffState('default')}
                  />
                )}

                {staffState !== 'error-no-invite' && staffState !== 'error-suspended' && (
                  <form onSubmit={submitStaff(onStaffSubmit)} noValidate className="space-y-5">
                    <div>
                      <label htmlFor="staff-email" className="input-label">Email address</label>
                      <input
                        id="staff-email"
                        type="email"
                        placeholder="name@phoennixai.com"
                        {...regStaff('email')}
                        className="input-field w-full"
                      />
                      {staffErrors.email && (
                        <p className="mt-1 text-xs text-red-500 font-body">{staffErrors.email.message}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="staff-password" className="input-label">Password</label>
                      <input
                        id="staff-password"
                        type="password"
                        placeholder="••••••••"
                        {...regStaff('password')}
                        className="input-field w-full"
                      />
                      {staffErrors.password && (
                        <p className="mt-1 text-xs text-red-500 font-body">{staffErrors.password.message}</p>
                      )}
                    </div>

                    <div className="pt-1">
                      <button type="submit" disabled={isLoading} className="btn-primary w-full">
                        {isLoading ? 'Authenticating...' : 'Sign In'}
                      </button>
                    </div>

                    <div className="flex justify-center pt-1">
                      <Link
                        href="/forgot-password"
                        className="text-xs font-body text-ink-4 hover:text-ink transition-colors underline underline-offset-4 italic"
                      >
                        Forgot access credentials?
                      </Link>
                    </div>
                  </form>
                )}
              </>
            )}

            {/* ── CLIENT TAB ──────────────────────────────────────────────── */}
            {activeTab === 'client' && (
              <>
                {clientState === 'error-wrong-tab' && (
                  <WrongTabAlert
                    message={`This account cannot sign in via the Client portal. Please use the correct tab.`}
                    correctTab={clientWrongTab}
                    onSwitch={switchTab}
                    onClose={() => setClientState('default')}
                  />
                )}

                {clientState === 'error-creds-email' && (
                  <ErrorAlert
                    message="Credentials do not match our records. Please check your email."
                    onClose={() => setClientState('default')}
                  />
                )}
                {clientState === 'error-creds-password' && (
                  <ErrorAlert
                    message="Incorrect passkey. Please try again."
                    onClose={() => setClientState('default')}
                  />
                )}
                {clientState === 'error-server' && (
                  <ErrorAlert
                    message="Connection error. Please try again."
                    onClose={() => setClientState('default')}
                  />
                )}

                <form onSubmit={submitClient(onClientSubmit)} noValidate className="space-y-5">
                  <div>
                    <label htmlFor="client-email" className="input-label">Email address</label>
                    <input
                      id="client-email"
                      type="email"
                      placeholder="you@company.com"
                      {...regClient('email')}
                      className="input-field w-full"
                    />
                    {clientErrors.email && (
                      <p className="mt-1 text-xs text-red-500 font-body">{clientErrors.email.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="client-password" className="input-label">Security Passkey</label>
                    <input
                      id="client-password"
                      type="password"
                      placeholder="••••••••"
                      {...regClient('password')}
                      className="input-field w-full"
                    />
                    {clientErrors.password && (
                      <p className="mt-1 text-xs text-red-500 font-body">{clientErrors.password.message}</p>
                    )}
                  </div>

                  <div className="pt-1">
                    <button type="submit" disabled={isLoading} className="btn-primary w-full">
                      {isLoading ? 'Authenticating...' : 'Sign In'}
                    </button>
                  </div>

                  <div className="flex justify-center pt-1">
                    <Link
                      href="/forgot-password"
                      className="text-xs font-body text-ink-4 hover:text-ink transition-colors underline underline-offset-4 italic"
                    >
                      Forgot access credentials?
                    </Link>
                  </div>
                </form>
              </>
            )}

            {/* ── PARTNER TAB ─────────────────────────────────────────────── */}
            {activeTab === 'partner' && (
              <>
                {partnerState === 'error-wrong-tab' && (
                  <WrongTabAlert
                    message={`This account cannot sign in via the Partner portal. Please use the correct tab.`}
                    correctTab={partnerWrongTab}
                    onSwitch={switchTab}
                    onClose={() => setPartnerState('default')}
                  />
                )}

                {partnerState === 'error-creds' && (
                  <ErrorAlert
                    message="Credentials do not match our records. Please check your email and passkey."
                    onClose={() => setPartnerState('default')}
                  />
                )}
                {partnerState === 'error-server' && (
                  <ErrorAlert
                    message="Connection error. Please try again."
                    onClose={() => setPartnerState('default')}
                  />
                )}

                <div className="mb-5 p-3 bg-fog rounded-lg border border-stone/50 flex items-center gap-2">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-ink-4">
                    Partner Portal — Use your assigned credentials
                  </p>
                </div>

                <form onSubmit={submitPartner(onPartnerSubmit)} noValidate className="space-y-5">
                  <div>
                    <label htmlFor="partner-email" className="input-label">Partner Email</label>
                    <input
                      id="partner-email"
                      type="email"
                      placeholder="partner@company.com"
                      {...regPartner('email')}
                      className="input-field w-full"
                    />
                    {partnerErrors.email && (
                      <p className="mt-1 text-xs text-red-500 font-body">{partnerErrors.email.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="partner-passkey" className="input-label">Passkey</label>
                    <input
                      id="partner-passkey"
                      type="password"
                      placeholder="••••••••"
                      {...regPartner('passkey')}
                      className="input-field w-full"
                    />
                    {partnerErrors.passkey && (
                      <p className="mt-1 text-xs text-red-500 font-body">{partnerErrors.passkey.message}</p>
                    )}
                  </div>

                  <div className="pt-1">
                    <button type="submit" disabled={isLoading} className="btn-primary w-full">
                      {isLoading ? 'Authenticating...' : 'Access Partner Portal'}
                    </button>
                  </div>

                  <div className="flex justify-center pt-1">
                    <Link
                      href="/forgot-password"
                      className="text-xs font-body text-ink-4 hover:text-ink transition-colors underline underline-offset-4 italic"
                    >
                      Forgot your passkey?
                    </Link>
                  </div>
                </form>
              </>
            )}

            {/* ── PASSKEY (all tabs) ──────────────────────────────────────── */}
            <div className="mt-6 border-t border-stone/40 pt-5 dark:border-stone/20">
              <button
                type="button"
                onClick={onPasskeySignIn}
                disabled={isLoading}
                className="btn-secondary w-full disabled:opacity-60"
              >
                Sign in with a passkey
              </button>
              <p className="mt-2 text-center font-body text-xs text-ink-4">Touch ID, Face ID, Windows Hello or a security key</p>
              {passkeyError && (
                <p role="alert" className="mt-2 text-center font-body text-xs text-red-600 dark:text-red-400">
                  {passkeyError}
                </p>
              )}
            </div>
          </div>
          {/* End card */}

        </div>
      </div>
    </div>
  );
}

// ── Page export with Suspense boundary (required for useSearchParams) ─────────
export default function LoginPage() {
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
      <LoginForm />
    </Suspense>
  );
}
