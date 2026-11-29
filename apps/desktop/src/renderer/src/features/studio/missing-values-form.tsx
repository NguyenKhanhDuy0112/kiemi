import { Button } from '@renderer/components/ui/button';
import { Input } from '@renderer/components/ui/input';
import { errorMessage } from '@renderer/lib/errors';
import { trpc, trpcClient } from '@renderer/lib/trpc';
import { useTx } from '@renderer/lib/tx';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { useEditorStore } from '../editor/editor-store';
import { useCurrentEnvironment } from '../environments/current-environment';
import type { MissingValue } from './missing-values';

/**
 * One line per missing value, filled in on the spot: a secret or `env.` variable goes to the
 * picked environment, a plain variable to the test [K-06].
 */
export function MissingValuesForm({ missing }: { missing: readonly MissingValue[] }) {
  const tx = useTx();
  if (missing.length === 0) return null;
  return (
    <section
      className="flex flex-col gap-2 rounded-md border border-warning/50 bg-warning-soft p-3"
      aria-label={tx('ui.studio.missingTitle')}
    >
      <h3 className="text-sm font-semibold text-warning-text">{tx('ui.studio.missingTitle')}</h3>
      {missing.map((m) => (
        <MissingRow key={`${m.kind}.${m.name}`} value={m} />
      ))}
    </section>
  );
}

function MissingRow({ value: { kind, name } }: { value: MissingValue }) {
  const tx = useTx();
  const qc = useQueryClient();
  const apply = useEditorStore((s) => s.apply);
  const { current } = useCurrentEnvironment();
  const [text, setText] = useState('');
  const label = kind === 'variable' ? name : `${kind}.${name}`;
  const needsEnvironment = kind !== 'variable' && !current;

  const save = async () => {
    if (kind === 'variable') {
      apply((d) => ({ ...d, variables: { ...d.variables, [name]: text } }));
      return;
    }
    if (!current) return;
    const id = current.id;
    try {
      if (kind === 'secret') {
        await trpcClient.environments.setSecret.mutate({ id, name, value: text });
      } else {
        const env = await trpcClient.environments.get.query({ id });
        await trpcClient.environments.setVariables.mutate({
          id,
          variables: { ...env.variables, [name]: text },
        });
      }
      await qc.invalidateQueries({ queryKey: trpc.environments.get.queryKey({ id }) });
      await qc.invalidateQueries({ queryKey: trpc.testCases.effectiveVariables.pathKey() });
    } catch (err) {
      toast.error(errorMessage(err, tx));
    }
  };

  return (
    <form
      className="flex flex-wrap items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (text && !needsEnvironment) void save();
      }}
    >
      <code className="w-32 truncate text-[13px]" title={label}>
        {label}
      </code>
      <Input
        className="h-8 min-w-32 flex-1 bg-background"
        type={kind === 'secret' ? 'password' : 'text'}
        autoComplete={kind === 'secret' ? 'new-password' : 'off'}
        aria-label={tx('ui.studio.valueOf', { name: label })}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <Button type="submit" size="sm" variant="outline" disabled={!text || needsEnvironment}>
        {tx(kind === 'variable' ? 'ui.studio.saveToTest' : 'ui.studio.saveToEnvironment')}
      </Button>
    </form>
  );
}
