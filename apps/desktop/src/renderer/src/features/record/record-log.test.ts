import type { StepChange } from '@kiemi/recorder';
import type { Step } from '@kiemi/schema';
import { describe, expect, it } from 'vitest';
import { type LogEntry, logChanges, MASK, MAX_LOG } from './record-log';

const s = (id: string, value: string): Step => ({
  id,
  action: 'fill',
  params: { value },
  session: 'default',
  enabled: true,
  mode: 'hard',
});

describe('recording log [K-06]', () => {
  it('keeps typing in one field on one line and shows merges', () => {
    const log = logChanges(
      [],
      [
        { type: 'add', index: 0, step: s('r1', 'A') },
        { type: 'update', index: 0, step: s('r1', 'An') },
        { type: 'add', index: 1, step: s('r2', 'x') },
        { type: 'remove', index: 1, step: s('r2', 'x') },
      ],
      new Set(),
      1,
    );
    expect(log.map((e) => e.type)).toEqual(['add', 'add', 'drop']);
    expect(log[0]).toMatchObject({ step: { params: { value: 'An' } } });
  });

  it('never keeps a password, from the first key to later updates [N-07]', () => {
    const first: StepChange = { type: 'add', index: 0, step: s('r1', 'p'), password: true };
    let log = logChanges([], [first], new Set(), 1);
    log = logChanges(log, [{ type: 'update', index: 0, step: s('r1', 'pw1') }], new Set(['r1']), 2);
    expect(JSON.stringify(log)).not.toContain('pw1');
    expect(log).toMatchObject([{ step: { params: { value: MASK } } }]);
  });

  it('drops the oldest lines of a very long recording', () => {
    let log: LogEntry[] = [];
    for (let i = 0; i < MAX_LOG + 20; i++)
      log = logChanges(log, [{ type: 'add', index: i, step: s(`r${i}`, '') }], new Set(), i);
    expect(log).toHaveLength(MAX_LOG);
    expect(log[0]?.at).toBe(20);
  });
});
