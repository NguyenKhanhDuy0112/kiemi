import { TestCaseSchema } from '@kiemi/schema';
import { describe, expect, it, vi } from 'vitest';
import { useEditorStore } from '../editor/editor-store';
import { newTrack } from '../record/apply-changes';
import { useRecordStore } from '../record/record-store';
import { addRecordedStep } from './add-recorded-step';

vi.mock('@renderer/lib/trpc', () => ({
  trpc: {},
  trpcClient: { recorder: { seal: { mutate: async () => ({ ok: true }) } } },
}));

const doc = TestCaseSchema.parse({
  schemaVersion: 2,
  id: '0193a5b2-7c4e-7d1a-9f3b-2c8e4a6d1f19',
  name: 't',
  sessions: ['default', 'admin'],
  steps: [
    { id: 's1', action: 'goto', params: { url: '/' }, session: 'admin' },
    { id: 's2', action: 'goto', params: { url: '/after' } },
  ],
});

describe('a check added while recording [K-07]', () => {
  it('goes where recording is, in that session, and recording continues after it', () => {
    useEditorStore.getState().load('t1', doc, 1);
    useRecordStore.setState({
      recordingId: 'r',
      testId: 't1',
      mode: 'record',
      track: newTrack('s1'),
    });
    const first = addRecordedStep('assertTitle', { value: 'A' });
    const second = addRecordedStep('assertUrl', { value: '/' }, { mode: 'soft' });
    const steps = useEditorStore.getState().doc?.steps ?? [];
    expect(steps.map((s) => s.id)).toEqual(['s1', first, second, 's2']);
    expect(steps[1]).toMatchObject({ session: 'admin', mode: 'hard' });
    expect(steps[2]?.mode).toBe('soft');
    expect(useRecordStore.getState().track.cursor).toBe(second);
  });
});
