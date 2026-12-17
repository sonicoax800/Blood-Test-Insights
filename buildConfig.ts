/**
 * Resolves the Vite `base` used for asset URLs.
 *
 * - Local dev / custom domain: '/'
 * - GitHub project page: '/REPO_NAME/' (set BASE_PATH=/REPO_NAME/ at build time)
 *
 * Routing uses HashRouter, so page navigation works under any base path
 * without a server-side SPA fallback.
 */
export function resolveBase(raw: string | undefined): string {
  if (!raw || raw.trim() === '' || raw.trim() === '/') return '/';
  let base = raw.trim();
  if (/^[a-z]+:\/\//i.test(base) || base.includes('..')) {
    throw new Error(`BASE_PATH must be a same-origin path such as /blood-test-insights/, got "${raw}"`);
  }
  if (!base.startsWith('/')) base = `/${base}`;
  if (!base.endsWith('/')) base = `${base}/`;
  return base;
}

/**
 * Restrictive Content Security Policy, injected into production builds only
 * (the Vite dev server needs inline scripts and websockets for hot reload).
 * connect-src 'none' means app code cannot make network requests at all.
 */
export const PRODUCTION_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  "worker-src 'none'",
  "manifest-src 'self'",
].join('; ');
