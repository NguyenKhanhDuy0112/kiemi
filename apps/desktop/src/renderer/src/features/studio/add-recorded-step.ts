import type { Step, TestCase } from '@kiemi/schema';
import { trpcClient } from '@renderer/lib/trpc';
import { findStep, insertStep, newStepId } from '../editor/doc-model';
import { useEditorStore } from '../editor/editor-store';
import { useRecordStore } from '../record/record-store';

/**
 * Adds a step the tester made in the app at the place being recorded at; the actions recorded
 * next go after it [K-07]. Returns its id.
 */
/** The session of the place being recorded at. */
export function recordingSession(doc: TestCase, cursor: string | null): string {
  return (cursor ? findStep(doc, cursor)?.session : undefined) ?? doc.sessions[0] ?? 'default';
}

/** Tries a check being made on the page now open, without adding it [K-07]. */
export async function tryDraft(action: string, params: Record<string, unknown>) {
  const { recordingId, track } = useRecordStore.getState();
  const doc = useEditorStore.getState().doc;
  if (!recordingId || !doc) return null;
  return trpcClient.recorder.try.mutate({
    recordingId,
    step: {
      id: 'try',
      action,
      params,
      session: recordingSession(doc, track.cursor),
      enabled: true,
      mode: 'hard',
    },
    elements: doc.elements,
    testVariables: doc.variables,
  });
}

export function addRecordedStep(
  action: string,
  params: Record<string, unknown>,
  extra: Partial<Pick<Step, 'mode'>> = {},
): string {
  const { track, recordAfter } = useRecordStore.getState();
  let id = '';
  useEditorStore.getState().apply((doc) => {
    id = newStepId(doc);
    const at = track.cursor ? findStep(doc, track.cursor) : undefined;
    const step: Step = {
      id,
      action,
      params,
      session: recordingSession(doc, track.cursor),
      enabled: true,
      mode: extra.mode ?? 'hard',
    };
    if (at) return insertStep(doc, step, { afterId: at.id });
    return { ...doc, steps: [step, ...doc.steps] };
  });
  if (id) recordAfter(id);
  return id;
}
