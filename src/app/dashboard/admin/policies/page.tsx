'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function PoliciesRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard/admin/settings?tab=policies');
  }, [router]);

  return (
    <div className="py-12 text-center font-mono text-xs uppercase tracking-widest text-ink-4 animate-pulse">
      Redirecting to Settings → Policies...
    </div>
  );
}
