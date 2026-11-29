import { Button } from '@renderer/components/ui/button';
import { Input } from '@renderer/components/ui/input';
import { Textarea } from '@renderer/components/ui/textarea';
import { errorMessage } from '@renderer/lib/errors';
import { trpcClient } from '@renderer/lib/trpc';
import { useTx } from '@renderer/lib/tx';
import { FlaskConical, Trash2 } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { type FormulaRow, splitParams } from './formula-edit';

interface Trial {
  ok: boolean;
  value?: string;
  error?: string;
  steps?: { text: string; value: string; depth: number }[];
}

export function FormulaCard({
  row,
  all,
  onChange,
  onRemove,
  defaults,
  usage,
}: {
  row: FormulaRow;
  all: Record<string, { params: string[]; expression: string }>;
  onChange: (p: Partial<FormulaRow>) => void;
  onRemove: () => void;
  /** Values at hand, to try the formula with, by input name [P-11]. */
  defaults?: Record<string, string> | undefined;
  /** Where the formula is used. */
  usage?: ReactNode;
}) {
  const tx = useTx();
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [trial, setTrial] = useState<Trial | null>(null);
  const params = splitParams(row.params);
  const inputOf = (p: string) => values[p] ?? defaults?.[p] ?? '';

  const run = async () => {
    try {
      const call = `${row.name.trim()}(${params.join(', ')})`;
      setTrial(
        await trpcClient.formulas.explain.mutate({
          expression: call,
          formulas: { ...all, [row.name.trim()]: { params, expression: row.expression } },
          values: Object.fromEntries(params.map((p) => [p, inputOf(p)])),
        }),
      );
    } catch (err) {
      setTrial({ ok: false, error: errorMessage(err, tx) });
    }
  };

  return (
    <section
      className="flex shrink-0 flex-col gap-2 rounded-lg border bg-background p-3"
      data-testid="formula-card"
    >
      <div className="flex flex-wrap items-center gap-2">
        <Input
          className="w-auto min-w-32 flex-1"
          aria-label={tx('ui.formulas.name')}
          placeholder={tx('ui.formulas.name')}
          value={row.name}
          onChange={(e) => onChange({ name: e.target.value })}
        />
        <Input
          className="order-last basis-full"
          aria-label={tx('ui.formulas.params')}
          placeholder={tx('ui.formulas.params')}
          value={row.params}
          onChange={(e) => onChange({ params: e.target.value })}
        />
        <Button variant="ghost" size="icon" aria-label={tx('ui.actions.delete')} onClick={onRemove}>
          <Trash2 />
        </Button>
      </div>
      <Textarea
        aria-label={tx('ui.formulas.expression')}
        placeholder={tx('ui.formulas.expression')}
        className="text-sm"
        value={row.expression}
        onChange={(e) => onChange({ expression: e.target.value })}
      />
      <Input
        aria-label={tx('ui.formulas.description')}
        placeholder={tx('ui.formulas.description')}
        value={row.description}
        onChange={(e) => onChange({ description: e.target.value })}
      />
      {usage}
      <div>
        <Button variant="outline" size="sm" onClick={() => setOpen(!open)} aria-expanded={open}>
          <FlaskConical /> {tx('ui.formulas.try')}
        </Button>
      </div>
      {open && (
        <div className="flex flex-col gap-2 rounded-md bg-muted/40 p-3">
          <p className="text-xs text-muted-foreground">{tx('ui.formulas.tryHint')}</p>
          {params.map((p) => (
            <div key={p} className="flex items-center gap-2">
              <span className="w-24 shrink-0 truncate text-sm" title={p}>
                {p}
              </span>
              <Input
                className="min-w-0 flex-1"
                aria-label={p}
                value={inputOf(p)}
                onChange={(e) => setValues((v) => ({ ...v, [p]: e.target.value }))}
              />
            </div>
          ))}
          <div>
            <Button size="sm" variant="outline" onClick={() => void run()}>
              {tx('ui.formulas.calculate')}
            </Button>
          </div>
          {trial?.ok === false && (
            <p className="text-sm text-destructive" role="alert">
              {trial.error}
            </p>
          )}
          {trial?.ok && (
            <div data-testid="formula-trace">
              <ol className="text-[13px]">
                {trial.steps?.map((s, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: steps are positional.
                  <li key={i} style={{ paddingLeft: `${s.depth * 12}px` }}>
                    {s.text} = <strong>{s.value}</strong>
                  </li>
                ))}
              </ol>
              <p className="mt-1 text-sm">
                {tx('ui.formulas.result')}: <strong>{trial.value}</strong>
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
