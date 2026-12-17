import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRODUCTION_CSP, resolveBase } from '../../buildConfig';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return name === 'test' ? [] : sourceFiles(p);
    return /\.(ts|tsx)$/.test(name) ? [p] : [];
  });
}

describe('GitHub Pages base path', () => {
  it.each([
    [undefined, '/'],
    ['', '/'],
    ['/', '/'],
    ['blood-test-insights', '/blood-test-insights/'],
    ['/blood-test-insights', '/blood-test-insights/'],
    ['/blood-test-insights/', '/blood-test-insights/'],
  ])('resolveBase(%j) → %j', (input, expected) => {
    expect(resolveBase(input)).toBe(expected);
  });

  it('rejects cross-origin or traversal bases', () => {
    expect(() => resolveBase('https://evil.example/')).toThrow();
    expect(() => resolveBase('/../x/')).toThrow();
  });

  it('uses HashRouter so routes work under /REPO_NAME/ without server fallback', () => {
    const app = readFileSync(join(ROOT, 'src/App.tsx'), 'utf8');
    expect(app).toContain('HashRouter');
    expect(app).not.toMatch(/BrowserRouter/);
  });

  it('index.html references only same-origin assets and has a CSP placeholder', () => {
    const html = readFileSync(join(ROOT, 'index.html'), 'utf8');
    expect(html).toContain('<!-- CSP_PLACEHOLDER -->');
    expect(html).not.toMatch(/(src|href)="(https?:)?\/\//);
  });
});

describe('privacy architecture', () => {
  it('CSP forbids network connections and inline/eval script', () => {
    expect(PRODUCTION_CSP).toContain("connect-src 'none'");
    expect(PRODUCTION_CSP).toContain("script-src 'self'");
    expect(PRODUCTION_CSP).not.toContain('unsafe-inline');
    expect(PRODUCTION_CSP).not.toContain('unsafe-eval');
  });

  it('application source contains no network calls, eval or raw HTML injection', () => {
    const banned = [
      /\bfetch\s*\(/,
      /XMLHttpRequest/,
      /sendBeacon/,
      /new\s+WebSocket/,
      /EventSource/,
      /\beval\s*\(/,
      /new\s+Function\s*\(/,
      /dangerouslySetInnerHTML/,
      /\.innerHTML\s*=/,
      /location\.reload/,
      /serviceWorker/,
    ];
    const files = sourceFiles(join(ROOT, 'src'));
    expect(files.length).toBeGreaterThan(20);
    for (const f of files) {
      const text = readFileSync(f, 'utf8');
      for (const re of banned) expect(re.test(text), `${f} matches ${re}`).toBe(false);
    }
  });

  it('health data is never put in URLs (no state in query strings)', () => {
    for (const f of sourceFiles(join(ROOT, 'src'))) {
      const text = readFileSync(f, 'utf8');
      expect(/searchParams\.set|URLSearchParams\(.*(result|ferritin|profile)/i.test(text), f).toBe(false);
    }
  });
});
