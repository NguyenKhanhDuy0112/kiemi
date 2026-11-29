import type { TestCase } from '@kiemi/schema';
import type { ActionInfo } from '@renderer/lib/actions';
import { useTx } from '@renderer/lib/tx';
import { SchemaForm } from '../editor/schema-form';
import { splitCheckSchema } from './check-types';
import { ExpectationField } from './expectation-field';

/** The form of a check being added: the generated one, with plain boxes for what is expected. */
export function CheckForm({
  info,
  params,
  elements,
  observed,
  onChange,
}: {
  info: ActionInfo;
  params: Record<string, unknown>;
  elements: TestCase['elements'];
  /** What the pointed element shows. */
  observed?: string | undefined;
  onChange: (params: Record<string, unknown>) => void;
}) {
  const tx = useTx();
  const { plain, rest } = splitCheckSchema(info);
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
        <ExpectationField
          key={name}
          label={tx(`ui.params.${name}`, undefined, name)}
          value={params[name]}
          onChange={(v) => set(name, v)}
          observed={expected ? observed : undefined}
          sources={expected}
        />
      ))}
    </div>
  );
}
