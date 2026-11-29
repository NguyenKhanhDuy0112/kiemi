import type { TestCase } from '@kiemi/schema';
import { Button } from '@renderer/components/ui/button';
import { useTx } from '@renderer/lib/tx';
import { ShieldAlert, TriangleAlert } from 'lucide-react';
import { useEditorStore } from '../editor/editor-store';
import { useCurrentEnvironment } from '../environments/current-environment';
import { runsOn } from './missing-values';
import { useMissingValues } from './use-missing-values';

const referenceOf = (v: { kind: string; name: string }) =>
  v.kind === 'variable' ? v.name : `${v.kind}.${v.name}`;

/**
 * Lines under the top bar about the picked environment: protected (red), not allowed for this
 * test, or lacking values the steps ask for [K-06, O-03, W-10].
 */
export function EnvironmentNotices({ doc }: { doc: TestCase }) {
  const tx = useTx();
  const openPanel = useEditorStore((s) => s.openPanel);
  const { current } = useCurrentEnvironment();
  const missing = useMissingValues(doc);
  const warning =
    'flex flex-wrap items-center gap-2 border-b border-warning/40 bg-warning-soft px-3 py-1.5 text-sm text-warning-text';
  return (
    <>
      {current?.protected && (
        <div
          role="alert"
          className="flex items-center gap-2 border-b border-fail bg-fail-soft px-3 py-1.5 text-sm font-medium text-fail-text"
        >
          <ShieldAlert className="size-4 shrink-0" aria-hidden />
          {tx('ui.studio.protectedNotice', { name: current.name })}
        </div>
      )}
      {current && !runsOn(doc, current.name) && (
        <div role="status" className={warning}>
          <TriangleAlert className="size-4 shrink-0" aria-hidden />
          {tx('ui.studio.notForEnvironment', { name: current.name })}
          {doc.environments?.reason ? ` ${doc.environments.reason}` : ''}
        </div>
      )}
      {missing.length > 0 && (
        <div role="status" className={warning} data-testid="missing-values">
          <TriangleAlert className="size-4 shrink-0" aria-hidden />
          <span className="min-w-0 flex-1 truncate">
            {tx('ui.studio.missing', { names: missing.map(referenceOf).join(', ') })}
          </span>
          <Button size="sm" variant="outline" onClick={() => openPanel('variables')}>
            {tx('ui.studio.addMissing')}
          </Button>
        </div>
      )}
    </>
  );
}
