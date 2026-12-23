import type { Concept } from '../concepts';

/** Extra lexicon concepts taught by: ops.dev-vs-prod, ops.domains-dns, ops.hosting, ops.ssl, ops.reverse-proxy, ops.docker. */
export const opsHostingConcepts: Concept[] = [
  { id: 'dns-zone', label: 'zone files, CAA and email records', taughtIn: 'ops.domains-dns', plain: 'A zone is all the DNS records of one domain. CAA records limit which authorities may issue certificates; SPF, DKIM and DMARC are TXT records that protect email.', prose: [/\bCAA\b/, /\bzone (files?|apex)\b/i, /\bALIAS records?\b/i, /\bCNAME flattening\b/i, /\b(SPF|DKIM|DMARC)\b/] },
  { id: 'cold-start', label: 'cold start', taughtIn: 'ops.hosting', plain: 'The extra wait when a serverless function is called after a quiet spell, while the provider starts it up.', prose: [/\bcold starts?\b/i] },
  { id: 'acme-challenges', label: 'ACME challenges, wildcard and intermediate certificates', taughtIn: 'ops.ssl', plain: 'A certificate authority checks control of a domain with a challenge: a file served over HTTP (HTTP-01) or a TXT record (DNS-01). Wildcards need DNS-01.', prose: [/\b(HTTP|DNS)-01\b/, /\bwildcard certificates?\b/i, /\bintermediate certificates?\b/i] },
  { id: 'docker-build', label: 'docker commands, .dockerignore and multi-stage builds', taughtIn: 'ops.docker', plain: 'docker build makes an image from a Dockerfile; docker run starts a container from it. A multi-stage build leaves the build tools out of the final image.', prose: [/\bdocker (build|run|compose|ps|logs|push|pull|stop|tag)\b/, /\bdockerignore\b/i, /\bmulti-stage builds?\b/i] },
];
