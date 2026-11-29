import { isFinished, type LiveRun } from '../run/run-state';

export type RunPhase =
  | 'preparing'
  | 'downloading'
  | 'running'
  | 'stopping'
  | 'paused'
  | 'failedStep'
  | 'passed'
  | 'failed'
  | 'cancelled'
  | 'error';

/** What the Studio's run bar says about the run of the open test [K-06]. */
export function runSummary(run: LiveRun, testId: string) {
  const cases = run.cases.filter((c) => c.testCaseId === testId);
  // With data rows the bar follows the row being run.
  const current = cases.find((c) => c.status === 'running') ?? cases.at(-1);
  const total = current?.stepCount ?? 0;
  const done = Math.min(current?.stepsDone ?? 0, total);
  let phase: RunPhase;
  if (isFinished(run.status)) phase = run.status as RunPhase;
  else if (run.paused) phase = run.paused.error ? 'failedStep' : 'paused';
  else if (run.downloadPercent !== undefined) phase = 'downloading';
  else if (run.stopping) phase = 'stopping';
  else phase = current?.currentStepNo ? 'running' : 'preparing';
  return {
    phase,
    done,
    total,
    /** Number of the step being run, from 1. */
    step: Math.min(done + 1, Math.max(total, 1)),
    rows: cases.length,
    passedRows: cases.filter((c) => c.status === 'passed').length,
  };
}
