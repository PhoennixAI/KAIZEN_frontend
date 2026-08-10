'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function OnboardingRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard/admin/settings?tab=onboarding');
  }, [router]);

  return (
    <div className="py-12 text-center font-mono text-xs uppercase tracking-widest text-ink-4 animate-pulse">
      Redirecting to Settings → Onboarding...
    </div>
  );
}
