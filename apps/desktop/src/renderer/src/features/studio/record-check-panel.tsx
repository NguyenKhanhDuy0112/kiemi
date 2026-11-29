import type { PickedElement } from '@kiemi/recorder';
import { Button } from '@renderer/components/ui/button';
import { type ActionInfo, useActions } from '@renderer/lib/actions';
import { errorMessage } from '@renderer/lib/errors';
import { useTx } from '@renderer/lib/tx';
import { cn } from '@renderer/lib/utils';
import { ChevronDown, ChevronLeft, ChevronRight, Crosshair, SquareCheckBig } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { describeTarget } from '../editor/describe';
import { useEditorStore } from '../editor/editor-store';
import { useRecordStore } from '../record/record-store';
import { addRecordedStep } from './add-recorded-step';
import { CheckForm } from './check-form';
import {
  draftParams,
  elementChecks,
  missingParams,
  observedValue,
  suggestedChecks,
} from './check-types';

/**
 * "Thêm kiểm tra" while recording: point at the page, take a check that suits the element, add
 * it where recording is, without stopping [K-07].
 */
export function RecordCheckPanel({ testId }: { testId: string }) {
  const tx = useTx();
  const { data: actions = [] } = useActions();
  const elements = useEditorStore((s) => s.doc?.elements);
  const picking = useRecordStore((s) => s.picking);
  const pickElement = useRecordStore((s) => s.pickElement);
  const [picked, setPicked] = useState<PickedElement | null>(null);
  const [draft, setDraft] = useState<{ type: string; params: Record<string, unknown> } | null>(
    null,
  );
  const [all, setAll] = useState(false);
  const [mode, setMode] = useState<'hard' | 'soft'>('hard');

  const forElement = elementChecks(actions);
  const byType = new Map(forElement.map((a) => [a.type, a]));
  const label = (type: string) => tx(`ui.steps.${type}.label`, undefined, type);

  const point = async () => {
    try {
      const next = await pickElement(testId);
      if (!next) return;
      setPicked(next);
      setDraft(null);
      setAll(false);
    } catch (err) {
      toast.error(errorMessage(err, tx));
    }
  };

  const choose = (info: ActionInfo) =>
    setDraft({ type: info.type, params: draftParams(info, picked ?? undefined) });

  const info = draft ? byType.get(draft.type) : undefined;
  const missing = info && draft ? missingParams(info, draft.params) : [];
  const add = () => {
    if (!draft) return;
    addRecordedStep(draft.type, draft.params, { mode });
    toast.success(tx('ui.studio.check.added', { name: label(draft.type) }));
    setDraft(null);
    setPicked(null);
  };

  const pointButton = (
    <Button
      variant={picked ? 'outline' : 'default'}
      className="self-start"
      disabled={picking}
      onClick={() => void point()}
    >
      <Crosshair /> {tx(picked ? 'ui.studio.check.pointAgain' : 'ui.studio.check.point')}
    </Button>
  );

  const list = (types: readonly string[]) => (
    <ul className="rounded-md border">
      {types.flatMap((type) => {
        const item = byType.get(type);
        if (!item) return [];
        return [
          <li key={type} className="border-b last:border-b-0">
            <button
              type="button"
              data-check={type}
              className="flex min-h-9 w-full items-center gap-2 px-3 text-left hover:bg-accent"
              onClick={() => choose(item)}
            >
              <span className="min-w-0 flex-1 truncate">{label(type)}</span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
            </button>
          </li>,
        ];
      })}
    </ul>
  );

  if (!picked) {
    return (
      <div className="flex flex-col gap-3 p-3 text-sm">
        <p className="text-muted-foreground">{tx('ui.studio.check.intro')}</p>
        {pointButton}
      </div>
    );
  }

  const suggested = suggestedChecks(picked);
  const others = forElement.map((a) => a.type).filter((t) => !suggested.includes(t));
  const shown = picked.seen.value ?? picked.seen.text;

  return (
    <div className="flex min-h-full flex-col text-sm">
      <div className="flex flex-1 flex-col gap-3 p-3">
        <div className="rounded-md border bg-background p-2">
          <div className="font-semibold break-words">
            {describeTarget(picked.locator, elements ?? {}, tx)}
          </div>
          {shown !== undefined && (
            <div className="line-clamp-2 text-[13px] text-muted-foreground">
              {tx('ui.studio.check.shows', { value: shown })}
            </div>
          )}
        </div>
        {pointButton}
        {draft && info ? (
          <>
            <button
              type="button"
              className="flex items-center gap-1 self-start text-brand"
              onClick={() => setDraft(null)}
            >
              <ChevronLeft className="size-4" /> {tx('ui.studio.check.otherType')}
            </button>
            <h3 className="text-[15px] font-semibold">{label(draft.type)}</h3>
            <CheckForm
              key={draft.type}
              info={info}
              params={draft.params}
              elements={elements ?? {}}
              observed={picked ? observedValue(draft.type, picked) : undefined}
              onChange={(params) => setDraft({ type: draft.type, params })}
            />
          </>
        ) : (
          <>
            <h3 className="font-semibold">{tx('ui.studio.check.suited')}</h3>
            {list(suggested)}
            <button
              type="button"
              className="flex items-center gap-1 self-start font-medium"
              aria-expanded={all}
              onClick={() => setAll(!all)}
            >
              {all ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
              {tx('ui.studio.check.others', { count: others.length })}
            </button>
            {all && list(others)}
          </>
        )}
      </div>
      {draft && info && (
        // The panel's primary action stays in view [U-26].
        <div className="sticky bottom-0 flex flex-col gap-1 border-t bg-panel p-3">
          {missing.length > 0 && (
            <p className="text-[13px] text-warning-text">
              {tx('ui.studio.check.missing', {
                names: missing.map((m) => tx(`ui.params.${m}`, undefined, m)).join(', '),
              })}
            </p>
          )}
          <fieldset className="mb-1 flex flex-wrap items-center gap-1">
            <legend className="sr-only">{tx('ui.props.mode')}</legend>
            <span className="text-[13px] text-muted-foreground" aria-hidden>
              {tx('ui.props.mode')}
            </span>
            {(['hard', 'soft'] as const).map((m) => (
              <Button
                key={m}
                type="button"
                size="sm"
                variant="outline"
                aria-pressed={mode === m}
                className={cn(mode === m && 'border-brand bg-accent font-semibold')}
                onClick={() => setMode(m)}
              >
                {tx(`ui.enums.${m}`)}
              </Button>
            ))}
          </fieldset>
          <Button disabled={missing.length > 0} onClick={add}>
            <SquareCheckBig /> {tx('ui.studio.check.add')}
          </Button>
        </div>
      )}
    </div>
  );
}
