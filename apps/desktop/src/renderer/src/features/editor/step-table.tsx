import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Step } from '@kiemi/schema';
import { describeRunError } from '@kiemi/shared';
import { PendingStep } from '@renderer/components/pending-step';
import { Badge } from '@renderer/components/ui/badge';
import { Button } from '@renderer/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@renderer/components/ui/dropdown-menu';
import { useT } from '@renderer/i18n/use-t';
import { groupActions, useActions } from '@renderer/lib/actions';
import { useTx } from '@renderer/lib/tx';
import { cn } from '@renderer/lib/utils';
import {
  Copy,
  EyeOff,
  GripVertical,
  ListPlus,
  MoreHorizontal,
  OctagonPause,
  Power,
  StepForward,
  Trash2,
} from 'lucide-react';
import { Fragment, memo, useMemo } from 'react';
import { toast } from 'sonner';
import { useRecordStore } from '../record/record-store';
import { useRunStore } from '../run/run-store';
import { StatusIcon, useStepResult } from '../run/step-status';
import {
  defaultParams,
  duplicateStep,
  flatten,
  insertStep,
  type ListRef,
  moveStep,
  newStepId,
  type Row,
  removeStep,
  sameList,
  toggleStep,
} from './doc-model';
import { useEditorStore } from './editor-store';
import { StepSentence } from './step-sentence';

/** Adds a step of `type` after the selected one (or into `list`), then selects it. */
export function useAddStep() {
  const { data: actions } = useActions();
  const apply = useEditorStore((s) => s.apply);
  const select = useEditorStore((s) => s.select);
  return (type: string, list?: ListRef) => {
    const info = actions?.find((a) => a.type === type);
    let createdId = '';
    apply((doc) => {
      createdId = newStepId(doc);
      const sel = useEditorStore.getState().selectedId;
      const step: Step = {
        id: createdId,
        action: type,
        params: info ? defaultParams(info.schema) : {},
        session: doc.sessions[0] ?? 'default',
        enabled: true,
        mode: 'hard',
      };
      return insertStep(doc, step, list ? { list } : { afterId: sel });
    });
    if (createdId) select(createdId);
  };
}

/** "Thêm bước" menu grouped like the SPEC (navigation, input, … assert). */
export function AddStepMenu({
  list,
  variant = 'default',
}: {
  list?: ListRef;
  variant?: 'default' | 'outline' | 'ghost';
}) {
  const tx = useTx();
  const { data: actions } = useActions();
  const add = useAddStep();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={variant} size="sm">
          <ListPlus /> {tx('ui.editor.addStep')}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuLabel>{tx('ui.editor.addStepHint')}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {groupActions(actions ?? []).map((g) => (
          <DropdownMenuSub key={g.group}>
            <DropdownMenuSubTrigger>
              {tx(`ui.groups.${g.group}`, undefined, g.group)}
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="max-h-96 overflow-auto">
              {g.actions.map((a) => (
                <DropdownMenuItem key={a.type} onSelect={() => add(a.type, list)}>
                  {tx(`ui.steps.${a.type}.label`, undefined, a.type)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Deletes a step with an undo toast instead of a confirmation dialog (U-08). */
export function useDeleteStep() {
  const tx = useTx();
  const apply = useEditorStore((s) => s.apply);
  const undo = useEditorStore((s) => s.undo);
  const select = useEditorStore((s) => s.select);
  return (step: Step) => {
    apply((d) => removeStep(d, step.id));
    select(null);
    toast(
      tx('ui.actions.deleted', {
        name: tx(`ui.steps.${step.action}.label`, undefined, step.action),
      }),
      {
        action: { label: tx('common.undo'), onClick: () => undo() },
      },
    );
  };
}

interface StepRowProps {
  row: Row;
  sharedNames: ReadonlyMap<string, string>;
  onChip: (id: string, param: string) => void;
  onRunFrom?: ((stepId: string) => void) | undefined;
}

function StepDuration({ ms }: { ms: number }) {
  const tx = useTx();
  const { language } = useT();
  const value = (ms / 1000).toLocaleString(language, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  return (
    <span className="shrink-0 text-[13px] tabular-nums text-muted-foreground">
      {tx('ui.studio.seconds', { value })}
    </span>
  );
}

/** Rows only re-render when their own step (or position) changes (N-05: 200 steps stay smooth). */
export function sameRowProps(a: StepRowProps, b: StepRowProps): boolean {
  return (
    a.row.step === b.row.step &&
    a.row.depth === b.row.depth &&
    a.row.no === b.row.no &&
    a.row.index === b.row.index &&
    sameList(a.row.list, b.row.list) &&
    a.sharedNames === b.sharedNames &&
    a.onChip === b.onChip &&
    a.onRunFrom === b.onRunFrom
  );
}

const StepRow = memo(function StepRow({ row, sharedNames, onChip, onRunFrom }: StepRowProps) {
  const tx = useTx();
  // Narrow subscriptions: editing one step must not re-render the other rows (N-05).
  const elements = useEditorStore((s) => s.doc?.elements);
  const multiSession = useEditorStore((s) => (s.doc?.sessions.length ?? 1) > 1);
  const testId = useEditorStore((s) => s.testId);
  const hasBreakpoint = useRunStore(
    (s) => !!testId && (s.breakpoints[testId] ?? []).includes(row.step.id),
  );
  const toggleBreakpoint = useRunStore((s) => s.toggleBreakpoint);
  const latestRunId = useRunStore((s) => (testId ? s.latestByTest[testId] : undefined));
  const selected = useEditorStore((s) => s.selectedId === row.step.id);
  // A step the recorder just added slides in when its row appears [U-27].
  const fresh = useRecordStore(
    (s) =>
      s.state === 'recording' &&
      s.testId === testId &&
      s.recorded.some((r) => r.id === row.step.id),
  );
  const select = useEditorStore((s) => s.select);
  const apply = useEditorStore((s) => s.apply);
  const del = useDeleteStep();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: row.step.id,
  });
  const { step } = row;
  const result = useStepResult(testId, step.id);
  const error = result?.error ? describeRunError(result.error, tx).message : undefined;
  const note = error ?? step.note;
  return (
    <li
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        paddingLeft: `${row.depth * 24}px`,
      }}
      className={cn(
        // The selected step is marked by a pale background and a bar on the left [U-26].
        'group flex min-h-10 items-center gap-1.5 border-b border-l-[3px] border-l-transparent py-1.5 pr-2 text-sm',
        selected && 'border-l-brand bg-accent',
        result?.status === 'running' && 'bg-info-soft',
        !step.enabled && 'opacity-55',
        isDragging && 'relative z-10 bg-background shadow-md',
        fresh && 'step-enter',
      )}
      data-selected={selected || undefined}
      onClick={() => select(step.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') select(step.id);
      }}
      data-step={step.id}
    >
      <button
        type="button"
        className="cursor-grab rounded p-0.5 text-muted-foreground opacity-0 hover:bg-muted group-hover:opacity-100 focus-visible:opacity-100"
        aria-label={tx('ui.editor.dragHandle')}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="size-4" />
      </button>
      {/* The number column: the run status takes the number's place; a click sets a breakpoint. */}
      <button
        type="button"
        className={cn(
          'relative flex h-6 w-9 shrink-0 items-center justify-center rounded text-[13px] tabular-nums text-muted-foreground hover:bg-muted',
          hasBreakpoint && 'font-semibold text-fail-text',
        )}
        title={tx(hasBreakpoint ? 'ui.run.breakpointRemove' : 'ui.run.breakpointAdd')}
        aria-pressed={hasBreakpoint}
        aria-label={`${row.no} · ${tx(hasBreakpoint ? 'ui.run.breakpointRemove' : 'ui.run.breakpointAdd')}`}
        onClick={(e) => {
          e.stopPropagation();
          if (testId) toggleBreakpoint(testId, step.id, latestRunId);
        }}
      >
        {hasBreakpoint && (
          <span className="absolute top-1/2 left-0 size-2 -translate-y-1/2 rounded-full bg-fail" />
        )}
        {result ? <StatusIcon status={result.status} /> : row.no}
      </button>
      <div className="min-w-0 flex-1">
        {elements && (
          <StepSentence
            step={step}
            elements={elements}
            sharedNames={sharedNames}
            onChipClick={(p) => onChip(step.id, p)}
          />
        )}
        {note && (
          <p
            className={cn('truncate text-[13px] text-muted-foreground', error && 'text-fail-text')}
            title={note}
          >
            {note}
          </p>
        )}
      </div>
      {multiSession && <Badge variant="secondary">{step.session}</Badge>}
      {step.tab && <Badge variant="outline">{tx('ui.editor.tabBadge', { name: step.tab })}</Badge>}
      {step.mode === 'soft' && <Badge variant="outline">{tx('ui.editor.soft')}</Badge>}
      {!step.enabled && (
        <Badge variant="outline">
          <EyeOff /> {tx('ui.editor.disabled')}
        </Badge>
      )}
      {result?.durationMs !== undefined && <StepDuration ms={result.durationMs} />}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="size-7 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 aria-expanded:opacity-100"
            aria-label={tx('ui.actions.more')}
            onClick={(e) => e.stopPropagation()}
          >
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            onSelect={() => {
              let newId: string | undefined;
              apply((d) => {
                const r = duplicateStep(d, step.id);
                newId = r.newId;
                return r.doc;
              });
              if (newId) select(newId);
            }}
          >
            <Copy /> {tx('ui.actions.duplicate')}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => apply((d) => toggleStep(d, step.id))}>
            <Power /> {step.enabled ? tx('ui.editor.disable') : tx('ui.editor.enable')}
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => testId && toggleBreakpoint(testId, step.id, latestRunId)}
          >
            <OctagonPause />{' '}
            {tx(hasBreakpoint ? 'ui.run.breakpointRemove' : 'ui.run.breakpointAdd')}
          </DropdownMenuItem>
          {row.list.kind === 'root' && onRunFrom && (
            <DropdownMenuItem onSelect={() => onRunFrom(step.id)}>
              <StepForward /> {tx('ui.run.runFromHere')}
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={() => del(step)}>
            <Trash2 /> {tx('ui.actions.delete')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  );
}, sameRowProps);

// Constant options: new objects would change the drag context and re-render every row.
const POINTER_OPTIONS = { activationConstraint: { distance: 4 } };
const KEYBOARD_OPTIONS = { coordinateGetter: sortableKeyboardCoordinates };

/** The step table (S-02): sentences, drag & drop, enable/disable, duplicate, delete. */
export const StepTable = memo(function StepTable({
  sharedNames,
  onChip,
  onRunFrom,
}: {
  sharedNames: ReadonlyMap<string, string>;
  onChip: (id: string, param: string) => void;
  onRunFrom?: (stepId: string) => void;
}) {
  const tx = useTx();
  const doc = useEditorStore((s) => s.doc);
  const testId = useEditorStore((s) => s.testId);
  const apply = useEditorStore((s) => s.apply);
  const sensors = useSensors(
    useSensor(PointerSensor, POINTER_OPTIONS),
    useSensor(KeyboardSensor, KEYBOARD_OPTIONS),
  );
  const rows = useMemo(() => (doc ? flatten(doc) : []), [doc]);
  const waiting = useRecordStore(
    (s) => s.state === 'recording' && s.mode === 'record' && s.testId === testId,
  );
  // Same ids → same array, so the sortable context does not re-render every row.
  const idKey = rows.map((r) => r.step.id).join('\n');
  // biome-ignore lint/correctness/useExhaustiveDependencies: `idKey` stands for the ids in order.
  const items = useMemo(() => rows.map((r) => r.step.id), [idKey]);
  if (!doc) return null;
  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return;
    const from = rows.find((r) => r.step.id === e.active.id);
    const to = rows.find((r) => r.step.id === e.over?.id);
    if (!from || !to || !sameList(from.list, to.list)) return;
    apply((d) => moveStep(d, from.step.id, to.index));
  };
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={items} strategy={verticalListSortingStrategy}>
        <ul className="flex flex-col" aria-label={tx('ui.editor.tabs.steps')}>
          {rows.map((row, i) => (
            <Fragment key={row.step.id}>
              {row.list.kind === 'cleanup' && rows[i - 1]?.list.kind !== 'cleanup' && (
                <li className="border-b bg-panel px-3 py-1.5 text-[13px] font-semibold text-muted-foreground">
                  {tx('ui.studio.cleanup')}
                </li>
              )}
              <StepRow row={row} sharedNames={sharedNames} onChip={onChip} onRunFrom={onRunFrom} />
            </Fragment>
          ))}
          {waiting && <PendingStep />}
        </ul>
      </SortableContext>
    </DndContext>
  );
});
