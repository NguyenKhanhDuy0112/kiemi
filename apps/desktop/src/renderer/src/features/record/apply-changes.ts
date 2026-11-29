import type { StepChange } from '@kiemi/recorder';
import type { Step, TestCase } from '@kiemi/schema';
import { findStep, flatten, insertStep, removeStep, updateStep } from '../editor/doc-model';

/** What the app knows about a recording in progress. */
export interface RecordTrack {
  /** Mirror of the recorder's own list, in its order. */
  recorded: readonly Step[];
  /** Step the next recorded one goes after (null = first). */
  cursor: string | null;
  /** Steps the tester changed: the recorder may not touch them any more (ADR 0026). */
  sealed: ReadonlySet<string>;
}

export const newTrack = (cursor: string | null): RecordTrack => ({
  recorded: [],
  cursor,
  sealed: new Set(),
});

const order = (doc: TestCase) => flatten(doc).map((r) => r.step.id);

/** The step before `id` that is still in `doc`, following the order of `ids`. */
function previousIn(doc: TestCase, ids: readonly string[], id: string): string | null {
  for (let i = ids.indexOf(id) - 1; i >= 0; i--) {
    const before = ids[i] as string;
    if (findStep(doc, before)) return before;
  }
  return null;
}

/**
 * Applies live recorder changes to the open test by step id [K-01, K-04, K-06]: the document
 * is the master copy, so steps the tester edited, moved or deleted stay as they left them.
 */
export function applyRecordChanges(
  doc: TestCase,
  track: RecordTrack,
  changes: readonly StepChange[],
): { doc: TestCase; track: RecordTrack } {
  let next = doc;
  let cursor = track.cursor;
  const list = [...track.recorded];
  for (const c of changes) {
    const at = list.findIndex((s) => s.id === c.step.id);
    if (c.type === 'add') {
      // A new action goes where recording is; an accepted check follows its own action [M-01].
      const append = c.index >= list.length;
      const own = append ? undefined : list[c.index - 1]?.id;
      const after = own && findStep(next, own) ? own : cursor;
      list.splice(c.index, 0, c.step);
      next = after
        ? insertStep(next, c.step, { afterId: after })
        : { ...next, steps: [c.step, ...next.steps] };
      if (append || after === cursor) cursor = c.step.id;
    } else if (c.type === 'update') {
      if (at >= 0) list[at] = c.step;
      if (!track.sealed.has(c.step.id)) {
        next = updateStep(next, c.step.id, { params: c.step.params });
      }
    } else {
      if (at >= 0) list.splice(at, 1);
      if (!track.sealed.has(c.step.id)) {
        if (cursor === c.step.id) cursor = previousIn(next, order(next), cursor);
        next = removeStep(next, c.step.id);
      }
    }
  }
  return { doc: next, track: { ...track, recorded: list, cursor } };
}

/**
 * The tester changed the document while recording: which recorded steps must the recorder
 * leave alone from now on, and where do the next ones go? Sealing too much is harmless.
 */
export function followEdit(
  before: TestCase,
  after: TestCase,
  track: RecordTrack,
): { track: RecordTrack; seal: string[] } {
  const was = order(before);
  const now = order(after);
  const seal = track.recorded
    .map((s) => s.id)
    .filter((id) => {
      if (track.sealed.has(id)) return false;
      const old = findStep(before, id);
      if (!old) return false;
      const step = findStep(after, id);
      return (
        !step ||
        was[was.indexOf(id) - 1] !== now[now.indexOf(id) - 1] ||
        JSON.stringify(step) !== JSON.stringify(old)
      );
    });
  let cursor = track.cursor;
  if (cursor) {
    const rest = (ids: string[]) => ids.filter((id) => id !== cursor).join();
    const removed = !now.includes(cursor);
    // Moved on its own: recording stays where the step was.
    const moved = was.join() !== now.join() && rest(was) === rest(now);
    if (removed || moved) cursor = previousIn(after, was, cursor);
  }
  const sealed = seal.length ? new Set([...track.sealed, ...seal]) : track.sealed;
  return { track: { ...track, cursor, sealed }, seal };
}

/** Shorthand target (`{ text }`, `{ role, name }`…) or saved element → full locator, for Highlight [C-06]. */
export function toLocator(target: unknown, elements: TestCase['elements']) {
  if (!target || typeof target !== 'object') return undefined;
  const o = target as Record<string, unknown>;
  if (typeof o.ref === 'string') return elements[o.ref];
  if (Array.isArray(o.strategies)) return target as TestCase['elements'][string];
  const str = (k: string) =>
    typeof o[k] === 'string' && o[k] !== '' ? (o[k] as string) : undefined;
  const role = str('role');
  if (role)
    return {
      strategies: [{ kind: 'role' as const, role, ...(str('name') ? { name: str('name') } : {}) }],
    };
  for (const kind of ['text', 'label', 'placeholder', 'css', 'xpath', 'testId'] as const) {
    const value = str(kind);
    if (value) return { strategies: [{ kind, value }] };
  }
  return undefined;
}
