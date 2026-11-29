import type { TestCase } from '@kiemi/schema';
import { flatten, savedVariables } from '../editor/doc-model';

/** Bare names the engine fills in by itself (generators, namespaces, dialog text). */
const BUILT_IN = new Set(
  (
    'random timestamp uuid now today tomorrow yesterday startOfMonth endOfMonth startOfWeek ' +
    'endOfWeek app row loop param env secret fake children dialogMessage'
  ).split(' '),
);

const TEMPLATE = /\{\{\s*([^{}]+?)\s*\}\}/g;
const NAME = /^[\p{L}_][\p{L}\p{N}_]*$/u;

export interface MissingValue {
  kind: 'secret' | 'env' | 'variable';
  name: string;
}

export interface KnownValues {
  /** Secrets of the picked environment. */
  secrets: readonly string[];
  /** Variables of the picked environment (`{{env.x}}`). */
  environment: readonly string[];
  /** Every variable the test sees at any level (workspace → test). */
  variables: readonly string[];
}

function* texts(value: unknown): Generator<string> {
  if (typeof value === 'string') yield value;
  else if (value && typeof value === 'object')
    for (const item of Object.values(value)) yield* texts(item);
}

/**
 * Values the enabled steps ask for that nothing provides. Only plain references are judged
 * (`{{name}}`, `{{env.name}}`, `{{secret.name}}`): inside an expression a miss cannot be told
 * apart from a function or a field, so it is left to the run [K-06].
 */
export function missingValues(doc: TestCase, known: KnownValues): MissingValue[] {
  const dataset = doc.dataset?.source === 'table' ? doc.dataset.columns : [];
  const bare = new Set([
    ...BUILT_IN,
    ...known.variables,
    ...Object.keys(doc.variables),
    ...savedVariables(doc),
    ...dataset,
  ]);
  const found = new Map<string, MissingValue>();
  for (const { step } of flatten(doc)) {
    if (step.enabled === false) continue;
    // Inner steps have rows of their own.
    const { steps: _steps, else: _else, ...own } = step.params as Record<string, unknown>;
    for (const text of texts(own)) {
      for (const match of text.matchAll(TEMPLATE)) {
        const inner = match[1] ?? '';
        const dot = inner.indexOf('.');
        const space = dot < 0 ? '' : inner.slice(0, dot);
        const name = dot < 0 ? inner : inner.slice(dot + 1);
        if (!NAME.test(name)) continue;
        let kind: MissingValue['kind'] | undefined;
        if (space === 'secret') kind = known.secrets.includes(name) ? undefined : 'secret';
        else if (space === 'env') kind = known.environment.includes(name) ? undefined : 'env';
        else if (space === '') kind = bare.has(name) ? undefined : 'variable';
        if (kind) found.set(`${kind}.${name}`, { kind, name });
      }
    }
  }
  return [...found.values()];
}

/** False when the test is limited to other environments [O-05]. */
export function runsOn(doc: TestCase, environment: string): boolean {
  const limit = doc.environments;
  if (limit?.only) return limit.only.includes(environment);
  return !limit?.except?.includes(environment);
}
