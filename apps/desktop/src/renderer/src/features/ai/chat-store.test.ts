import { beforeEach, describe, expect, it } from 'vitest';
import { useChatStore } from './chat-store';

beforeEach(() => useChatStore.setState({ projectId: '', msgs: [], cases: [] }));

describe('assistant conversation outside the panel [U-22]', () => {
  it('keeps messages while the panel is switched away and back', () => {
    const s = useChatStore.getState();
    s.forProject('p1');
    s.setMsgs((m) => [...m, { role: 'user', text: 'xin chào' }]);
    s.forProject('p1');
    expect(useChatStore.getState().msgs).toHaveLength(1);
  });

  it('starts over when the project changes', () => {
    const s = useChatStore.getState();
    s.forProject('p1');
    s.setMsgs([{ role: 'user', text: 'a' }]);
    s.setCases([{ id: '1', group: 'g', name: 'n', expected: 'e' }]);
    s.forProject('p2');
    expect(useChatStore.getState()).toMatchObject({ projectId: 'p2', msgs: [], cases: [] });
  });
});
