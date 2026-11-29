import { useAppStore } from '@renderer/lib/store';
import { useTx } from '@renderer/lib/tx';
import { cn } from '@renderer/lib/utils';
import { ElementsScreen } from '../elements/elements-screen';
import { FormsScreen } from '../forms/forms-screen';
import { FormulasScreen } from '../formulas/formulas-screen';
import { LIBRARY_TABS, type LibraryTab } from './library-tabs';
import { PopupsTab } from './popups-tab';
import { SharedStepsTab } from './shared-steps-tab';

/** "Thư viện": every reusable resource of the project in one place, one tab per kind [U-20]. */
export function LibraryScreen() {
  const tx = useTx();
  const tab: LibraryTab = useAppStore((s) => s.libraryTab);
  const setTab = useAppStore((s) => s.setLibraryTab);
  return (
    <div className="flex min-h-0 flex-1 flex-col" data-testid="library-screen">
      <header className="flex h-12 shrink-0 items-center gap-4 border-b px-4">
        <h1 className="sr-only">{tx('ui.library.pageTitle')}</h1>
        <div role="tablist" aria-label={tx('ui.library.tabs')} className="flex gap-1">
          {LIBRARY_TABS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={cn(
                'h-8 rounded-md px-3 text-sm hover:bg-accent/60',
                tab === t && 'bg-accent font-semibold',
              )}
            >
              {tx(`ui.library.tab.${t}`)}
            </button>
          ))}
        </div>
      </header>
      <div role="tabpanel" className="flex min-h-0 flex-1 flex-col">
        {tab === 'elements' && <ElementsScreen />}
        {tab === 'steps' && <SharedStepsTab />}
        {tab === 'popups' && <PopupsTab />}
        {tab === 'formulas' && <FormulasScreen />}
        {tab === 'forms' && <FormsScreen />}
      </div>
    </div>
  );
}
