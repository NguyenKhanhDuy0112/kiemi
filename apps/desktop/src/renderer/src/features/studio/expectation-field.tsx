import { Button } from '@renderer/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@renderer/components/ui/dropdown-menu';
import { Label } from '@renderer/components/ui/label';
import { useTx } from '@renderer/lib/tx';
import { ChevronDown, Eye, Table2, Variable } from 'lucide-react';
import { useContext, useId } from 'react';
import { VariableInput, VariableSourcesContext } from '../editor/variable-input';
import type { VariableSources } from '../editor/variable-suggest';

/** The names a tester can take an expectation from, grouped as they are shown. */
export function variableChoices(sources: VariableSources) {
  const groups = [
    { group: 'saved', names: sources.saved },
    { group: 'test', names: sources.test },
    { group: 'environment', names: sources.environment.map((n) => `env.${n}`) },
    { group: 'secret', names: sources.secret.map((n) => `secret.${n}`) },
  ];
  return {
    variables: groups.filter((g) => g.names.length > 0),
    columns: sources.data.map((n) => `row.${n}`),
  };
}

/**
 * One expected value: typed, or taken from what the page shows, a variable, a secret or a data
 * column; formulas come from the ƒx button of the box [K-07, P-11].
 */
export function ExpectationField({
  label,
  value,
  onChange,
  observed,
  sources: showSources = true,
}: {
  label: string;
  value: unknown;
  onChange: (v: string) => void;
  observed?: string | undefined;
  /** Off for helper values such as a tolerance. */
  sources?: boolean;
}) {
  const tx = useTx();
  const id = useId();
  const { variables, columns } = variableChoices(useContext(VariableSourcesContext));
  const take = (name: string) => onChange(`{{${name}}}`);
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <VariableInput
        id={id}
        value={value === undefined || value === null ? '' : String(value)}
        onChange={onChange}
      />
      {showSources && (
        <div className="flex flex-wrap gap-1">
          {observed !== undefined && (
            <Button type="button" size="sm" variant="outline" onClick={() => onChange(observed)}>
              <Eye /> {tx('ui.studio.check.observed')}
            </Button>
          )}
          {variables.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" size="sm" variant="outline">
                  <Variable /> {tx('ui.studio.check.fromVariable')} <ChevronDown />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="max-h-64 overflow-auto">
                {variables.map((g, i) => (
                  <div key={g.group}>
                    {i > 0 && <DropdownMenuSeparator />}
                    <DropdownMenuLabel>{tx(`ui.vars.groups.${g.group}`)}</DropdownMenuLabel>
                    {g.names.map((name) => (
                      <DropdownMenuItem key={name} onSelect={() => take(name)}>
                        {name}
                      </DropdownMenuItem>
                    ))}
                  </div>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          {columns.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" size="sm" variant="outline">
                  <Table2 /> {tx('ui.studio.check.fromColumn')} <ChevronDown />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="max-h-64 overflow-auto">
                {columns.map((name) => (
                  <DropdownMenuItem key={name} onSelect={() => take(name)}>
                    {name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      )}
    </div>
  );
}
