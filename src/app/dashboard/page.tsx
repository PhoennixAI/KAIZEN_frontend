'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Generic /dashboard — redirects to the role-specific panel.
 * The middleware handles this too, but this client-side fallback
 * catches cases where the cookie isn't set yet.
 */
export default function DashboardRedirect() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('kaizen_access_token');
    if (!token) {
      router.replace('/login');
      return;
    }
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const role: string = payload.role ?? 'member';
      const roleMap: Record<string, string> = {
        admin: '/dashboard/admin',
        client: '/dashboard/client',
        partner: '/dashboard/partner',
      };
      router.replace(roleMap[role] ?? '/dashboard/staff');
    } catch {
      router.replace('/login');
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-off-white flex items-center justify-center">
      <div className="font-mono text-sm text-ink-4">ROUTING...</div>
    </div>
  );
}
