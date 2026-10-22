/**
 * Turn a backend file path (e.g. `/uploads/avatar-123.png`) into a URL the
 * browser can load.
 *
 * The browser never talks to the backend directly: Next.js rewrites
 * `/uploads/*` (and `/api/*`) to the backend (see next.config.ts). So a
 * same-origin relative path is correct in every environment, and we must not
 * build an absolute backend origin on the client (NEXT_PRIVATE_* env vars are
 * not available in the browser).
 */
export function toAssetUrl(path?: string | null): string | null {
  if (!path) return null;
  if (/^(https?:)?\/\//i.test(path) || /^(data|blob):/i.test(path)) return path;
  return path.startsWith('/') ? path : `/${path}`;
}
