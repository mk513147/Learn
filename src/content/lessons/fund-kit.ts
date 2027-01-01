import type { CodeTest } from '../types';

/**
 * Checks for the labs of Programming Fundamentals, JavaScript & TypeScript and
 * How the Web Works. When one fails, it says in plain words what it found.
 */

/** Any value that JSON can hold, such as { status: 200, body: "Hi" }. Write the properties in the order the learner is asked for. */
type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

const SHOW = 'const show = (v) => typeof v === "string" ? \'"\' + v + \'"\' : typeof v === "object" ? JSON.stringify(v) : String(v);';

/** The printed line with this number (1 is the first) is exactly `want`. */
export const printsLine = (id: string, line: number, want: string, description = `Line ${line} of the output is: ${want}`): CodeTest => ({
  id,
  description,
  assert: `(() => { const got = $printed[${line - 1}]; if (got === undefined) throw new Error("The program did not print a line ${line}."); if (got !== ${JSON.stringify(want)}) throw new Error("Line ${line} is: " + got); return true; })()`,
});

/** A variable (or a property, such as pet.age) holds exactly `want`, a number, text, true or false. */
export const holds = (id: string, name: string, want: string | number | boolean, description = `${name} is ${JSON.stringify(want)}`): CodeTest => {
  const root = name.split('.')[0]!;
  return {
    id,
    description,
    assert: `(() => { ${SHOW} if (typeof ${root} === "undefined") throw new Error("There is no ${root} yet."); if (${name} !== ${JSON.stringify(want)}) throw new Error("${name} is " + show(${name}) + "."); return true; })()`,
  };
};

/** Calling a function gives back `want`. `call` is code: double(4). */
export const givesBack = (id: string, call: string, want: Json, description = `${call} gives back ${JSON.stringify(want)}`): CodeTest => ({
  id,
  description,
  assert: `(() => { ${SHOW} const got = ${call}; if (got === undefined) throw new Error("It gave back undefined. Is there a return?"); if (JSON.stringify(got) !== ${JSON.stringify(JSON.stringify(want))}) throw new Error("It gave back " + show(got) + "."); return true; })()`,
});
