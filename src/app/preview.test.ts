import { pbkdf2Sync } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { checkPreviewPassword, previewPasswordIsSet } from './preview';
import { parseSettings } from './settings';

// A test key made the same way scripts/set-preview-password.mjs does (fewer iterations, for speed).
const salt = '00112233445566778899aabbccddeeff';
const key = { salt, iterations: 1000, hash: pbkdf2Sync('open sesame', Buffer.from(salt, 'hex'), 1000, 32, 'sha256').toString('hex') };

describe('preview mode', () => {
  it('accepts only the right password', async () => {
    expect(await checkPreviewPassword('open sesame', key)).toBe(true);
    expect(await checkPreviewPassword('open sesame!', key)).toBe(false);
    expect(await checkPreviewPassword('', key)).toBe(false);
  });

  it('never unlocks when no password is set', async () => {
    expect(previewPasswordIsSet(null)).toBe(false);
    expect(await checkPreviewPassword('anything', null)).toBe(false);
  });

  it('is off by default and stays off unless stored as exactly true', () => {
    expect(parseSettings({}).previewMode).toBe(false);
    expect(parseSettings({ previewMode: 'yes' }).previewMode).toBe(false);
    expect(parseSettings({ previewMode: true }).previewMode).toBe(__PREVIEW_MODE__);
  });
});
