import { Button } from '@renderer/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@renderer/components/ui/dropdown-menu';
import { useTx } from '@renderer/lib/tx';
import { cn } from '@renderer/lib/utils';
import {
  Copy,
  CornerDownRight,
  MoreHorizontal,
  OctagonPause,
  Power,
  StepForward,
  Trash2,
} from 'lucide-react';
import { useRecordStore } from '../record/record-store';
import { useRunStore } from '../run/run-store';
import { duplicateStep, type Row, toggleStep } from './doc-model';
import { useEditorStore } from './editor-store';
import { useDeleteStep } from './use-delete-step';

/** "⋯" of one step, on its row and above its details: duplicate, on/off, breakpoint, delete. */
export function StepMenu({
  row,
  onRunFrom,
  className,
}: {
  row: Row;
  /** Given where "run from here" is not already a button of its own. */
  onRunFrom?: ((stepId: string) => void) | undefined;
  className?: string;
}) {
  const tx = useTx();
  const { step } = row;
  const apply = useEditorStore((s) => s.apply);
  const select = useEditorStore((s) => s.select);
  const testId = useEditorStore((s) => s.testId);
  const del = useDeleteStep();
  const hasBreakpoint = useRunStore(
    (s) => !!testId && (s.breakpoints[testId] ?? []).includes(step.id),
  );
  const toggleBreakpoint = useRunStore((s) => s.toggleBreakpoint);
  const recordAfter = useRecordStore((s) => s.recordAfter);
  const canRecordHere = useRecordStore(
    (s) =>
      s.mode === 'record' &&
      s.recordingId !== null &&
      s.testId === testId &&
      s.track.cursor !== step.id,
  );
  const latestRunId = useRunStore((s) => (testId ? s.latestByTest[testId] : undefined));

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn('size-7', className)}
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
        <DropdownMenuItem onSelect={() => testId && toggleBreakpoint(testId, step.id, latestRunId)}>
          <OctagonPause /> {tx(hasBreakpoint ? 'ui.run.breakpointRemove' : 'ui.run.breakpointAdd')}
        </DropdownMenuItem>
        {row.list.kind === 'root' && onRunFrom && (
          <DropdownMenuItem onSelect={() => onRunFrom(step.id)}>
            <StepForward /> {tx('ui.run.runFromHere')}
          </DropdownMenuItem>
        )}
        {row.list.kind === 'root' && canRecordHere && (
          <DropdownMenuItem onSelect={() => recordAfter(step.id)}>
            <CornerDownRight /> {tx('ui.record.recordAfterHere')}
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => del(step)}>
          <Trash2 /> {tx('ui.actions.delete')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
