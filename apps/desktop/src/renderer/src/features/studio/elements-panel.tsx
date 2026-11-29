import type { TestCase } from '@kiemi/schema';
import { Button } from '@renderer/components/ui/button';
import { Input } from '@renderer/components/ui/input';
import { useAppStore } from '@renderer/lib/store';
import { trpc } from '@renderer/lib/trpc';
import { useTx } from '@renderer/lib/tx';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Trash2 } from 'lucide-react';
import { useContext, useState } from 'react';
import { elementUsages, findStep, flatten } from '../editor/doc-model';
import { useEditorStore } from '../editor/editor-store';
import { AdvancedModeContext } from '../editor/strategies';
import { refFromName } from '../elements/ref-name';
import { StrategyList } from '../elements/strategy-list';
import { plainText } from './action-search';
import { addElement, hasTarget, removeElement, renameElement, setTarget } from './element-edit';

/**
 * "Phần tử" in the work panel: the ones this test uses (where, rename) and the product's library
 * to take from [J-01, J-02, K-06]. Edits go through the editor, so they can be undone.
 */
export function ElementsPanel({ doc, productId }: { doc: TestCase; productId: string | null }) {
  const tx = useTx();
  const projectId = useAppStore((s) => s.projectId) ?? '';
  const setView = useAppStore((s) => s.setView);
  const apply = useEditorStore((s) => s.apply);
  const select = useEditorStore((s) => s.select);
  const selectedId = useEditorStore((s) => s.selectedId);
  const advanced = useContext(AdvancedModeContext);
  const [query, setQuery] = useState('');
  const library = useQuery({
    ...trpc.elements.list.queryOptions({ projectId, ...(productId ? { productId } : {}) }),
    enabled: !!projectId,
  });

  const rows = flatten(doc);
  const selected = selectedId ? findStep(doc, selectedId) : undefined;
  const targetStep = selected && hasTarget(selected) ? selected : undefined;
  const targetNo = rows.find((r) => r.step.id === targetStep?.id)?.no;
  const found = (library.data ?? []).filter((e) => plainText(e.name).includes(plainText(query)));
  const own = Object.entries(doc.elements);

  return (
    <div className="flex flex-col gap-4 p-3">
      <section className="flex flex-col gap-2" aria-label={tx('ui.elements.inTest')}>
        <h3 className="text-sm font-semibold">{tx('ui.elements.inTest')}</h3>
        {own.length === 0 && (
          <p className="text-sm text-muted-foreground">{tx('ui.elements.emptyText')}</p>
        )}
        <ul className="flex flex-col divide-y rounded-md border bg-background empty:hidden">
          {own.map(([ref, el]) => {
            const used = elementUsages(doc, ref);
            return (
              <li key={ref} className="flex flex-col gap-1 p-2">
                <div className="flex items-center gap-1">
                  <Input
                    key={el.name}
                    className="h-8 flex-1"
                    defaultValue={el.name}
                    aria-label={tx('ui.params.name')}
                    onBlur={(e) => apply((d) => renameElement(d, ref, e.target.value))}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    aria-label={tx('ui.actions.delete')}
                    disabled={used.length > 0}
                    title={used.length > 0 ? tx('ui.elements.cannotDelete') : undefined}
                    onClick={() => apply((d) => removeElement(d, ref))}
                  >
                    <Trash2 />
                  </Button>
                </div>
                <p className="flex flex-wrap items-center gap-x-1.5 text-[13px] text-muted-foreground">
                  {used.length === 0 ? tx('ui.elements.unused') : `${tx('ui.elements.usedIn')}:`}
                  {used.map((no) => (
                    <button
                      key={no}
                      type="button"
                      className="text-brand underline"
                      onClick={() => select(rows.find((r) => r.no === no)?.step.id ?? null)}
                    >
                      {tx('ui.elements.step', { no })}
                    </button>
                  ))}
                </p>
                {advanced && <StrategyList strategies={el.strategies} />}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="flex flex-col gap-2" aria-label={tx('ui.elements.inProject')}>
        <h3 className="text-sm font-semibold">{tx('ui.elements.inProject')}</h3>
        {(library.data?.length ?? 0) > 0 && (
          <Input
            value={query}
            aria-label={tx('ui.studio.searchElements')}
            placeholder={tx('ui.studio.searchElements')}
            onChange={(e) => setQuery(e.target.value)}
          />
        )}
        {library.data?.length === 0 && (
          <p className="text-sm text-muted-foreground">{tx('ui.studio.noLibrary')}</p>
        )}
        <ul className="flex flex-col divide-y rounded-md border bg-background empty:hidden">
          {found.map((el) => {
            const add = () => {
              const ref = refFromName(el.name, new Set(Object.keys(doc.elements)));
              return { ref, locator: { ...el.locator, name: el.name } };
            };
            return (
              <li key={el.id} className="flex items-center gap-2 py-1 pr-1 pl-2">
                <span className="min-w-0 flex-1 truncate text-sm" title={el.name}>
                  {el.name}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    const { ref, locator } = add();
                    apply((d) => {
                      const next = addElement(d, ref, locator);
                      return targetStep ? setTarget(next, targetStep.id, ref) : next;
                    });
                  }}
                >
                  {targetStep && targetNo
                    ? tx('ui.studio.useForStep', { no: targetNo })
                    : tx('ui.elements.copyToTest')}
                </Button>
              </li>
            );
          })}
        </ul>
        <Button
          variant="outline"
          size="sm"
          className="self-start"
          onClick={() => setView('elements')}
        >
          <ExternalLink /> {tx('ui.studio.openLibrary')}
        </Button>
      </section>
    </div>
  );
}
