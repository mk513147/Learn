/// <reference types="node" />
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const html = readFileSync(new URL('../../../public/preview.html', import.meta.url), 'utf8');

describe('preview frame (public/preview.html)', () => {
  it('allows exactly its own script, by hash (run node scripts/hash-preview.mjs after editing it)', () => {
    const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)];
    expect(scripts).toHaveLength(1);
    const hash = createHash('sha256').update(scripts[0]![1]!, 'utf8').digest('base64');
    const csp = /http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(html)?.[1] ?? '';
    expect(csp).toContain(`script-src 'sha256-${hash}'`);
  });

  it('can fetch nothing and run nothing else', () => {
    const csp = /http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(html)?.[1] ?? '';
    for (const rule of ["default-src 'none'", "connect-src 'none'", "frame-src 'none'", "img-src data:", "form-action 'none'", "base-uri 'none'"]) expect(csp).toContain(rule);
    expect(csp).not.toContain('unsafe-inline\'; ' + 'script');
    expect(csp).not.toMatch(/script-src[^;]*unsafe/);
  });
});
