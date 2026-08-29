import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Routes that don't need auth
const PUBLIC_ROUTES = ['/login', '/forgot-password', '/reset-password'];
const INVITE_PREFIX = '/invite/';

const ROLE_ROUTES: Record<string, string> = {
  staff: '/dashboard/staff',
  admin: '/dashboard/admin',
  client: '/dashboard/client',
  partner: '/dashboard/partner',
};

function getDashboardForRole(role: string): string {
  return ROLE_ROUTES[role] ?? '/dashboard/staff';
}

function decodeJwtPayload(token: string): { roles?: string[]; role?: string; exp?: number } | null {
  try {
    const payload = token.split('.')[1];
    const decoded = JSON.parse(Buffer.from(payload, 'base64').toString('utf-8'));
    return decoded;
  } catch {
    return null;
  }
}

/** Returns the primary role from a decoded JWT payload (supports both old `role` and new `roles[]`) */
function getPrimaryRole(payload: { roles?: string[]; role?: string }): string {
  if (Array.isArray(payload.roles) && payload.roles.length > 0) {
    return payload.roles[0];
  }
  return payload.role ?? 'staff';
}

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const tokenCookie = request.cookies.get('kaizen_access_token')?.value;

  // ── 1. Logged-in guard: redirect authenticated users away from auth pages ──
  // This MUST run before the public-route pass-through, otherwise the early
  // return lets logged-in users back onto /login, /forgot-password, etc.
  const isPublicRoute =
    PUBLIC_ROUTES.some((r) => pathname.startsWith(r)) ||
    pathname.startsWith(INVITE_PREFIX);

  if (isPublicRoute && tokenCookie) {
    const payload = decodeJwtPayload(tokenCookie);
    // Only redirect if the token is still valid
    if (payload && payload.exp && payload.exp * 1000 > Date.now()) {
      const role = getPrimaryRole(payload);
      return NextResponse.redirect(new URL(getDashboardForRole(role), request.url));
    }
    // Token present but expired/invalid — clear it and let them through
    const res = NextResponse.next();
    res.cookies.delete('kaizen_access_token');
    return res;
  }

  // ── 2. Pass unauthenticated users through to public / invite routes ────────
  if (isPublicRoute) {
    return NextResponse.next();
  }

  // ── 3. Protect dashboard, setup, welcome, and onboarding routes ─────────────
  if (
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/setup') ||
    pathname.startsWith('/welcome') ||
    pathname.startsWith('/onboarding')
  ) {
    if (!tokenCookie) {
      // No token → send to login with redirect parameter
      const redirectUrl = pathname === '/dashboard' || pathname === '/dashboard/' ? '/login' : `/login?redirect=${encodeURIComponent(pathname)}`;
      return NextResponse.redirect(new URL(redirectUrl, request.url));
    }

    const payload = decodeJwtPayload(tokenCookie);

    // Expired or invalid token → clear cookie + send to login
    if (!payload || (payload.exp && payload.exp * 1000 < Date.now())) {
      const redirectUrl = pathname === '/dashboard' || pathname === '/dashboard/' ? '/login' : `/login?redirect=${encodeURIComponent(pathname)}`;
      const res = NextResponse.redirect(new URL(redirectUrl, request.url));
      res.cookies.delete('kaizen_access_token');
      return res;
    }

    if (pathname.startsWith('/dashboard')) {
      const role = getPrimaryRole(payload);
      const allowedPrefix = getDashboardForRole(role);

      // Generic /dashboard → redirect to role dashboard
      if (pathname === '/dashboard' || pathname === '/dashboard/') {
        return NextResponse.redirect(new URL(allowedPrefix, request.url));
      }

      // Accessing the wrong role's dashboard → redirect to correct one
      const allPrefixes = Object.values(ROLE_ROUTES);
      const isOnWrongDashboard =
        allPrefixes.some((p) => pathname.startsWith(p)) &&
        !pathname.startsWith(allowedPrefix);

      if (isOnWrongDashboard) {
        return NextResponse.redirect(new URL(allowedPrefix, request.url));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/).*)'],
};
