import { TabbedPage } from '@renderer/components/tabbed-page';
import { type PlanningTab, useAppStore } from '@renderer/lib/store';
import { useTx } from '@renderer/lib/tx';
import { ManualScreen } from '../manual/manual-screen';
import { PlansScreen } from '../plans/plans-screen';
import { CoverageScreen } from '../test-coverage/coverage-screen';

export const PLANNING_TABS: readonly PlanningTab[] = ['plans', 'manual', 'coverage'];

/** "Kế hoạch": test plans, manual cases and coverage in one page [U-20, T-02, T-03, CV-01]. */
export function PlanningScreen() {
  const tx = useTx();
  const tab = useAppStore((s) => s.planningTab);
  const setTab = useAppStore((s) => s.setPlanningTab);
  return (
    <TabbedPage
      testId="planning-screen"
      title={tx('ui.nav.planning')}
      tabsLabel={tx('ui.planning.tabs')}
      tabs={PLANNING_TABS.map((key) => ({ key, label: tx(`ui.planning.tab.${key}`) }))}
      value={tab}
      onChange={setTab}
    >
      {tab === 'plans' && <PlansScreen />}
      {tab === 'manual' && <ManualScreen />}
      {tab === 'coverage' && <CoverageScreen />}
    </TabbedPage>
  );
}
