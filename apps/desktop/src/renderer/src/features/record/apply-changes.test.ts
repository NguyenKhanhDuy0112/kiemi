import type { StepChange } from '@kiemi/recorder';
import { type Step, type TestCase, TestCaseSchema } from '@kiemi/schema';
import { describe, expect, it } from 'vitest';
import { moveStep, removeStep, updateStep } from '../editor/doc-model';
import {
  applyRecordChanges,
  followEdit,
  newTrack,
  type RecordTrack,
  toLocator,
} from './apply-changes';

const s = (id: string, value = ''): Step => ({
  id,
  action: 'fill',
  params: { value },
  session: 'default',
  enabled: true,
  mode: 'hard',
});
const doc = (ids: string[]): TestCase =>
  TestCaseSchema.parse({
    schemaVersion: 2,
    id: '0193a5b2-7c4e-7d1a-9f3b-2c8e4a6d1f17',
    name: 't',
    steps: ids.map((id) => s(id)),
  });
const ids = (d: TestCase) => d.steps.map((x) => x.id);

const add = (index: number, id: string, value = ''): StepChange => ({
  type: 'add',
  index,
  step: s(id, value),
});
const run = (d: TestCase, track: RecordTrack, ...changes: StepChange[]) =>
  applyRecordChanges(d, track, changes);

describe('applyRecordChanges [K-01, K-04]', () => {
  it('inserts recorded steps after the anchor, in order, and follows updates / removals', () => {
    const out = run(
      doc(['a', 'b', 'c']),
      newTrack('a'),
      add(0, 'r1'),
      add(1, 'r2', 'a'),
      { type: 'update', index: 1, step: s('r2', 'ab') },
      add(2, 'r3'),
      { type: 'remove', index: 2, step: s('r3') },
      // An accepted check goes right after its own action [M-01].
      add(1, 'r4'),
      add(3, 'r5'),
    );
    expect(ids(out.doc)).toEqual(['a', 'r1', 'r4', 'r2', 'r5', 'b', 'c']);
    expect(out.doc.steps[3]?.params.value).toBe('ab');
    expect(out.track.recorded.map((x) => x.id)).toEqual(['r1', 'r4', 'r2', 'r5']);
    expect(out.track.cursor).toBe('r5');
  });

  it('records into an empty test, and at the very start when there is no anchor', () => {
    expect(ids(run(doc([]), newTrack(null), add(0, 'r1')).doc)).toEqual(['r1']);
    expect(ids(run(doc(['a']), newTrack(null), add(0, 'r1'), add(1, 'r2')).doc)).toEqual([
      'r1',
      'r2',
      'a',
    ]);
  });
});

describe('editing while recording (ADR 0026) [K-06]', () => {
  const recorded = () =>
    run(doc(['a', 'z']), newTrack('a'), add(0, 'r1', 'one'), add(1, 'r2', 'two'));

  it('keeps an edited step as the tester left it, even if the recorder still updates it', () => {
    const start = recorded();
    const edited = updateStep(start.doc, 'r2', { params: { value: 'mine' } });
    const followed = followEdit(start.doc, edited, start.track);
    expect(followed.seal).toEqual(['r2']);
    const out = run(edited, followed.track, { type: 'update', index: 1, step: s('r2', 'late') });
    expect(out.doc.steps[2]?.params.value).toBe('mine');
    // Asked once only.
    expect(followEdit(edited, removeStep(edited, 'r2'), followed.track).seal).toEqual([]);
  });

  it('does not bring back a deleted step, and records on from the one before it', () => {
    const start = recorded();
    const deleted = removeStep(start.doc, 'r2');
    const followed = followEdit(start.doc, deleted, start.track);
    expect(followed).toMatchObject({ seal: ['r2'], track: { cursor: 'r1' } });
    const out = run(
      deleted,
      followed.track,
      { type: 'update', index: 1, step: s('r2', 'late') },
      add(2, 'r3'),
    );
    expect(ids(out.doc)).toEqual(['a', 'r1', 'r3', 'z']);
  });

  it('records where the last step was after the tester moves it away', () => {
    const start = recorded();
    const moved = moveStep(start.doc, 'r2', 0);
    const followed = followEdit(start.doc, moved, start.track);
    expect(followed.track.cursor).toBe('r1');
    expect(followed.seal).toContain('r2');
    expect(ids(run(moved, followed.track, add(2, 'r3')).doc)).toEqual(['r2', 'a', 'r1', 'r3', 'z']);
  });

  it('keeps the insertion point when another step is deleted', () => {
    const start = recorded();
    const deleted = removeStep(start.doc, 'r1');
    expect(followEdit(start.doc, deleted, start.track).track.cursor).toBe('r2');
  });
});

describe('toLocator [C-06]', () => {
  it('expands shorthand targets and saved elements', () => {
    const elements = {
      el_save: { name: 'Nút Lưu', strategies: [{ kind: 'css' as const, value: '#s' }] },
    };
    expect(toLocator({ ref: 'el_save' }, elements)).toBe(elements.el_save);
    expect(toLocator({ role: 'button', name: 'Lưu' }, {})).toEqual({
      strategies: [{ kind: 'role', role: 'button', name: 'Lưu' }],
    });
    expect(toLocator({ label: 'Email' }, {})).toEqual({
      strategies: [{ kind: 'label', value: 'Email' }],
    });
    expect(toLocator({ text: '' }, {})).toBeUndefined();
    expect(toLocator(undefined, {})).toBeUndefined();
  });
});
