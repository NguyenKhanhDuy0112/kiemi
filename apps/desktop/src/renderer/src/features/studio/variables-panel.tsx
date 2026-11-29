import type { TestCase } from '@kiemi/schema';
import { trpc } from '@renderer/lib/trpc';
import { useTx } from '@renderer/lib/tx';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { KeyRound } from 'lucide-react';
import { useEditorStore } from '../editor/editor-store';
import { VariablesTab } from '../editor/editor-tabs';
import { EffectiveVariables } from '../editor/effective-variables';
import { useCurrentEnvironment } from '../environments/current-environment';
import { SecretsEditor } from '../environments/secrets-editor';
import { MissingValuesForm } from './missing-values-form';
import { useMissingValues } from './use-missing-values';

/** Secrets of the environment picked on the top bar, added without leaving the Studio. */
function CurrentSecrets() {
  const tx = useTx();
  const qc = useQueryClient();
  const { current } = useCurrentEnvironment();
  const id = current?.id ?? '';
  const env = useQuery({ ...trpc.environments.get.queryOptions({ id }), enabled: !!id });
  return (
    <section className="flex flex-col gap-2" aria-label={tx('ui.environments.secrets')}>
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <KeyRound className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <span className="truncate">
          {current
            ? tx('ui.studio.secretsOf', { name: current.name })
            : tx('ui.environments.secrets')}
        </span>
      </h3>
      <p className="text-[13px] text-muted-foreground">
        {current ? tx('ui.environments.secretsHint') : tx('ui.studio.secretsNeedEnvironment')}
      </p>
      {env.data && (
        <SecretsEditor
          key={id}
          environmentId={id}
          secrets={env.data.secrets}
          onChanged={() =>
            qc.invalidateQueries({ queryKey: trpc.environments.get.queryKey({ id }) })
          }
        />
      )}
    </section>
  );
}

function Missing({ doc }: { doc: TestCase }) {
  return <MissingValuesForm missing={useMissingValues(doc)} />;
}

/** "Biến và bí mật" in the work panel: of the test, of the environment, then what wins [K-06]. */
export function VariablesPanel() {
  const doc = useEditorStore((s) => s.doc);
  if (!doc) return null;
  return (
    <div className="flex flex-col gap-4 p-3">
      <Missing doc={doc} />
      <VariablesTab />
      <CurrentSecrets />
      <EffectiveVariables testCaseId={doc.id} />
    </div>
  );
}
