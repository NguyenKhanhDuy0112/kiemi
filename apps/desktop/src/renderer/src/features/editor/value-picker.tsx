import { Button } from '@renderer/components/ui/button';
import { Input } from '@renderer/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@renderer/components/ui/popover';
import { useTx } from '@renderer/lib/tx';
import { ArrowLeft, SquareFunction } from 'lucide-react';
import { useId, useState } from 'react';
import { formulaCall, type Suggestion, suggest, type VariableSources } from './variable-suggest';

export interface PickableFormula {
  name: string;
  params: string[];
  description?: string | undefined;
}

/**
 * "ƒx" beside a value: pick a variable, data column, secret, generator or formula; the braces are
 * written for the tester [P-11].
 */
export function ValuePicker({
  sources,
  formulas,
  onPick,
  onManage,
}: {
  sources: VariableSources;
  formulas: readonly PickableFormula[];
  /** The expression to insert, without braces. */
  onPick: (expression: string) => void;
  onManage?: (() => void) | undefined;
}) {
  const tx = useTx();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [formula, setFormula] = useState<PickableFormula | null>(null);
  const [args, setArgs] = useState<string[]>([]);
  const listId = useId();
  const values = suggest(sources, query, 200);
  // Inside a formula call variables go by name, without braces.
  const names = suggest(sources, '', 200).filter((s) => s.group !== 'generator');
  const q = query.trim().toLowerCase();
  const found = formulas.filter((f) => f.name.toLowerCase().includes(q));

  const finish = (expression: string) => {
    setOpen(false);
    onPick(expression);
  };
  const choose = (f: PickableFormula) => {
    if (f.params.length === 0) {
      finish(formulaCall(f.name, []));
      return;
    }
    setFormula(f);
    setArgs(f.params.map((p) => names.find((n) => n.insert === p)?.insert ?? ''));
  };
  const row = (key: string, text: string, hint: string, run: () => void) => (
    <li key={key}>
      <button
        type="button"
        className="flex w-full items-center justify-between gap-2 rounded-sm px-2 py-1 text-left text-sm hover:bg-accent focus-visible:bg-accent"
        onClick={run}
      >
        <span className="truncate">{text}</span>
        <span className="shrink-0 text-[13px] text-muted-foreground">{hint}</span>
      </button>
    </li>
  );
  const group = (s: Suggestion) => (s.labelKey ? tx(s.labelKey) : tx(`ui.vars.groups.${s.group}`));

  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) {
          setQuery('');
          setFormula(null);
        }
      }}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={tx('ui.vars.insert')}
          title={tx('ui.vars.insert')}
        >
          <SquareFunction />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="flex w-80 flex-col gap-2 p-2">
        {formula ? (
          <form
            className="flex flex-col gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              e.stopPropagation();
              finish(formulaCall(formula.name, args));
            }}
          >
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-7"
                aria-label={tx('common.back')}
                onClick={() => setFormula(null)}
              >
                <ArrowLeft />
              </Button>
              <h4 className="truncate text-sm font-semibold">{formula.name}</h4>
            </div>
            <p className="text-[13px] text-muted-foreground">{tx('ui.vars.argHint')}</p>
            <datalist id={listId}>
              {names.map((n) => (
                <option key={n.insert} value={n.insert} />
              ))}
            </datalist>
            {formula.params.map((p, i) => (
              <div key={p} className="flex flex-col gap-1 text-[13px]">
                <label htmlFor={`${listId}-${p}`}>{p}</label>
                <Input
                  id={`${listId}-${p}`}
                  list={listId}
                  className="h-8"
                  value={args[i] ?? ''}
                  onChange={(e) => setArgs(args.map((a, j) => (j === i ? e.target.value : a)))}
                />
              </div>
            ))}
            <Button type="submit" size="sm" disabled={args.some((a) => !a.trim())}>
              {tx('ui.vars.insertFormula')}
            </Button>
          </form>
        ) : (
          <>
            <Input
              autoFocus
              className="h-8"
              value={query}
              aria-label={tx('ui.vars.search')}
              placeholder={tx('ui.vars.search')}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div className="max-h-64 overflow-auto">
              {found.length > 0 && (
                <>
                  <h4 className="px-2 py-1 text-[13px] font-semibold">{tx('ui.vars.formulas')}</h4>
                  <ul>
                    {found.map((f) => row(f.name, f.name, f.params.join(', '), () => choose(f)))}
                  </ul>
                </>
              )}
              <h4 className="px-2 py-1 text-[13px] font-semibold">{tx('ui.vars.values')}</h4>
              <ul>
                {values.map((s) => row(s.insert, s.insert, group(s), () => finish(s.insert)))}
              </ul>
            </div>
            {onManage && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setOpen(false);
                  onManage();
                }}
              >
                {tx('ui.vars.manageFormulas')}
              </Button>
            )}
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
