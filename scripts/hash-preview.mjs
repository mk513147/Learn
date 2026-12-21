#!/usr/bin/env node
/**
 * public/preview.html allows exactly one script, by its SHA-256 hash.
 * After editing that script, run `node scripts/hash-preview.mjs` to update the
 * hash in its Content-Security-Policy. `npm test` fails while they differ.
 */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const file = new URL('../public/preview.html', import.meta.url);
const html = readFileSync(file, 'utf8');
const script = /<script>([\s\S]*?)<\/script>\s*<\/head>/.exec(html)?.[1];
if (script === undefined) throw new Error('No <script> in public/preview.html');
const hash = createHash('sha256').update(script, 'utf8').digest('base64');
const next = html.replace(/'sha256-[^']*'/, `'sha256-${hash}'`);
if (next !== html) writeFileSync(file, next);
console.log(next !== html ? `Updated the hash: sha256-${hash}` : `Hash already up to date: sha256-${hash}`);
