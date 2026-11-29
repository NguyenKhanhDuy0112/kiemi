import type { Step, TestCase } from '@kiemi/schema';
import { Button } from '@renderer/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@renderer/components/ui/collapsible';
import { Input } from '@renderer/components/ui/input';
import { Label } from '@renderer/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@renderer/components/ui/select';
import { Textarea } from '@renderer/components/ui/textarea';
import { byType, useActions } from '@renderer/lib/actions';
import { useTx } from '@renderer/lib/tx';
import { cn } from '@renderer/lib/utils';
import { ChevronRight, StepForward } from 'lucide-react';
import type { ReactNode } from 'react';
import { flatten, updateStep } from './doc-model';
import { useEditorStore } from './editor-store';
import { type JsonSchema, SchemaForm } from './schema-form';
import { StepMenu } from './step-menu';

/** Details of the selected step in the work panel (M3-03, U-04, K-06). */
export function PropsPanel({
  focusParam,
  onRunFrom,
}: {
  focusParam: string | null;
  onRunFrom: (stepId: string) => void;
}) {
  const tx = useTx();
  const doc = useEditorStore((s) => s.doc);
  const selectedId = useEditorStore((s) => s.selectedId);
  const apply = useEditorStore((s) => s.apply);
  const row = doc && selectedId ? flatten(doc).find((r) => r.step.id === selectedId) : undefined;
  if (!doc || !row) {
    return <p className="p-4 text-sm text-muted-foreground">{tx('ui.editor.selectStep')}</p>;
  }
  const { step } = row;
  return (
    <StepForm
      doc={doc}
      step={step}
      no={row.no}
      focusParam={focusParam}
      onPatch={(p) => apply((d) => updateStep(d, step.id, p))}
      actions={
        <>
          {row.list.kind === 'root' && (
            <Button variant="outline" size="sm" onClick={() => onRunFrom(step.id)}>
              <StepForward /> {tx('ui.run.runFromHere')}
            </Button>
          )}
          <StepMenu row={row} />
        </>
      }
    />
  );
}

/** Form of one step; shared by the editor and the Run screen [FX-02]. */
export function StepForm({
  doc,
  step,
  focusParam,
  onPatch: patch,
  no,
  actions: headerActions,
}: {
  doc: TestCase;
  step: Step;
  /** Number shown in the step list. */
  no?: string;
  actions?: ReactNode;
  focusParam: string | null;
  onPatch: (p: Parameters<typeof updateStep>[2]) => void;
}) {
  const tx = useTx();
  const { data: actions } = useActions();
  const info = byType(actions).get(step.action);

  return (
    <section className="flex flex-col gap-4 p-4" aria-label={tx('ui.props.title')}>
      <div className="flex flex-wrap items-start gap-2">
        <div className="min-w-40 flex-1">
          <h3 className="text-[15px] font-semibold">
            {no ? `${tx('ui.studio.stepNo', { no })} · ` : ''}
            {tx(`ui.steps.${step.action}.label`, undefined, step.action)}
          </h3>
          <p className="text-[13px] text-muted-foreground">
            {tx(`ui.groups.${info?.group ?? 'input'}`)}
          </p>
        </div>
        {headerActions}
      </div>
      {info && (
        <SchemaForm
          key={step.id}
          schema={info.schema as JsonSchema}
          rawParams={info.rawParams}
          value={step.params}
          elements={doc.elements}
          focus={focusParam}
          onChange={(params) => patch({ params })}
        />
      )}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="step-name">{tx('ui.props.name')}</Label>
        <Input
          id="step-name"
          value={step.name ?? ''}
          onChange={(e) => patch(e.target.value ? { name: e.target.value } : { name: undefined })}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="step-note">{tx('ui.props.note')}</Label>
        <Textarea
          id="step-note"
          value={step.note ?? ''}
          onChange={(e) => patch(e.target.value ? { note: e.target.value } : { note: undefined })}
        />
      </div>
      <Collapsible className="rounded-md border">
        <CollapsibleTrigger className="group flex w-full items-center gap-1 px-3 py-2 text-sm font-medium">
          <ChevronRight className="size-4 transition-transform group-data-[state=open]:rotate-90" />
          {tx('ui.props.advanced')}
        </CollapsibleTrigger>
        <CollapsibleContent className="flex flex-col gap-3 px-3 pb-3">
          <fieldset className="flex flex-col gap-1.5">
            <legend className="mb-1.5 text-sm font-medium">{tx('ui.props.mode')}</legend>
            <div className="flex flex-wrap gap-1">
              {(['hard', 'soft'] as const).map((mode) => (
                <Button
                  key={mode}
                  type="button"
                  size="sm"
                  variant="outline"
                  aria-pressed={step.mode === mode}
                  className={cn(step.mode === mode && 'border-brand bg-accent font-semibold')}
                  onClick={() => patch({ mode })}
                >
                  {tx(`ui.enums.${mode}`)}
                </Button>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="step-session">{tx('ui.props.session')}</Label>
            <Select value={step.session} onValueChange={(session) => patch({ session })}>
              <SelectTrigger id="step-session" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {doc.sessions.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="step-tab">{tx('ui.props.tab')}</Label>
            <Input
              id="step-tab"
              placeholder={tx('ui.props.tabHint')}
              value={step.tab ?? ''}
              onChange={(e) => patch(e.target.value ? { tab: e.target.value } : { tab: undefined })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="step-timeout">{tx('ui.props.timeout')}</Label>
            <Input
              id="step-timeout"
              type="number"
              min={1}
              placeholder={tx('ui.props.timeoutHint')}
              value={step.timeoutMs === undefined ? '' : step.timeoutMs / 1000}
              onChange={(e) => {
                const sec = Number(e.target.value);
                patch(
                  e.target.value === '' || !(sec > 0)
                    ? { timeoutMs: undefined }
                    : { timeoutMs: Math.round(sec * 1000) },
                );
              }}
            />
          </div>
        </CollapsibleContent>
      </Collapsible>
    </section>
  );
}
