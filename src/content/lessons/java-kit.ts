/**
 * Checks for the Java labs. Each one is a Java expression for the `assert` of a check.
 * When it fails, Java says "Expected ... but got ...", so a beginner sees what was found.
 */

const q = (s: string) => JSON.stringify(s);

/** Runs the program with these answers and compares the printed line that contains `start`. A question on the same line does no harm. */
export const printsLine = (start: string, expected: string, ...answers: string[]): string => {
  const run = `Check.run(${['Main', ...answers].map(q).join(', ')})`;
  return `Check.same(${q(expected)}, ${run}.lines().filter(l -> l.contains(${q(start)})).map(l -> l.substring(l.indexOf(${q(start)}))).findFirst().orElse(${q(`(no line with ${start})`)}))`;
};

/** A Java condition with words for both answers: "Expected [want] but got [got]." */
export const found = (condition: string, want: string, got: string): string =>
  `Check.same(${q(want)}, (${condition}) ? ${q(want)} : ${q(got)})`;

/** The learner's code contains one of these pieces. Spaces and comments do not count. Write the pieces without spaces. */
export const codeHas = (file: string, pieces: string[], want: string, got: string): string =>
  found(pieces.map((p) => `Check.source(${q(file)}).replaceAll("[ \\t\\r\\n]", "").contains(${q(p)})`).join(' || '), want, got);
