import type { TestCase } from '@kiemi/schema';

/**
 * Values the tester already has, by name, to try a formula with: environment variables, then the
 * test's own, then the columns of the first row of its table [P-11].
 */
export function valuesAtHand(
  doc: TestCase,
  environment: Record<string, string>,
): Record<string, string> {
  const row = doc.dataset?.source === 'table' ? doc.dataset.rows[0] : undefined;
  return { ...environment, ...doc.variables, ...row };
}
