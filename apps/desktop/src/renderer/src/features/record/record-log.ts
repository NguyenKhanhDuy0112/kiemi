import type { StepChange } from '@kiemi/recorder';
import type { Step } from '@kiemi/schema';

/** One line of "Nhật ký ghi": what Kiemi did with what happened in the browser [K-06]. */
export type LogEntry = { at: number } & (
  | { type: 'started' | 'paused' | 'resumed' | 'stopped' }
  /** `add` = a new step, `merge` = folded into a step, `drop` = replaced by a merged one. */
  | { type: 'add' | 'merge' | 'drop'; step: Step }
  | { type: 'login'; name: string }
);

/** Entries kept: a long recording must not grow without end. */
export const MAX_LOG = 500;
export const MASK = '••••••';

/** A password never reaches the log [N-07]. */
const masked = (step: Step): Step => ({ ...step, params: { ...step.params, value: MASK } });

export function appendLog(log: readonly LogEntry[], ...entries: LogEntry[]): LogEntry[] {
  return [...log, ...entries].slice(-MAX_LOG);
}

/** Adds the recorder's changes; more typing in the same step stays on one line. */
export function logChanges(
  log: readonly LogEntry[],
  changes: readonly StepChange[],
  secretIds: ReadonlySet<string>,
  at: number,
): LogEntry[] {
  let out = [...log];
  for (const c of changes) {
    const secret = secretIds.has(c.step.id) || ('password' in c && c.password === true);
    const step = secret ? masked(c.step) : c.step;
    const type = c.type === 'add' ? 'add' : c.type === 'update' ? 'merge' : 'drop';
    const last = out.at(-1);
    if (type === 'merge' && last && 'step' in last && last.step.id === step.id) {
      out[out.length - 1] = { ...last, at, step };
    } else out = appendLog(out, { at, type, step });
  }
  return out;
}
