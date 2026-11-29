import type { TestCase } from '@kiemi/schema';
import { savedVariables } from '../editor/doc-model';
import { type CalcLine, compileCalc, type Term } from './calc';
import { previewValue } from './saved-values';

/** What a calculation can be made of: single values, and tables with their columns. */
export function calcSources(
  doc: TestCase,
  environment: Record<string, string>,
  recorded: Record<string, unknown>,
): { names: string[]; tables: { name: string; columns: string[] }[] } {
  const tables: { name: string; columns: string[] }[] = [];
  const names: string[] = [];
  for (const name of savedVariables(doc)) {
    const value = recorded[name] === undefined ? undefined : previewValue(recorded[name]);
    if (value && typeof value !== 'string') tables.push({ name, columns: value.columns });
    else names.push(name);
  }
  names.push(...Object.keys(doc.variables), ...Object.keys(environment).map((n) => `env.${n}`));
  if (doc.dataset?.source === 'table') names.push(...doc.dataset.columns.map((c) => `row.${c}`));
  return { names, tables };
}

const trialName = (name: string) => name.replace(/[^A-Za-z0-9_]+/g, '__');

/**
 * Each line's expression with the values to try it with. `env.x` and `row.x` become plain
 * names, since a trial only has plain ones. Values go as JSON, so text stays text.
 */
export function trialOf(
  lines: readonly CalcLine[],
  doc: TestCase,
  environment: Record<string, string>,
  recorded: Record<string, unknown>,
): { expressions: (string | undefined)[]; values: Record<string, string> } {
  const row = doc.dataset?.source === 'table' ? doc.dataset.rows[0] : undefined;
  const known: Record<string, unknown> = {
    ...doc.variables,
    ...recorded,
    ...Object.fromEntries(Object.entries(environment).map(([k, v]) => [`env.${k}`, v])),
    ...Object.fromEntries(Object.entries(row ?? {}).map(([k, v]) => [`row.${k}`, v])),
  };
  const values: Record<string, string> = {};
  const expressions = compileCalc(lines, (name) => {
    const plain = trialName(name);
    if (known[name] !== undefined) values[plain] = JSON.stringify(known[name]);
    return plain;
  });
  return { expressions, values };
}

/** A new line of the kind picked, with something to fill in. */
export function newLine(op: CalcLine['op'], at: number): CalcLine {
  const term: Term = { kind: 'number', text: '' };
  if (op === 'round') return { op, digits: 0 };
  if (op === 'addUnless') return { op, term, from: term, compare: Math.max(0, at - 1) };
  return { op, term };
}
