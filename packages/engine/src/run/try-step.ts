import type { Step, StepResult } from '@kiemi/schema';
import type { SessionPages } from '../browser/sessions';
import type { ActionRegistry } from '../define-action';
import { EngineError, toRunError } from '../errors';
import { type RunOptions, type RunRequest, runTestCase } from '../runner';

/** A failing check waits this long for the page before it gives up. */
export const TRY_TIMEOUT_MS = 3_000;

/** Can this step be tried on a page as it is now? Unknown actions cannot [K-07]. */
export function isTryable(registry: ActionRegistry, step: Pick<Step, 'action' | 'params'>) {
  const flag = registry.get(step.action)?.readOnly;
  return typeof flag === 'function' ? flag(step.params) : flag === true;
}

export interface TryStepOptions {
  registry: ActionRegistry;
  /** Sessions of the open pages; they are left as they are. */
  sessions: SessionPages;
  /** Values saved by earlier tries or while recording. */
  variables?: Readonly<Record<string, unknown>>;
  db?: RunOptions['db'];
  signal?: AbortSignal;
}

export interface TryStepResult {
  result: StepResult;
  /** The values after this step, to pass to the next try. */
  variables: Record<string, unknown>;
}

/**
 * Runs one read-only step on pages that are already open: no navigation, no cleanup, no popup
 * rules, nothing closed (ADR 0026) [K-07]. Throws for a step that is not read-only.
 */
export async function tryStep(
  request: RunRequest,
  step: Step,
  options: TryStepOptions,
): Promise<TryStepResult> {
  if (!isTryable(options.registry, step)) {
    throw new EngineError('NOT_TRYABLE', `"${step.action}" only runs with the whole test`, {
      action: step.action,
    });
  }
  const { timeoutMs: _, ...once } = step;
  let variables: Record<string, unknown> = { ...options.variables };
  const run = await runTestCase(
    {
      ...request,
      testCase: { ...request.testCase, steps: [{ ...once, enabled: true }], cleanup: [] },
      popupRules: [],
      options: { defaultStepTimeoutMs: TRY_TIMEOUT_MS },
    },
    {
      registry: options.registry,
      sessions: options.sessions,
      variables,
      keepVariables: (v) => {
        variables = v;
      },
      ...(options.db ? { db: options.db } : {}),
      ...(options.signal ? { signal: options.signal } : {}),
    },
  );
  const result = run.steps[0];
  if (!result || run.error) {
    const error = run.error ?? toRunError(new Error('The step did not run'), 'ENGINE_ERROR');
    throw new EngineError(error.code as EngineError['code'], error.message, error.details);
  }
  return { result, variables };
}
