import type { TestCase } from '@kiemi/schema';
import { Button } from '@renderer/components/ui/button';
import type { ActionInfo } from '@renderer/lib/actions';
import { useTx } from '@renderer/lib/tx';
import { Calculator } from 'lucide-react';
import { SchemaForm } from '../editor/schema-form';
import type { CalcLine } from './calc';
import { CalcBuilder } from './calc-builder';
import { OPTIONAL_TARGET, splitCheckSchema } from './check-types';
import { ExpectationField } from './expectation-field';

/** The param "Tính toán" fills, by check. */
const CALC_PARAM: Record<string, string> = {
  assertNumber: 'value',
  assertExpected: 'formula',
  assertVariable: 'value',
};

/** The form of a check being added: the generated one, with plain boxes for what is expected. */
export function CheckForm({
  info,
  params,
  elements,
  observed,
  calc,
  onChange,
}: {
  info: ActionInfo;
  params: Record<string, unknown>;
  elements: TestCase['elements'];
  /** What the pointed element shows. */
  observed?: string | undefined;
  /** "Tính toán" for the expected value, where the check compares one [K-07]. */
  calc?: {
    doc: TestCase;
    environment: Record<string, string>;
    lines: CalcLine[] | undefined;
    onChange: (lines: CalcLine[] | undefined, params: Record<string, unknown>) => void;
  };
  onChange: (params: Record<string, unknown>) => void;
}) {
  const tx = useTx();
  // These compare an element or a value such as a variable: ask for the one in use.
  const hidden = OPTIONAL_TARGET.has(info.type) ? (params.target ? 'actual' : 'target') : null;
  const { plain, rest } = splitCheckSchema(info, new Set(hidden ? [hidden] : []));
  const set = (name: string, v: string) => {
    const next = { ...params };
    if (v === '') delete next[name];
    else next[name] = v;
    onChange(next);
  };
  return (
    <div className="flex flex-col gap-4">
      <SchemaForm
        schema={rest}
        rawParams={info.rawParams}
        value={params}
        elements={elements}
        onChange={onChange}
      />
      {plain.map(({ name, expected }) => (
        <div key={name} className="flex flex-col gap-1.5">
          <ExpectationField
            label={tx(`ui.params.${name}`, undefined, name)}
            value={params[name]}
            onChange={(v) => set(name, v)}
            observed={expected ? observed : undefined}
            sources={expected}
          />
          {calc && name === CALC_PARAM[info.type] && (
            <>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="self-start"
                aria-pressed={!!calc.lines}
                onClick={() =>
                  calc.onChange(
                    calc.lines ? undefined : [{ op: 'start', term: { kind: 'number', text: '' } }],
                    params,
                  )
                }
              >
                <Calculator /> {tx('ui.studio.calc.title')}
              </Button>
              {calc.lines && (
                <CalcBuilder
                  doc={calc.doc}
                  environment={calc.environment}
                  lines={calc.lines}
                  onChange={(lines, value) => {
                    const next = { ...params };
                    if (value === undefined) delete next[name];
                    else next[name] = value;
                    calc.onChange(lines, next);
                  }}
                />
              )}
            </>
          )}
        </div>
      ))}
    </div>
  );
}
