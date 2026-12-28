import type { PageTest, RenderCheck } from '../types';

/** Small helpers for the checks of the guided projects. */

/** A check with its own small program. It throws an Error that says what is wrong. */
export const check = (id: string, description: string, body: string): PageTest => ({ id, description, assert: `(() => { ${body} return true; })()` });

/** The same for code that takes a while: the program may use `await`, and `wait(ms)`. */
export const checkLater = (id: string, description: string, body: string): PageTest => ({ id, description, assert: `(async () => { const wait = (ms) => new Promise((done) => setTimeout(done, ms)); ${body} return true; })()` });

/** `message` is code: a text in quotes, or an expression that builds one. */
export const fail = (condition: string, message: string) => `if (${condition}) throw new Error(${message});`;

/** A check on the page as the browser draws it. */
export const drawn = (id: string, description: string, render: RenderCheck, viewport?: number): PageTest => ({ id, description, render, viewport });
