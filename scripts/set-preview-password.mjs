// Sets the preview mode password: writes only its salted PBKDF2-SHA256 hash to
// src/app/previewKey.ts. Usage: npm run preview-password -- "your password"
// With no password, clears it (preview mode then cannot be turned on).
import { pbkdf2Sync, randomBytes } from 'node:crypto';
import { writeFileSync } from 'node:fs';

const ITERATIONS = 600_000;
const password = process.argv[2];
const header = '// Written by scripts/set-preview-password.mjs. Holds only a salted hash, never the password.\n';
const type = "export interface PreviewKey { salt: string; iterations: number; hash: string }\n";
let body;
if (password) {
  const salt = randomBytes(16);
  const hash = pbkdf2Sync(password, salt, ITERATIONS, 32, 'sha256');
  body = `export const PREVIEW_KEY: PreviewKey | null = {\n  salt: '${salt.toString('hex')}',\n  iterations: ${ITERATIONS},\n  hash: '${hash.toString('hex')}',\n};\n`;
} else {
  body = 'export const PREVIEW_KEY: PreviewKey | null = null;\n';
}
writeFileSync(new URL('../src/app/previewKey.ts', import.meta.url), header + type + body);
console.log(password ? 'Preview password set.' : 'Preview password cleared.');
