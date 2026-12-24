// Written by scripts/set-preview-password.mjs. Holds only a salted hash, never the password.
export interface PreviewKey { salt: string; iterations: number; hash: string }
export const PREVIEW_KEY: PreviewKey | null = {
  salt: '8d86ae29e0f0d56bba3a364f4aeda65b',
  iterations: 600000,
  hash: '3f503c14768ce793b40e1db7ab8cec6f23af7500a9181dd0d55e862eecdd8448',
};
