import { PREVIEW_KEY, type PreviewKey } from './previewKey';

/**
 * Preview mode password check. Only a salted PBKDF2-SHA256 hash of the password is
 * in the code (previewKey.ts, written by `npm run preview-password`), never the
 * password itself. The slow hash makes guessing expensive.
 */
export function previewPasswordIsSet(key: PreviewKey | null = PREVIEW_KEY): boolean {
  return key !== null;
}

const fromHex = (hex: string) => new Uint8Array(hex.match(/../g)!.map((b) => parseInt(b, 16)));

export async function checkPreviewPassword(password: string, key: PreviewKey | null = PREVIEW_KEY): Promise<boolean> {
  if (!key || !password) return false;
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(
    await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(key.salt), iterations: key.iterations }, material, 256),
  );
  const want = fromHex(key.hash);
  if (bits.length !== want.length) return false;
  let diff = 0;
  for (let i = 0; i < want.length; i++) diff |= bits[i]! ^ want[i]!;
  return diff === 0;
}
