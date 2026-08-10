'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { authApi } from '@/lib/auth';
import { AxiosError } from 'axios';
import { X } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

const schema = z.object({
  email: z.string().email('Please enter a valid email address.'),
});
type Form = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<Form>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: Form) => {
    setIsLoading(true);
    setServerError('');
    try {
      await authApi.forgotPassword(data.email);
      setSuccess(true);
    } catch (err) {
      const error = err as AxiosError<{ message: string }>;
      setServerError(error.response?.data?.message || 'Protocol failure. System offline.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-off-white dark:bg-ink flex flex-col justify-center items-center px-4 py-12 relative">
      {/* Theme toggle — top right */}
      <div className="absolute top-5 right-5">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-[440px]">
        

        <div className="bg-white dark:bg-ink-2 rounded-2xl border border-stone/60 shadow-sm p-7 sm:p-8">
          {success ? (
            /* ── Success state ── */
            <>
              <div className="mb-6 text-center">
                <div className="font-mono text-[10px] uppercase tracking-wider text-ink-4 flex items-center justify-center gap-2 mb-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-olive" />
                  Transmission queued
                </div>
                <h2 className="font-display text-3xl uppercase tracking-tight text-ink dark:text-off-white">Request Received</h2>
              </div>

              <div
                style={{
                  background: 'rgb(239, 240, 234)',
                  borderLeft: '4px solid rgb(85, 105, 112)',
                  borderRadius: '0px 6px 6px 0px',
                  padding: '20px 24px',
                }}
                className="mb-6 text-left"
              >
                <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-4 mb-3">SYSTEM · RESPONSE</div>
                <p className="font-body text-sm text-ink-4 leading-relaxed">
                  If the address{' '}
                  <span className="font-semibold text-ink">{getValues('email')}</span>{' '}
                  matches an active profile, reset instructions have been transmitted.
                </p>
              </div>

              <Link
                href="/login"
                className="font-mono text-xs text-ink-4 hover:text-ink transition-colors uppercase tracking-wider block text-center"
              >
                Return to System Login
              </Link>
            </>
          ) : (
            /* ── Form state ── */
            <>
              <div className="mb-6 text-center">
                <div className="font-mono text-[10px] uppercase tracking-wider text-ink-4 flex items-center justify-center gap-2 mb-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-olive animate-pulse" />
                  SYS_RDY
                </div>
                <h2 className="font-display text-3xl uppercase tracking-tight text-ink font-medium dark:text-off-white">System Access Recovery</h2>
                <i className="font-body text-xs text-ink-4 mt-2 leading-relaxed">
                  Submit your registered email address below.
                </i>
              </div>

              {serverError && (
                <div className="mb-5 p-4 border border-[#C0392B]/20 bg-[#C0392B]/5 text-[#C0392B] text-sm rounded-lg flex items-start gap-3 relative text-left">
                  <span className="font-mono text-xs mt-0.5 shrink-0">ERR</span>
                  <span className="font-body leading-snug">{serverError}</span>
                  <button type="button" onClick={() => setServerError('')} className="absolute top-3 right-3 text-[#C0392B]/50 hover:text-[#C0392B] transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
                <div className="text-left">
                  <label htmlFor="forgot-email" className="input-label">Registered Email Address</label>
                  <input
                    id="forgot-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@company.com"
                    {...register('email')}
                    className="input-field w-full"
                  />
                  {errors.email && <p className="mt-1 text-xs text-red-500 font-body">{errors.email.message}</p>}
                </div>

                <div className="pt-1">
                  <button type="submit" disabled={isLoading} className="btn-primary w-full">
                    {isLoading ? 'Processing...' : 'Initiate Reset Protocol →'}
                  </button> 
                  <div className="mt-4 text-center">
                    <Link href="/login" className="font-mono text-xs text-ink-4 hover:text-ink italic transition-colors uppercase tracking-wider">
                      Return to System Login
                    </Link>
                  </div>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
