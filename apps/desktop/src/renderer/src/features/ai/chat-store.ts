import type { trpcClient } from '@renderer/lib/trpc';
import { create } from 'zustand';

export type Chat = Awaited<ReturnType<typeof trpcClient.ai.chat.mutate>>;
export type Proposal = NonNullable<Chat['proposal']>;
export interface CaseRow {
  id: string;
  group: string;
  name: string;
  expected: string;
}
export interface Msg {
  role: 'user' | 'assistant';
  text: string;
  proposal?: Proposal | null;
  problems?: string[];
  /** Proposal already accepted or dismissed. */
  done?: boolean;
}

type Update<T> = T | ((prev: T) => T);
const apply = <T>(u: Update<T>, prev: T): T =>
  typeof u === 'function' ? (u as (p: T) => T)(prev) : u;

interface ChatState {
  projectId: string;
  msgs: Msg[];
  cases: CaseRow[];
  setMsgs(u: Update<Msg[]>): void;
  setCases(u: Update<CaseRow[]>): void;
  /** Starts over when the project changes; the chat survives switching panels [U-22]. */
  forProject(projectId: string): void;
}

/** The conversation lives outside the panel, so switching the Studio panel does not lose it. */
export const useChatStore = create<ChatState>((set, get) => ({
  projectId: '',
  msgs: [],
  cases: [],
  setMsgs: (u) => set({ msgs: apply(u, get().msgs) }),
  setCases: (u) => set({ cases: apply(u, get().cases) }),
  forProject: (projectId) => {
    if (get().projectId !== projectId) set({ projectId, msgs: [], cases: [] });
  },
}));
