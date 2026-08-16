'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { User } from './types';

export function useAuthUser(expectedRole?: string, expectedPermission?: string) {
  const router = useRouter();
  const pathname = usePathname();
  const { setTheme } = useTheme();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('kaizen_access_token');
    if (!token) { router.push('/login'); return; }
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64.padEnd(base64.length + (4 - base64.length % 4) % 4, '=');
      const jsonPayload = decodeURIComponent(atob(padded).split('').map(function(c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      const payload = JSON.parse(jsonPayload);

      // Support both new format (roles[]) and old format (role string)
      const userRoles: string[] = Array.isArray(payload.roles) && payload.roles.length > 0
        ? payload.roles
        : payload.role ? [payload.role] : [];

      if (userRoles.length === 0) {
        localStorage.removeItem('kaizen_access_token');
        router.push('/login');
        return;
      }

      const userPermissions: string[] = payload.permissions || [];

      // Check role requirement (admin, staff, member, user all allowed on staff views)
      const hasRole = !expectedRole || 
                     userRoles.includes('admin') || 
                     userRoles.includes(expectedRole) || 
                     (expectedRole === 'staff' && (userRoles.includes('member') || userRoles.includes('user')));

      if (expectedRole && !hasRole) {
        console.warn(`[useAuthUser] Redirecting: missing role. Expected: ${expectedRole}, UserRoles:`, userRoles);
        const roleRoutes: Record<string, string> = {
          admin: '/dashboard/admin',
          client: '/dashboard/client',
          partner: '/dashboard/partner',
          staff: '/dashboard/staff',
          member: '/dashboard/staff',
          user: '/dashboard/staff',
        };
        router.replace(roleRoutes[userRoles[0]] || '/dashboard/staff');
        return;
      }

      // Check permission requirement strictly
      // We do NOT redirect immediately if the token is missing the permission,
      // because the token might be stale. We wait for /auth/me to return fresh data.
      // ── Set user immediately from JWT so the dashboard renders without waiting ──
      // JWT payload only has { sub, email, roles, permissions } — use email prefix as name fallback.
      const emailName = (payload.email || '').split('@')[0] || 'User';
      queueMicrotask(() => {
        setUser({ id: payload.sub, first_name: emailName, last_name: '', email: payload.email || '', roles: userRoles, permissions: payload.permissions || [], avatar_url: null });
      });

      // ── Silently enrich with full name from /auth/me in the background ──
      // This updates the displayed name once the API responds, without blocking render.
      const apiBase = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');
      fetch(`${apiBase}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => r.json())
        .then((body) => {
          const u = body?.data?.user;
          if (u) {
            const freshRoles = u.roles || [];
            const freshPermissions = u.permissions || [];
            
            // Re-check role requirement with fresh data
            const freshHasRole = !expectedRole || 
                                freshRoles.includes('admin') || 
                                freshRoles.includes(expectedRole) || 
                                (expectedRole === 'staff' && (freshRoles.includes('member') || freshRoles.includes('user')));

            if (expectedRole && !freshHasRole) {
              console.warn(`[useAuthUser] Fresh data missing role. Expected: ${expectedRole}, UserRoles:`, freshRoles);
              const roleRoutes: Record<string, string> = {
                admin: '/dashboard/admin',
                client: '/dashboard/client',
                partner: '/dashboard/partner',
                staff: '/dashboard/staff',
                member: '/dashboard/staff',
                user: '/dashboard/staff',
              };
              router.replace(roleRoutes[freshRoles[0]] || '/dashboard/staff');
              return;
            }

            // Re-check permission requirement with fresh data
            if (expectedPermission && !freshPermissions.includes(expectedPermission)) {
              console.warn(`[useAuthUser] Fresh data missing permission. Expected: ${expectedPermission}, UserPermissions:`, freshPermissions);
              const roleRoutes: Record<string, string> = {
                admin: '/dashboard/admin',
                client: '/dashboard/client',
                partner: '/dashboard/partner',
                staff: '/dashboard/staff',
              };
              router.replace(roleRoutes[freshRoles[0]] || '/dashboard/staff');
              return;
            }

            if (u.theme_preference && !localStorage.getItem('kaizen-theme')) {
              setTheme(u.theme_preference);
            }

            // Build avatar URL (backend path relative to API base)
            const avatarPath = u.avatar_url || null;
            const apiBase2 = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api').replace('/api', '').replace(/\/$/, '');
            const fullAvatarUrl = avatarPath
              ? (avatarPath.startsWith('http') ? avatarPath : `${apiBase2}${avatarPath}`)
              : null;

            setUser((prev) => prev
              ? { ...prev, id: u.id || prev.id, first_name: u.first_name || prev.first_name, last_name: u.last_name || prev.last_name, roles: freshRoles, permissions: freshPermissions, avatar_url: fullAvatarUrl }
              : { id: u.id, first_name: u.first_name || 'User', last_name: u.last_name || '', email: u.email || '', roles: freshRoles, permissions: freshPermissions, avatar_url: fullAvatarUrl }
            );
          }
        })
        .catch(() => { /* silently ignore — we already rendered with fallback */ });

    } catch { router.push('/login'); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expectedRole, expectedPermission, pathname]);

  return user;
}
