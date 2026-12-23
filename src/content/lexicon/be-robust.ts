import type { Concept } from '../concepts';

/** Extra lexicon concepts taught by: be.validation, be.error-handling, be.authn, be.authz, be.jwt, be.pagination. */
export const beRobustConcepts: Concept[] = [
  { id: 'auth-tokens', label: 'access and refresh tokens', taughtIn: ['be.jwt', 'sec.jwt'], plain: 'An access token is a short-lived pass sent with each request. A refresh token is a longer-lived secret, used only to get a new access token.', prose: [/\b(access|refresh) tokens?\b/i] },
];
