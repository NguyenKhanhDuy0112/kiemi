import type { TestCase } from '@kiemi/schema';
import { Button } from '@renderer/components/ui/button';
import { Input } from '@renderer/components/ui/input';
import { errorMessage } from '@renderer/lib/errors';
import { useAppStore } from '@renderer/lib/store';
import { trpc, trpcClient } from '@renderer/lib/trpc';
import { useTx } from '@renderer/lib/tx';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Save, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useRecordStore } from '../record/record-store';
import {
  type CalcLine,
  calcExpression,
  PERCENT_OPS,
  parseTyped,
  SIMPLE_OPS,
  type Term,
  toSharedFormula,
} from './calc';
import { calcSources, newLine, trialOf } from './calc-options';

const ADDABLE = [...SIMPLE_OPS, ...PERCENT_OPS, 'addUnless', 'round'] as const;
const SELECT =
  'h-8 min-w-0 rounded-md border border-input bg-background px-1.5 text-sm focus-visible:outline-2';
const FORMULA_NAME_RE = /^[\p{L}_][\p{L}\p{N}_]*$/u;

type Sources = ReturnType<typeof calcSources>;

/** One thing a line works with: a typed number, a saved value, or columns of a saved table. */
function TermPicker({
  term,
  sources,
  label,
  onChange,
}: {
  term: Term;
  sources: Sources;
  label: string;
  onChange: (t: Term) => void;
}) {
  const tx = useTx();
  const kind =
    term.kind === 'number'
      ? 'number'
      : term.kind === 'name'
        ? `name:${term.name}`
        : `${term.kind}:${term.table}`;
  const columns =
    term.kind === 'sum' || term.kind === 'product'
      ? (sources.tables.find((t) => t.name === term.table)?.columns ?? [])
      : [];
  const column = (value: string, name: string, set: (v: string) => void) => (
    <select
      className={SELECT}
      aria-label={`${label}: ${name}`}
      value={value}
      onChange={(e) => set(e.target.value)}
    >
      <option value="">{name}…</option>
      {columns.map((c) => (
        <option key={c} value={c}>
          {c}
        </option>
      ))}
    </select>
  );
  return (
    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
      <select
        className={SELECT}
        aria-label={label}
        value={kind}
        onChange={(e) => {
          const v = e.target.value;
          const at = v.indexOf(':');
          const [type, name] = at < 0 ? [v, ''] : [v.slice(0, at), v.slice(at + 1)];
          if (type === 'number') onChange({ kind: 'number', text: '' });
          else if (type === 'name') onChange({ kind: 'name', name });
          else if (type === 'sum') onChange({ kind: 'sum', table: name, column: '' });
          else onChange({ kind: 'product', table: name, a: '', b: '' });
        }}
      >
        <option value="number">{tx('ui.studio.calc.typed')}</option>
        {sources.names.map((n) => (
          <option key={n} value={`name:${n}`}>
            {n}
          </option>
        ))}
        {sources.tables.map((t) => (
          <optgroup key={t.name} label={t.name}>
            <option value={`sum:${t.name}`}>{tx('ui.studio.calc.sum', { table: t.name })}</option>
            <option value={`product:${t.name}`}>
              {tx('ui.studio.calc.product', { table: t.name })}
            </option>
          </optgroup>
        ))}
      </select>
      {term.kind === 'number' && (
        <Input
          className="h-8 w-24"
          inputMode="decimal"
          aria-label={`${label}: ${tx('ui.studio.calc.typed')}`}
          aria-invalid={term.text !== '' && parseTyped(term.text) === undefined}
          value={term.text}
          onChange={(e) => onChange({ kind: 'number', text: e.target.value })}
        />
      )}
      {term.kind === 'sum' &&
        column(term.column, tx('ui.studio.calc.column'), (c) => onChange({ ...term, column: c }))}
      {term.kind === 'product' && (
        <>
          {column(term.a, tx('ui.studio.calc.column'), (a) => onChange({ ...term, a }))}
          <span aria-hidden>×</span>
          {column(term.b, `${tx('ui.studio.calc.column')} 2`, (b) => onChange({ ...term, b }))}
        </>
      )}
    </div>
  );
}

/**
 * "Tính toán": the expected value as lines the tester picks, with the result after each line
 * from the values just read. No formula syntax to type [K-07].
 */
export function CalcBuilder({
  doc,
  environment,
  lines,
  onChange,
}: {
  doc: TestCase;
  environment: Record<string, string>;
  lines: CalcLine[];
  /** The lines, and what the check expects (undefined while incomplete). */
  onChange: (lines: CalcLine[], expected: string | undefined) => void;
}) {
  const tx = useTx();
  const recorded = useRecordStore((s) => s.values);
  const [showText, setShowText] = useState(false);
  const sources = calcSources(doc, environment, recorded);
  const trial = trialOf(lines, doc, environment, recorded);
  const results = useQuery({
    queryKey: ['calc-steps', trial.expressions, trial.values],
    queryFn: () =>
      Promise.all(
        trial.expressions.map((expression) =>
          expression
            ? trpcClient.formulas.explain.mutate({ expression, formulas: {}, values: trial.values })
            : null,
        ),
      ),
  });
  const set = (next: CalcLine[]) => {
    const expression = calcExpression(next);
    onChange(next, expression === undefined ? undefined : `{{${expression}}}`);
  };
  const patch = (i: number, line: CalcLine) => set(lines.map((l, j) => (j === i ? line : l)));
  const expression = calcExpression(lines);

  return (
    <div className="flex flex-col gap-2 rounded-md border bg-background p-2">
      <ol className="flex flex-col gap-2">
        {lines.map((line, i) => {
          const result = results.data?.[i];
          const label = `${i + 1}. ${tx(`ui.studio.calc.ops.${line.op}`)}`;
          return (
            // biome-ignore lint/suspicious/noArrayIndexKey: lines are positional.
            <li key={i} className="flex flex-col gap-1 border-b pb-2">
              <div className="flex items-start gap-1">
                <span className="w-28 shrink-0 pt-1.5 text-[13px] font-medium">{label}</span>
                {line.op === 'round' ? (
                  <Input
                    type="number"
                    className="h-8 w-20"
                    aria-label={label}
                    value={line.digits}
                    onChange={(e) => patch(i, { ...line, digits: Number(e.target.value) || 0 })}
                  />
                ) : (
                  <TermPicker
                    term={line.term}
                    sources={sources}
                    label={label}
                    onChange={(term) => patch(i, { ...line, term })}
                  />
                )}
                {i > 0 && (
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="ml-auto size-7"
                    aria-label={tx('ui.props.list.remove')}
                    onClick={() => set(lines.filter((_, j) => j !== i))}
                  >
                    <X />
                  </Button>
                )}
              </div>
              {line.op === 'addUnless' && (
                <div className="flex flex-wrap items-center gap-1 pl-4 text-[13px]">
                  <span>{tx('ui.studio.calc.freeWhen')}</span>
                  <select
                    className={SELECT}
                    aria-label={tx('ui.studio.calc.freeWhen')}
                    value={Math.min(line.compare, i - 1)}
                    onChange={(e) => patch(i, { ...line, compare: Number(e.target.value) })}
                  >
                    {lines.slice(0, i).map((_, j) => (
                      // biome-ignore lint/suspicious/noArrayIndexKey: lines are positional.
                      <option key={j} value={j}>
                        {tx('ui.studio.calc.line', { no: j + 1 })}
                      </option>
                    ))}
                  </select>
                  <span>≥</span>
                  <TermPicker
                    term={line.from}
                    sources={sources}
                    label={tx('ui.studio.calc.threshold')}
                    onChange={(from) => patch(i, { ...line, from })}
                  />
                </div>
              )}
              {result && (
                <div
                  className={
                    result.ok
                      ? 'self-end text-[13px] tabular-nums text-muted-foreground'
                      : 'text-[13px] text-fail-text'
                  }
                  data-testid="calc-value"
                >
                  {result.ok ? `= ${result.value}` : result.error}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <select
        className={`${SELECT} self-start`}
        aria-label={tx('ui.studio.calc.addLine')}
        value=""
        onChange={(e) => {
          if (e.target.value)
            set([...lines, newLine(e.target.value as CalcLine['op'], lines.length)]);
        }}
      >
        <option value="">+ {tx('ui.studio.calc.addLine')}…</option>
        {ADDABLE.map((op) => (
          <option key={op} value={op}>
            {tx(`ui.studio.calc.ops.${op}`)}
          </option>
        ))}
      </select>
      <button
        type="button"
        className="self-start text-[13px] text-brand underline"
        aria-expanded={showText}
        onClick={() => setShowText(!showText)}
      >
        {tx('ui.studio.calc.showFormula')}
      </button>
      {showText && (
        <code className="font-sans text-[13px] break-all">
          {expression ?? tx('ui.studio.calc.incomplete')}
        </code>
      )}
      {expression && (
        <SaveFormula lines={lines} onSaved={(call) => onChange(lines, `{{${call}}}`)} />
      )}
    </div>
  );
}

/** Keeps the calculation as a formula every test of the project can use [P-11]. */
function SaveFormula({ lines, onSaved }: { lines: CalcLine[]; onSaved: (call: string) => void }) {
  const tx = useTx();
  const qc = useQueryClient();
  const projectId = useAppStore((s) => s.projectId) ?? '';
  const project = useQuery({
    ...trpc.projects.get.queryOptions({ id: projectId }),
    enabled: !!projectId,
  });
  const [name, setName] = useState('');
  const existing = project.data?.formulas ?? {};
  const taken = Object.keys(existing).some((n) => n.toLowerCase() === name.toLowerCase());
  const valid = FORMULA_NAME_RE.test(name) && !taken;

  const save = async () => {
    const formula = toSharedFormula(name, lines);
    if (!formula || !project.data) return;
    try {
      await trpcClient.projects.setFormulas.mutate({
        id: projectId,
        formulas: {
          ...existing,
          [name]: { params: formula.params, expression: formula.expression },
        },
      });
      await qc.invalidateQueries({ queryKey: trpc.projects.get.queryKey({ id: projectId }) });
      onSaved(formula.call);
      setName('');
      toast.success(tx('ui.studio.calc.saved', { name }));
    } catch (err) {
      toast.error(errorMessage(err, tx));
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-1">
      <Input
        className="h-8 w-40"
        aria-label={tx('ui.studio.calc.formulaName')}
        placeholder={tx('ui.studio.calc.formulaName')}
        aria-invalid={name !== '' && !valid}
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={!valid}
        onClick={() => void save()}
      >
        <Save /> {tx('ui.studio.calc.save')}
      </Button>
      {taken && <span className="text-[13px] text-fail-text">{tx('ui.studio.calc.taken')}</span>}
    </div>
  );
}
