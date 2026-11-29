import { TabbedPage } from '@renderer/components/tabbed-page';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@renderer/components/ui/select';
import { type ResultsTab, useAppStore } from '@renderer/lib/store';
import { trpc } from '@renderer/lib/trpc';
import { useTx } from '@renderer/lib/tx';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { DashboardScreen } from '../dashboard/dashboard-screen';
import { CompareView } from '../history/compare-dialog';
import { HistoryScreen } from '../history/history-screen';

export const RESULTS_TABS: readonly ResultsTab[] = ['overview', 'history', 'compare'];

/** "Kết quả": overview, run history and run comparison in one page [U-20, S-05, O-10, V-06]. */
export function ResultsScreen() {
  const tx = useTx();
  const tab = useAppStore((s) => s.resultsTab);
  const setTab = useAppStore((s) => s.setResultsTab);
  return (
    <TabbedPage
      testId="results-screen"
      title={tx('ui.nav.results')}
      tabsLabel={tx('ui.results.tabs')}
      tabs={RESULTS_TABS.map((key) => ({ key, label: tx(`ui.results.tab.${key}`) }))}
      value={tab}
      onChange={setTab}
    >
      {tab === 'overview' && <DashboardScreen />}
      {tab === 'history' && <HistoryScreen />}
      {tab === 'compare' && <ComparePane />}
    </TabbedPage>
  );
}

/** Pick any two finished runs; defaults to the latest two. */
function ComparePane() {
  const tx = useTx();
  const projectId = useAppStore((s) => s.projectId) ?? '';
  const runs = useQuery({
    ...trpc.runs.history.queryOptions({ projectId, limit: 100 }),
    enabled: !!projectId,
  });
  const [pickA, setPickA] = useState<string | null>(null);
  const [pickB, setPickB] = useState<string | null>(null);
  const list = (runs.data ?? []).filter((r) => r.status !== 'queued' && r.status !== 'running');
  const a = pickA ?? list[1]?.id ?? null;
  const b = pickB ?? list[0]?.id ?? null;
  const label = (r: (typeof list)[number]) =>
    `${new Date(r.startedAt ?? r.createdAt).toLocaleString('vi-VN')} · ${tx(`ui.run.status.${r.status}`)}`;

  if (!runs.isPending && list.length < 2)
    return (
      <p className="p-8 text-center text-sm text-muted-foreground" data-testid="compare-empty">
        {tx('ui.results.compareNeedTwo')}
      </p>
    );
  const picker = (value: string | null, set: (v: string) => void, name: string) => (
    <Select value={value ?? undefined} onValueChange={set}>
      <SelectTrigger className="w-72" aria-label={name}>
        <SelectValue placeholder={name} />
      </SelectTrigger>
      <SelectContent>
        {list.map((r) => (
          <SelectItem key={r.id} value={r.id}>
            {label(r)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto p-4">
      <div className="flex flex-wrap items-center gap-2">
        {picker(a, setPickA, tx('ui.results.runA'))}
        <span aria-hidden>↔</span>
        {picker(b, setPickB, tx('ui.results.runB'))}
      </div>
      {a && b && a !== b ? (
        <CompareView a={a} b={b} maxHeight="none" />
      ) : (
        <p className="text-sm text-muted-foreground">{tx('ui.results.compareDifferent')}</p>
      )}
    </div>
  );
}
