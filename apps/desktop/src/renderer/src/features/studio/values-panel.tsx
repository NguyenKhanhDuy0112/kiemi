import type { PickedElement } from '@kiemi/recorder';
import type { TestCase } from '@kiemi/schema';
import { describeRunError } from '@kiemi/shared';
import { Button } from '@renderer/components/ui/button';
import { Input } from '@renderer/components/ui/input';
import { Label } from '@renderer/components/ui/label';
import { errorMessage } from '@renderer/lib/errors';
import { useTx } from '@renderer/lib/tx';
import { cn } from '@renderer/lib/utils';
import { Crosshair, Save } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { describeTarget } from '../editor/describe';
import { flatten, savedVariables } from '../editor/doc-model';
import { useEditorStore } from '../editor/editor-store';
import { useRecordStore } from '../record/record-store';
import { addRecordedStep, tryDraft } from './add-recorded-step';
import { OfferedValues } from './offered-values';
import { useRecordingHere } from './record-controls';
import {
  previewValue,
  type SaveKind,
  saveKinds,
  saveStep,
  suggestVarName,
  VAR_NAME_RE,
} from './saved-values';

/**
 * "Giá trị đã lưu": what the test saves from the page, with what was read while recording; and,
 * while recording, saving a new value, list or table that is usable at once [K-07, P-02].
 */
export function ValuesPanel({ testId, doc }: { testId: string; doc: TestCase }) {
  const tx = useTx();
  const recording = useRecordingHere(testId);
  const values = useRecordStore((s) => s.values);
  const select = useEditorStore((s) => s.select);
  const rows = flatten(doc);
  const saved = savedVariables(doc).map((name) => ({
    name,
    row: rows.find((r) => r.step.params.into === name || r.step.params.saveTo === name),
  }));

  return (
    <div className="flex flex-col gap-3 p-3 text-sm">
      {recording && <SaveValueForm testId={testId} />}
      {recording && <OfferedValues doc={doc} />}
      {saved.length === 0 ? (
        <p className="text-muted-foreground">{tx('ui.studio.values.empty')}</p>
      ) : (
        <ul className="rounded-md border">
          {saved.map(({ name, row }) => {
            const value = values[name] === undefined ? undefined : previewValue(values[name]);
            return (
              <li key={name} className="flex items-start gap-2 border-b px-3 py-2 last:border-b-0">
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold">{name}</div>
                  <div className="line-clamp-2 break-words text-[13px] text-muted-foreground">
                    {value === undefined
                      ? tx('ui.studio.values.notRead')
                      : typeof value === 'string'
                        ? value
                        : tx('ui.studio.values.table', {
                            count: value.rows,
                            columns: value.columns.join(', '),
                          })}
                  </div>
                </div>
                {row && (
                  <Button variant="ghost" size="sm" onClick={() => select(row.step.id)}>
                    {tx('ui.elements.step', { no: row.no })}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function SaveValueForm({ testId }: { testId: string }) {
  const tx = useTx();
  const doc = useEditorStore((s) => s.doc);
  const picking = useRecordStore((s) => s.picking);
  const pickElement = useRecordStore((s) => s.pickElement);
  const [draft, setDraft] = useState<{
    picked: PickedElement;
    kind: SaveKind;
    name: string;
  } | null>(null);
  if (!doc) return null;

  const point = async () => {
    try {
      const picked = await pickElement(testId);
      const kind = picked ? saveKinds(picked)[0] : undefined;
      if (picked && kind) setDraft({ picked, kind, name: suggestVarName(picked, kind, doc) });
    } catch (err) {
      toast.error(errorMessage(err, tx));
    }
  };

  const save = async () => {
    if (!draft) return;
    const { action, params } = saveStep(draft.picked, draft.kind, draft.name);
    addRecordedStep(action, params);
    setDraft(null);
    // Read it now, so it can be used before the recording ends.
    try {
      const out = await tryDraft(action, params);
      if (out?.status === 'passed') {
        toast.success(tx('ui.studio.values.saved', { name: draft.name }));
      } else if (out?.error) toast.warning(describeRunError(out.error, tx).message);
    } catch (err) {
      toast.error(errorMessage(err, tx));
    }
  };

  if (!draft) {
    return (
      <Button
        variant="outline"
        className="self-start"
        disabled={picking}
        onClick={() => void point()}
      >
        <Crosshair /> {tx('ui.studio.values.save')}
      </Button>
    );
  }
  const kinds = saveKinds(draft.picked);
  const valid = VAR_NAME_RE.test(draft.name);
  return (
    <form
      className="flex flex-col gap-2 rounded-md border bg-background p-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) void save();
      }}
    >
      <div className="font-semibold break-words">
        {describeTarget(draft.picked.locator, doc.elements, tx)}
      </div>
      {kinds.length > 1 && (
        <fieldset className="flex flex-wrap gap-1">
          <legend className="sr-only">{tx('ui.studio.values.what')}</legend>
          {kinds.map((kind) => (
            <Button
              key={kind}
              type="button"
              size="sm"
              variant="outline"
              aria-pressed={draft.kind === kind}
              className={cn(draft.kind === kind && 'border-brand bg-accent font-semibold')}
              onClick={() =>
                setDraft({ ...draft, kind, name: suggestVarName(draft.picked, kind, doc) })
              }
            >
              {tx(`ui.studio.values.kinds.${kind}`)}
            </Button>
          ))}
        </fieldset>
      )}
      <Label htmlFor="value-name">{tx('ui.studio.values.name')}</Label>
      <Input
        id="value-name"
        value={draft.name}
        aria-invalid={!valid}
        onChange={(e) => setDraft({ ...draft, name: e.target.value })}
      />
      {!valid && <p className="text-[13px] text-fail-text">{tx('ui.studio.values.badName')}</p>}
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={!valid}>
          <Save /> {tx('ui.studio.values.confirm')}
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => setDraft(null)}>
          {tx('common.cancel')}
        </Button>
      </div>
    </form>
  );
}
