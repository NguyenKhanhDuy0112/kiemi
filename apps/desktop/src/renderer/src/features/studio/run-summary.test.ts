import { describe, expect, it } from 'vitest';
import { initialRun, type LiveCase, type LiveRun } from '../run/run-state';
import { runSummary } from './run-summary';

const row = (status: LiveCase['status'], stepsDone: number): LiveCase => ({
  runCaseId: `${status}${stepsDone}`,
  testCaseId: 't',
  testName: 'T',
  status,
  stepCount: 6,
  stepsDone,
  ...(status === 'running' ? { currentStepNo: '3' } : {}),
  steps: {},
  artifacts: [],
});
const run = (patch: Partial<LiveRun>): LiveRun => ({ ...initialRun('r'), ...patch });

describe('studio run bar [K-06]', () => {
  it('follows the running data row', () => {
    const s = runSummary(
      run({ status: 'running', cases: [row('passed', 6), row('running', 2)] }),
      't',
    );
    expect(s).toMatchObject({ phase: 'running', step: 3, total: 6, rows: 2, passedRows: 1 });
  });

  it('tells a failed step apart from a plain pause', () => {
    const paused = { runCaseId: 'x', stepId: 's', stepNo: '2' };
    expect(runSummary(run({ status: 'running', paused }), 't').phase).toBe('paused');
    const error = { code: 'ENGINE_ERROR', message: 'x' };
    expect(runSummary(run({ status: 'running', paused: { ...paused, error } }), 't').phase).toBe(
      'failedStep',
    );
  });

  it('starts as preparing and ends with the status of the run', () => {
    expect(runSummary(run({}), 't')).toMatchObject({ phase: 'preparing', step: 1, rows: 0 });
    expect(runSummary(run({ status: 'failed', stopping: true }), 't').phase).toBe('failed');
  });
});
