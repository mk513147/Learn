/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { THEMES } from '../app/settings';

/**
 * Every colour theme must stay readable. Colours are read from global.css, so
 * the test checks what learners actually see. Thresholds are WCAG 2.2 AA:
 * 4.5:1 for normal text, 3:1 for large text and UI shapes.
 */

const css = readFileSync(new URL('./global.css', import.meta.url), 'utf8');

function block(selector: string): Record<string, string> {
  const start = css.indexOf(selector);
  if (start < 0) return {};
  const body = css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start));
  const vars: Record<string, string> = {};
  for (const m of body.matchAll(/(--[\w-]+|color-scheme):\s*([^;]+);/g)) vars[m[1]!] = m[2]!.trim();
  return vars;
}

const base = block(":root,\n[data-theme='dark']");
const palette = (id: string) => ({ ...base, ...(id === 'dark' ? {} : block(`[data-theme='${id}'] {`)) });

function luminance(hex: string): number {
  const m = hex.match(/^#([0-9a-f]{6})$/i);
  if (!m) throw new Error(`not a #rrggbb colour: ${hex}`);
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(m[1]!.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}
const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
};

describe('colour themes', () => {
  it('every theme in Settings has a palette in the CSS', () => {
    for (const t of THEMES) {
      if (t.id === 'dark') continue;
      expect(Object.keys(block(`[data-theme='${t.id}'] {`)).length, t.id).toBeGreaterThan(10);
    }
  });

  it('the Settings preview colours match the real palette', () => {
    for (const t of THEMES) {
      const p = palette(t.id);
      expect([p['--bg'], p['--accent'], p['--accent-2']], t.id).toEqual([...t.swatch]);
    }
  });

  it('declares the right light/dark scheme', () => {
    for (const t of THEMES) expect(palette(t.id)['color-scheme'], t.id).toBe(t.scheme);
  });

  for (const t of THEMES) {
    it(`${t.label}: text, links and buttons are readable`, () => {
      const p = palette(t.id);
      for (const surface of ['--bg', '--panel-solid', '--panel-2']) {
        expect(contrast(p['--text']!, p[surface]!), `${t.id} text on ${surface}`).toBeGreaterThanOrEqual(7);
        expect(contrast(p['--text-dim']!, p[surface]!), `${t.id} dim text on ${surface}`).toBeGreaterThanOrEqual(4.5);
        for (const c of ['--accent', '--success', '--warning', '--danger'])
          expect(contrast(p[c]!, p[surface]!), `${t.id} ${c} on ${surface}`).toBeGreaterThanOrEqual(3);
      }
      expect(contrast(p['--accent-ink']!, p['--accent']!), `${t.id} button text on accent`).toBeGreaterThanOrEqual(4.5);
    });
  }
});
