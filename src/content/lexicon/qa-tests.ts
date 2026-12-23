import type { Concept } from '../concepts';

/** Extra lexicon concepts taught by: qa.unit-testing, qa.test-doubles, qa.integration-testing, qa.e2e-testing, qa.regression, qa.negative-testing. */
export const qaTestsConcepts: Concept[] = [
  { id: 'mock-functions', label: 'vi.fn and jest.fn', taughtIn: 'qa.test-doubles', plain: 'A ready-made stand-in function from the test runner. It records every call, and can give back an answer you choose.', code: [/\b(vi|jest)\.fn\b/], prose: [/\b(vi|jest)\.fn\b/] },
  { id: 'fake-timers', label: 'fake timers', taughtIn: 'qa.test-doubles', plain: 'A test runner feature that swaps the real clock for one the test controls, so a test can jump ahead in time at once.', code: [/\b(vi|jest)\.useFakeTimers\b/], prose: [/\bfake timers\b/i, /\buseFakeTimers\b/] },
  { id: 'supertest', label: 'supertest', taughtIn: 'qa.integration-testing', plain: 'A library that sends HTTP requests to an Express app from inside a test, so you can check the answers.', prose: [/\bsupertest\b/i] },
  { id: 'test-pyramid', label: 'test pyramid', taughtIn: 'qa.integration-testing', plain: 'A rule of thumb for a healthy mix of tests: many fast unit tests, fewer integration tests, and only a few slow tests of the whole app.', prose: [/\btest(ing)? (pyramid|trophy)\b/i] },
  { id: 'locators', label: 'locators (getByRole, getByLabel)', taughtIn: 'qa.e2e-testing', plain: 'How a browser test finds an element on the page, such as getByRole("button", { name: "Save" }).', code: [/\bgetBy(Role|Label|Text|Placeholder|TestId|AltText|Title)\b/], prose: [/\blocators?\b/i, /\bgetBy(Role|Label|Text|Placeholder|TestId)\b/] },
  { id: 'snapshot-test', label: 'snapshot tests', taughtIn: 'qa.regression', plain: 'A test that saves a copy of some output the first time it runs, then fails whenever later output differs from that copy.', code: [/\btoMatch(Inline)?Snapshot\b/], prose: [/\bsnapshot tests?\b/i, /\btoMatch(Inline)?Snapshot\b/] },
];
