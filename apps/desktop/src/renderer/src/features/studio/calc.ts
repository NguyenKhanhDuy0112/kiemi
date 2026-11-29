/**
 * "Tính toán": the expected value as lines a tester picks, turned into the formula language so
 * nobody types its syntax. Pure; the engine does the arithmetic [K-07, P-11].
 */

/** What a line works with. */
export type Term =
  /** A number as the tester types it: `25.000`, `8`, `1,5`. */
  | { kind: 'number'; text: string }
  /** A saved value, variable or data column by name. */
  | { kind: 'name'; name: string }
  /** The sum of one column of a saved table. */
  | { kind: 'sum'; table: string; column: string }
  /** Two columns multiplied row by row, then added (price × quantity). */
  | { kind: 'product'; table: string; a: string; b: string };

export const SIMPLE_OPS = ['add', 'subtract', 'multiply', 'divide'] as const;
export const PERCENT_OPS = ['addPercent', 'subtractPercent'] as const;

export type CalcLine =
  | { op: 'start' | (typeof SIMPLE_OPS)[number] | (typeof PERCENT_OPS)[number]; term: Term }
  | { op: 'round'; digits: number }
  /** Adds a fee unless the result of line `compare` (0-based) reaches `from`. */
  | { op: 'addUnless'; term: Term; from: Term; compare: number };

/** A typed number in Vietnamese or plain form; undefined if it is not one. */
export function parseTyped(text: string): number | undefined {
  const t = text.replace(/\s/g, '');
  // `25.000` and `1.250.000,5` (thousands dots), else `1,5` or `1.5`.
  const plain = /^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)
    ? t.replace(/\./g, '').replace(',', '.')
    : t.replace(',', '.');
  return /^-?\d+(\.\d+)?$/.test(plain) ? Number(plain) : undefined;
}

const quoted = (s: string) => (s.includes("'") ? `"${s}"` : `'${s}'`);

/** The term as an expression; `rename` swaps variable names (e.g. for a trial). */
function termText(term: Term, rename: (name: string) => string): string | undefined {
  if (term.kind === 'number') return parseTyped(term.text)?.toString();
  if (term.kind === 'name') return term.name ? rename(term.name) : undefined;
  if (!term.table) return undefined;
  if (term.kind === 'sum') {
    return term.column ? `SUM(${rename(term.table)}, ${quoted(term.column)})` : undefined;
  }
  return term.a && term.b
    ? `SUMPRODUCT(${rename(term.table)}, ${quoted(term.a)}, ${quoted(term.b)})`
    : undefined;
}

/**
 * One expression per line: the result up to and including it, for the values step by step.
 * Stops (undefined entries) at the first line that is not filled in yet.
 */
export function compileCalc(
  lines: readonly CalcLine[],
  rename: (name: string) => string = (n) => n,
): (string | undefined)[] {
  const out: (string | undefined)[] = [];
  let so: string | undefined;
  for (const [i, line] of lines.entries()) {
    if (i > 0 && so === undefined) {
      out.push(undefined);
      continue;
    }
    if (line.op === 'round') {
      so = so === undefined ? undefined : `ROUND(${so}, ${line.digits})`;
    } else {
      const t = termText(line.term, rename);
      const before = so === undefined ? undefined : wrap(so);
      if (t === undefined || i > 0 !== (line.op !== 'start')) so = undefined;
      else if (line.op === 'start') so = t;
      else if (line.op === 'add') so = `${so} + ${t}`;
      else if (line.op === 'subtract') so = `${so} - ${t}`;
      else if (line.op === 'multiply') so = `${before} * ${t}`;
      else if (line.op === 'divide') so = `${before} / ${t}`;
      else if (line.op === 'addPercent') so = `${before} * (1 + ${t} / 100)`;
      else if (line.op === 'subtractPercent') so = `${before} * (1 - ${t} / 100)`;
      else if (line.op === 'addUnless') {
        const from = termText(line.from, rename);
        const compared = out[Math.min(line.compare, i - 1)];
        so =
          from === undefined || compared === undefined
            ? undefined
            : `${so} + IF(${compared} >= ${from}, 0, ${t})`;
      }
    }
    out.push(so);
  }
  return out;
}

/** Parentheses only where a following × or ÷ would otherwise bind tighter. */
const wrap = (expression: string): string =>
  /^[\w.]+$/.test(expression) || /^[A-Za-z]+\([^()]*\)$/.test(expression)
    ? expression
    : `(${expression})`;

/** The finished expression, or undefined while a line is incomplete. */
export const calcExpression = (lines: readonly CalcLine[]): string | undefined =>
  lines.length ? compileCalc(lines).at(-1) : undefined;

/** Every variable the lines use, in the order they appear. */
export function calcNames(lines: readonly CalcLine[]): string[] {
  const names: string[] = [];
  compileCalc(lines, (n) => {
    if (!names.includes(n)) names.push(n);
    return n;
  });
  return names;
}

const PARAM_RE = /^[A-Za-z_][A-Za-z0-9_]*$/;

/**
 * The calculation as a shared formula: its variables become parameters, and `call` is what
 * the test writes to use it [P-11].
 */
export function toSharedFormula(
  name: string,
  lines: readonly CalcLine[],
): { params: string[]; expression: string; call: string } | undefined {
  const used = calcNames(lines);
  const params: string[] = [];
  const paramOf = new Map(
    used.map((n) => {
      const base = PARAM_RE.test(n) ? n : n.replace(/[^A-Za-z0-9_]+/g, '_');
      let p = base;
      for (let k = 2; params.includes(p); k++) p = `${base}${k}`;
      params.push(p);
      return [n, p] as const;
    }),
  );
  const expression = compileCalc(lines, (n) => paramOf.get(n) ?? n).at(-1);
  return expression === undefined
    ? undefined
    : { params, expression, call: `${name}(${used.join(', ')})` };
}
