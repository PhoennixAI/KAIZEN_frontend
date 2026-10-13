'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Layers } from 'lucide-react';


export default function InvitePage() {
  const router = useRouter();
  const params = useParams();
  const token = (params?.token as string) || '';

  const [isLoading, setIsLoading] = useState(true);
  const [inviteState, setInviteState] = useState<'valid' | 'invalid' | 'used' | 'expired' | 'redirecting'>('valid');
  const [inviteEmail, setInviteEmail] = useState('');

  useEffect(() => {
    const validateToken = async () => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        const apiBase = typeof window !== 'undefined' ? '/api' : (process.env.NEXT_PRIVATE_API_URL || 'http://localhost:3002/api');
        const res = await fetch(`${apiBase}/auth/invite/${token}`, {
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json' }
        });
        clearTimeout(timeoutId);

        const data = await res.json();

        if (res.ok && data.success) {
          const email = data.data?.email || '';
          if (email) setInviteEmail(email);
          setInviteState('redirecting');
          router.push(`/register?token=${token}${email ? `&email=${encodeURIComponent(email)}` : ''}`);
        } else {
          const msg = data.message?.toLowerCase() || '';
          if (msg.includes('used')) setInviteState('used');
          else if (msg.includes('expired')) setInviteState('expired');
          else setInviteState('invalid');
        }
      } catch (err: any) {
        console.error("Invite validation error:", err);
        setInviteState('invalid');
      } finally {
        setIsLoading(false);
      }
    };

    if (token) {
      validateToken();
    } else {
      const timer = setTimeout(() => {
        setInviteState('invalid');
        setIsLoading(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [token]);

  return (
    <div className="flex w-full min-h-screen bg-off-white">

      {/* ── Left Brand Panel ──────────────────────────────────────────────── */}
      <div className="hidden lg:flex w-[45%] bg-slate-dark text-white p-12 flex-col justify-between">
        <div className="flex flex-col gap-6 mt-12">
          <div className="flex items-center gap-4">
            <Layers className="w-10 h-10 text-white" strokeWidth={1.5} />
            <h1 className="font-display text-5xl uppercase tracking-tight text-white">KAIZEN OS</h1>
          </div>

          <div>
            <div className="font-mono text-xs uppercase text-slate-light mb-8">
              INVITATION TO JOIN
            </div>
            <p className="font-body italic text-white/80 text-xl leading-relaxed max-w-md">
              Welcome. Your account is awaiting activation  set your password to get started.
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

      {/* ── Right Panel ───────────────────────────────────────────────────── */}
      <div className="w-full lg:w-[55%] bg-off-white flex flex-col justify-center px-6 sm:px-12 lg:px-16 py-12">
        <div className="w-full max-w-[420px] mx-auto">

          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-10 lg:hidden">
            <Layers className="w-7 h-7 text-slate-dark" strokeWidth={1.5} />
            <span className="font-display text-2xl uppercase tracking-tight text-ink">KAIZEN OS</span>
          </div>

          {/* Card */}
          <div className="bg-white rounded-2xl border border-stone/60 shadow-sm p-7">

            {/* Heading */}
            <div className="mb-6">
              <div className="font-mono text-[10px] uppercase tracking-wider text-ink-4 flex items-center gap-2 mt-2">
                <span className="w-1.5 h-1.5 rounded-full bg-olive animate-pulse" />
                {isLoading ? 'Validating token...' : inviteState === 'redirecting' ? 'Token verified' : 'Invitation status'}
              </div>
              <h2 className="font-display text-3xl uppercase tracking-tight text-ink">Accept Invitation</h2>

            </div>

            {/* States */}
            {isLoading ? (
              <div className="py-8 flex flex-col items-center justify-center gap-4">
                <div className="w-8 h-8 border-2 border-slate-dark border-t-transparent rounded-full animate-spin" />
                <p className="font-mono text-xs uppercase tracking-wider text-ink-4 animate-pulse">
                  Validating invitation token...
                </p>
              </div>

            ) : inviteState === 'redirecting' ? (
              <div className="py-8 flex flex-col items-center justify-center gap-4">
                <div className="w-8 h-8 border-2 border-olive border-t-transparent rounded-full animate-spin" />
                <div className="text-center">
                  <p className="font-mono text-xs uppercase tracking-wider text-olive">
                    Token Validated ✓
                  </p>
                  <p className="font-body text-sm text-ink-4 mt-1">
                    Redirecting to registration...
                  </p>
                  {inviteEmail && (
                    <p className="font-mono text-[11px] text-ink-3 mt-2">{inviteEmail}</p>
                  )}
                </div>
              </div>

            ) : inviteState === 'expired' ? (
              <div className="bg-fog border-l-4 border-[#C0392B] rounded-r-md p-5 font-mono text-sm text-ink leading-relaxed">
                <div className="text-[9px] uppercase tracking-[0.16em] text-ink-4 mb-3">SYSTEM · RESPONSE</div>
                <span className="font-medium text-[#C0392B]">INVITE_EXPIRED</span>
                <br />
                / This invite link has expired. Please contact your admin for a new invitation.
                <div className="mt-6">
                  <button onClick={() => router.push('/login')} className="btn-secondary w-full text-xs">
                    Return to Login
                  </button>
                </div>
              </div>

            ) : inviteState === 'used' ? (
              <div className="bg-fog border-l-4 border-[#B7891A] rounded-r-md p-5 font-mono text-sm text-ink leading-relaxed">
                <div className="text-[9px] uppercase tracking-[0.16em] text-ink-4 mb-3">SYSTEM · RESPONSE</div>
                <span className="font-medium text-[#B7891A]">INVITE_USED</span>
                <br />
                / This invite link has already been used to register an account. Please sign in.
                <div className="mt-6">
                  <button onClick={() => router.push('/login')} className="btn-primary w-full text-xs">
                    Go to Login
                  </button>
                </div>
              </div>

            ) : inviteState === 'invalid' ? (
              <div className="bg-fog border-l-4 border-[#C0392B] rounded-r-md p-5 font-mono text-sm text-ink leading-relaxed">
                <div className="text-[9px] uppercase tracking-[0.16em] text-ink-4 mb-3">SYSTEM · RESPONSE</div>
                <span className="font-medium text-[#C0392B]">INVITE_INVALID</span>
                <br />
                / The provided invite token is invalid or does not exist. Please check your invitation link.
                <div className="mt-6">
                  <button onClick={() => router.push('/login')} className="btn-secondary w-full text-xs">
                    Return to Login
                  </button>
                </div>
              </div>

            ) : null}

          </div>
          {/* end card */}

        </div>
      </div>

    </div>
  );
}
