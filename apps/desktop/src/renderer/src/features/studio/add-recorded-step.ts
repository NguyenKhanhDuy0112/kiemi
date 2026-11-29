import type { Step } from '@kiemi/schema';
import { findStep, insertStep, newStepId } from '../editor/doc-model';
import { useEditorStore } from '../editor/editor-store';
import { useRecordStore } from '../record/record-store';

/**
 * Adds a step the tester made in the app at the place being recorded at; the actions recorded
 * next go after it [K-07]. Returns its id.
 */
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
      session: at?.session ?? doc.sessions[0] ?? 'default',
      enabled: true,
      mode: extra.mode ?? 'hard',
    };
    if (at) return insertStep(doc, step, { afterId: at.id });
    return { ...doc, steps: [step, ...doc.steps] };
  });
  if (id) recordAfter(id);
  return id;
}
