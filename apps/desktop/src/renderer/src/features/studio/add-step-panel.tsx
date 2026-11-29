import type { Step } from '@kiemi/schema';
import { Input } from '@renderer/components/ui/input';
import { groupActions, useActions } from '@renderer/lib/actions';
import { useTx } from '@renderer/lib/tx';
import { cn } from '@renderer/lib/utils';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { defaultParams, flatten, insertStep, newStepId } from '../editor/doc-model';
import { useEditorStore } from '../editor/editor-store';
import { searchGroups } from './action-search';

/** Adds a step of `type` after the selected one, then shows its details. */
export function useAddStep() {
  const { data: actions } = useActions();
  const apply = useEditorStore((s) => s.apply);
  const select = useEditorStore((s) => s.select);
  return (type: string) => {
    const info = actions?.find((a) => a.type === type);
    let createdId = '';
    apply((doc) => {
      createdId = newStepId(doc);
      const step: Step = {
        id: createdId,
        action: type,
        params: info ? defaultParams(info.schema) : {},
        session: doc.sessions[0] ?? 'default',
        enabled: true,
        mode: 'hard',
      };
      return insertStep(doc, step, { afterId: useEditorStore.getState().selectedId });
    });
    if (createdId) select(createdId);
  };
}

/**
 * "Thêm bước ( / )": every action of the registry by group, with search. Arrows pick, Enter adds,
 * Escape goes back. `checksOnly` is "Thêm kiểm tra" [K-06].
 */
export function AddStepPanel({ checksOnly }: { checksOnly: boolean }) {
  const tx = useTx();
  const { data: actions } = useActions();
  const add = useAddStep();
  const openPanel = useEditorStore((s) => s.openPanel);
  const afterNo = useEditorStore((s) =>
    s.doc && s.selectedId ? flatten(s.doc).find((r) => r.step.id === s.selectedId)?.no : undefined,
  );
  const [query, setQuery] = useState('');
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const [cursor, setCursor] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: also refocus when the filter changes.
  useEffect(() => input.current?.focus(), [checksOnly]);

  const all = useMemo(
    () =>
      groupActions(actions ?? [])
        .filter((g) => !checksOnly || g.group === 'assert')
        .map((g) => ({
          group: g.group,
          name: tx(`ui.groups.${g.group}`, undefined, g.group),
          items: g.actions.map((a) => ({
            type: a.type,
            label: tx(`ui.steps.${a.type}.label`, undefined, a.type),
          })),
        })),
    [actions, checksOnly, tx],
  );
  const searching = query.trim() !== '';
  const groups = searchGroups(all, query);
  // The first group starts open; a search opens every group that matches.
  const isOpen = (group: string, i: number) => searching || (toggled[group] ?? i === 0);
  const visible = groups.flatMap((g, i) => (isOpen(g.group, i) ? g.items : []));
  const active = visible[Math.min(cursor, visible.length - 1)]?.type;
  const total = all.reduce((n, g) => n + g.items.length, 0);

  useEffect(() => {
    list.current
      ?.querySelector(`[data-action="${active}"]`)
      ?.scrollIntoView?.({ block: 'nearest' });
  }, [active]);

  const move = (delta: number) =>
    setCursor((c) => Math.max(0, Math.min(visible.length - 1, c + delta)));

  return (
    <div className="flex h-full min-h-0 flex-col gap-2 p-3">
      <p className="text-[13px] text-muted-foreground">
        {afterNo ? tx('ui.studio.add.after', { no: afterNo }) : tx('ui.studio.add.atEnd')}
        {' · '}
        {tx('ui.studio.add.keys')}
      </p>
      <Input
        ref={input}
        value={query}
        aria-label={tx('ui.studio.add.search')}
        placeholder={tx('ui.studio.add.searchHint', { count: total })}
        onChange={(e) => {
          setQuery(e.target.value);
          setCursor(0);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            move(e.key === 'ArrowDown' ? 1 : -1);
          } else if (e.key === 'Enter' && active) {
            e.preventDefault();
            add(active);
          } else if (e.key === 'Escape') {
            e.preventDefault();
            openPanel('step');
          }
        }}
      />
      <div ref={list} className="min-h-0 flex-1 overflow-auto">
        {groups.map((g, i) => {
          const open = isOpen(g.group, i);
          const Chevron = open ? ChevronDown : ChevronRight;
          return (
            <div key={g.group} className="border-b">
              <button
                type="button"
                className="flex min-h-9 w-full items-center gap-1.5 text-left font-semibold"
                aria-expanded={open}
                onClick={() => {
                  setToggled((t) => ({ ...t, [g.group]: !open }));
                  setCursor(0);
                }}
              >
                <Chevron className="size-4 shrink-0" />
                <span className="flex-1 truncate">{g.name}</span>
                <span className="text-[13px] font-normal text-muted-foreground">
                  {g.items.length}
                </span>
              </button>
              {open && (
                <ul className="pb-1.5">
                  {g.items.map((a) => (
                    <li key={a.type}>
                      <button
                        type="button"
                        data-action={a.type}
                        className={cn(
                          'w-full rounded-sm border-l-[3px] border-l-transparent py-1.5 pr-2 pl-5 text-left hover:bg-accent',
                          a.type === active && 'border-l-brand bg-accent',
                        )}
                        onClick={() => add(a.type)}
                      >
                        {a.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
        {actions && groups.length === 0 && (
          <p className="py-3 text-sm text-muted-foreground">{tx('ui.studio.add.noMatch')}</p>
        )}
      </div>
    </div>
  );
}
