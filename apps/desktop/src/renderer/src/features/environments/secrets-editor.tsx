import { Button } from '@renderer/components/ui/button';
import { Input } from '@renderer/components/ui/input';
import { errorMessage } from '@renderer/lib/errors';
import { trpcClient } from '@renderer/lib/trpc';
import { useTx } from '@renderer/lib/tx';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

/** Secrets of one environment: names only, values are never read back (S-06, E-08). */
export function SecretsEditor({
  environmentId: id,
  secrets,
  onChanged,
}: {
  environmentId: string;
  secrets: readonly { id: string; name: string }[];
  onChanged: () => unknown;
}) {
  const tx = useTx();
  const [name, setName] = useState('');
  const [value, setValue] = useState('');

  const run = async (change: () => Promise<unknown>) => {
    try {
      await change();
      await onChanged();
      return true;
    } catch (err) {
      toast.error(errorMessage(err, tx));
      return false;
    }
  };

  return (
    <>
      {secrets.map((s) => (
        <div key={s.id} className="flex items-center gap-2">
          <code
            className="w-44 truncate rounded bg-muted px-2 py-1.5 text-xs"
            title={`{{secret.${s.name}}}`}
          >{`{{secret.${s.name}}}`}</code>
          <span className="flex-1 text-sm tracking-widest text-muted-foreground">••••••••</span>
          <Button
            variant="ghost"
            size="icon"
            aria-label={tx('ui.actions.delete')}
            onClick={() =>
              void run(() => trpcClient.environments.removeSecret.mutate({ id, name: s.name }))
            }
          >
            <Trash2 />
          </Button>
        </div>
      ))}
      <form
        className="flex flex-wrap gap-2"
        onSubmit={async (ev) => {
          ev.preventDefault();
          const saved = await run(() =>
            trpcClient.environments.setSecret.mutate({ id, name: name.trim(), value }),
          );
          if (!saved) return;
          toast.success(tx('ui.environments.secretSaved', { name: name.trim() }));
          setName('');
          setValue('');
        }}
      >
        <Input
          className="w-44"
          placeholder={tx('ui.environments.secretName')}
          aria-label={tx('ui.environments.secretName')}
          value={name}
          onChange={(ev) => setName(ev.target.value)}
        />
        <Input
          className="w-44 flex-1"
          type="password"
          autoComplete="new-password"
          placeholder={tx('ui.environments.secretValue')}
          aria-label={tx('ui.environments.secretValue')}
          value={value}
          onChange={(ev) => setValue(ev.target.value)}
        />
        <Button type="submit" variant="outline" disabled={!name.trim() || !value}>
          {tx('common.save')}
        </Button>
      </form>
    </>
  );
}
