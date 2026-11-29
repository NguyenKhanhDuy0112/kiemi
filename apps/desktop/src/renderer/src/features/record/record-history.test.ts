import { type Step, TestCaseSchema } from '@kiemi/schema';
import { describe, expect, it, vi } from 'vitest';
import { flatten, removeStep, updateStep } from '../editor/doc-model';
import { canUndo, useEditorStore } from '../editor/editor-store';
import { insertionIndex } from '../editor/step-table';
import { applyRecordChanges, followEdit, newTrack } from './apply-changes';

vi.mock('@renderer/lib/trpc', () => ({ trpc: {}, trpcClient: {} }));

const s = (id: string, value = id): Step => ({
  id,
  action: 'fill',
  params: { value },
  session: 'default',
  enabled: true,
  mode: 'hard',
});
const start = TestCaseSchema.parse({
  schemaVersion: 2,
  id: '0193a5b2-7c4e-7d1a-9f3b-2c8e4a6d1f18',
  name: 't',
  steps: [s('a')],
});
const ids = () => useEditorStore.getState().doc?.steps.map((x) => x.id);

/** What the record store does for each batch of recorder changes. */
function recording() {
  const editor = useEditorStore.getState;
  editor().load('t1', start, 1);
  editor().checkpoint();
  editor().holdHistory();
  let track = newTrack('a');
  return {
    push(id: string, index: number) {
      const before = track;
      const change = [{ type: 'add' as const, index, step: s(id) }];
      editor().patch(
        (doc) => {
          const out = applyRecordChanges(doc, before, change);
          track = out.track;
          return out.doc;
        },
        (older) => applyRecordChanges(older, before, change).doc,
      );
    },
    edit(change: (d: typeof start) => typeof start) {
      const prev = editor().doc as typeof start;
      editor().apply(change);
      track = followEdit(prev, editor().doc as typeof start, track).track;
    },
  };
}

describe('undo while recording [K-06]', () => {
  it('undoes only the edits, keeping what was recorded after them', () => {
    const rec = recording();
    rec.push('r1', 0);
    // Nothing to undo yet: the recording itself is not undone while it runs.
    expect(canUndo(useEditorStore.getState())).toBe(false);
    useEditorStore.getState().undo();
    expect(ids()).toEqual(['a', 'r1']);

    rec.edit((d) => updateStep(d, 'r1', { params: { value: 'mine' } }));
    rec.edit((d) => removeStep(d, 'a'));
    rec.push('r2', 1);
    useEditorStore.getState().undo();
    expect(ids()).toEqual(['a', 'r1', 'r2']);
    useEditorStore.getState().undo();
    expect(ids()).toEqual(['a', 'r1', 'r2']);
    expect(useEditorStore.getState().doc?.steps[1]?.params.value).toBe('r1');
    expect(canUndo(useEditorStore.getState())).toBe(false);
    useEditorStore.getState().redo();
    useEditorStore.getState().redo();
    expect(ids()).toEqual(['r1', 'r2']);

    // After stopping, undo goes back through the edits to before the recording.
    useEditorStore.getState().releaseHistory();
    for (let i = 0; i < 3; i++) useEditorStore.getState().undo();
    expect(ids()).toEqual(['a']);
  });
});

describe('insertion point [K-06]', () => {
  const rows = flatten(
    TestCaseSchema.parse({
      ...start,
      steps: [{ id: 'a', action: 'if', params: { steps: [s('in')] } }, s('b')],
      cleanup: [s('c')],
    }),
  );

  it('is after the cursor step and everything inside it', () => {
    expect(insertionIndex(rows, null)).toBe(0);
    expect(insertionIndex(rows, 'a')).toBe(2);
    expect(insertionIndex(rows, 'b')).toBe(3);
    // A cursor that is gone: before the cleanup steps.
    expect(insertionIndex(rows, 'gone')).toBe(3);
  });
});
