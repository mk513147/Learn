import type { Concept } from '../concepts';

/** Extra lexicon concepts taught by: sec.authn-vs-authz, sec.password-hashing, sec.cookies-sessions, sec.jwt, sec.brute-force, sec.secrets. */
export const secIdentityConcepts: Concept[] = [
  { id: 'mfa', label: 'multi-factor authentication', taughtIn: 'sec.authn-vs-authz', plain: 'Signing in with two or more different kinds of proof, such as a password and a code from your phone. Often shortened to MFA.', prose: [/\bMFA\b/, /\b2FA\b/, /\bmulti-factor\b/i, /\btwo-factor\b/i] },
  { id: 'work-factor', label: 'work factor', taughtIn: 'sec.password-hashing', plain: 'A setting that says how much work one password hash takes, in time or memory. Raise it, and every guess costs more.', prose: [/\bwork factors?\b/i] },
  { id: 'cookie-prefixes', label: '__Host- and __Secure- cookie prefixes', taughtIn: 'sec.cookies-sessions', plain: 'Cookie names that start with __Host- or __Secure-. The browser only accepts them with the matching safety settings, such as Secure.', prose: [/__Host-/, /__Secure-/] },
  { id: 'jwt-alg-attacks', label: 'alg "none" and algorithm confusion', taughtIn: 'sec.jwt', plain: 'Two classic JWT attacks: a token that claims it needs no signature, and a token that switches the signing method so a public key acts as a secret.', prose: [/\balgorithm confusion\b/i, /\balg[: ]+"?none"?/i] },
  { id: 'password-spraying', label: 'password spraying', taughtIn: 'sec.brute-force', plain: 'Trying one or two very common passwords on many different accounts.', prose: [/\bpassword spraying\b/i] },
  { id: 'k-anonymity', label: 'k-anonymity', taughtIn: 'sec.brute-force', plain: 'Asking a question in a way that hides you in a crowd: you send only a small piece that many possible answers share.', prose: [/\bk-anonymity\b/i] },
];
