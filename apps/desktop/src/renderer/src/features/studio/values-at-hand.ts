import type { TestCase } from '@kiemi/schema';

/**
 * Values the tester already has, by name, to try a formula with: environment variables, then the
 * test's own, then the columns of the first row of its table [P-11], then what was just read
 * while recording (tables as JSON) [K-07].
 */
export function valuesAtHand(
  doc: TestCase,
  environment: Record<string, string>,
  recorded: Record<string, unknown> = {},
): Record<string, string> {
  const row = doc.dataset?.source === 'table' ? doc.dataset.rows[0] : undefined;
  const read = Object.fromEntries(
    Object.entries(recorded).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]),
  );
  return { ...environment, ...doc.variables, ...row, ...read };
}
