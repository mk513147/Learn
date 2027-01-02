import type { Concept } from '../concepts';

/** Extra lexicon concepts taught by: devtools.network, devtools.failed-requests, devtools.blocked-requests, devtools.slow-network, devtools.storage. */
export const devtoolsNetworkConcepts: Concept[] = [
  { id: 'request-initiator', label: 'initiator', taughtIn: 'devtools.network', plain: 'Whoever started a request: a line of the HTML, a line of a script, or you.', prose: [/\binitiators?\b/i] },
  { id: 'net-errors', label: 'net::ERR_ messages', taughtIn: ['devtools.failed-requests', 'devtools.common-errors', 'devtools.async-errors'], plain: 'How Chrome names a connection problem. No server answered, and the rest of the name says why.', prose: [/\bnet::ERR_/] },
  { id: 'mixed-content', label: 'mixed content', taughtIn: 'devtools.blocked-requests', plain: 'A safe page (https://) that asks for something over an unsafe address (http://). Browsers block it.', prose: [/\bmixed[- ]content\b/i] },
  { id: 'throttling', label: 'throttling', taughtIn: ['devtools.slow-network', 'devtools.failed-requests', 'tools.devtools'], plain: 'Making the connection slower on purpose, to see how a page behaves then.', prose: [/\bthrottling\b/i] },
];
