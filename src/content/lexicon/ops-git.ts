import type { Concept } from '../concepts';

/** Extra lexicon concepts taught by: ops.git, ops.github, ops.branches, ops.pull-requests, ops.build-systems, ops.env-vars. */
export const opsGitConcepts: Concept[] = [
  { id: 'semver', label: 'semver and version ranges', taughtIn: 'ops.build-systems', plain: 'Version numbers written major.minor.patch, such as 1.4.2. A range such as ^1.2.0 says which versions a project accepts.', prose: [/\bsemver\b/i, /\bcaret ranges?\b/i, /\btilde ranges?\b/i] },
  { id: 'squash-merge', label: 'squash merging', taughtIn: 'ops.pull-requests', plain: 'Merging a pull request as one single new commit that holds all of its changes.', prose: [/\bsquash(ed|ing)? (and )?merg\w*/i] },
];
