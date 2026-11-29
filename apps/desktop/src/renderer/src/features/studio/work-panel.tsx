import type { TestCase } from '@kiemi/schema';
import { Button } from '@renderer/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@renderer/components/ui/dropdown-menu';
import { useTx } from '@renderer/lib/tx';
import { cn } from '@renderer/lib/utils';
import {
  BookmarkCheck,
  ChevronDown,
  ClipboardList,
  Crosshair,
  Database,
  FlaskConical,
  Globe,
  History,
  ListChecks,
  Monitor,
  ScrollText,
  ShieldCheck,
  Sigma,
  Sparkles,
  SquarePen,
  Table2,
  TriangleAlert,
  Variable,
  Wrench,
} from 'lucide-react';
import { useState } from 'react';
import { ChatPanel } from '../ai/chat-panel';
import { type StudioPanel, useEditorStore } from '../editor/editor-store';
import { DataTab, EnvironmentsTab, SessionsTab } from '../editor/editor-tabs';
import { HistoryDialog } from '../editor/history-dialog';
import { PropsPanel } from '../editor/props-panel';
import { QualityPanel, useLintWarnings } from '../editor/quality-panel';
import { FormsEditor } from '../forms/forms-editor';
import { type EditorDialog, EditorDialogs } from '../record/editor-dialogs';
import { AddStepPanel } from './add-step-panel';
import { ElementsPanel } from './elements-panel';
import { FormulasPanel } from './formulas-panel';
import { RecordCheckPanel } from './record-check-panel';
import { useRecordingHere } from './record-controls';
import { RecordLogPanel } from './record-log-panel';
import { RecordNotices } from './record-notices';
import { ValuesPanel } from './values-panel';
import { VariablesPanel } from './variables-panel';

const PANELS = [
  { panel: 'step', icon: SquarePen, title: 'ui.studio.panels.step' },
  { panel: 'data', icon: Database, title: 'ui.editor.tabs.data' },
  { panel: 'values', icon: BookmarkCheck, title: 'ui.studio.values.title' },
  { panel: 'variables', icon: Variable, title: 'ui.studio.panels.variables' },
  { panel: 'formulas', icon: Sigma, title: 'ui.formulas.title' },
  { panel: 'forms', icon: ClipboardList, title: 'ui.forms.title' },
  { panel: 'elements', icon: Crosshair, title: 'ui.elements.title' },
  { panel: 'sessions', icon: Monitor, title: 'ui.editor.tabs.sessions' },
  { panel: 'environments', icon: Globe, title: 'ui.editor.tabs.environments' },
  { panel: 'recordLog', icon: ScrollText, title: 'ui.record.log.title' },
  { panel: 'assistant', icon: Sparkles, title: 'ui.ai.chat.title' },
  { panel: 'quality', icon: ListChecks, title: 'ui.lint.title' },
] as const satisfies readonly { panel: StudioPanel; icon: unknown; title: string }[];

/** Panels opened from the bottom of the step list, not from the menu. */
const ADD_TITLES = { add: 'ui.editor.addStep', addCheck: 'ui.studio.add.check' } as const;

/**
 * The one work panel beside the steps: it shows one thing at a time, and the "Công cụ" menu holds
 * everything else about the test [K-06, U-23].
 */
export function WorkPanel({
  testId,
  doc,
  focusParam,
  beforeCreate,
  onRunFrom,
  productId,
  environment,
}: {
  testId: string;
  doc: TestCase;
  focusParam: string | null;
  beforeCreate: () => Promise<void>;
  onRunFrom: (stepId: string) => void;
  productId: string | null;
  environment: Record<string, string>;
}) {
  const tx = useTx();
  const panel = useEditorStore((s) => s.panel);
  const openPanel = useEditorStore((s) => s.openPanel);
  const selectedId = useEditorStore((s) => s.selectedId);
  const warnings = useLintWarnings(doc);
  const recording = useRecordingHere(testId);
  const [history, setHistory] = useState(false);
  const [dialog, setDialog] = useState<EditorDialog | null>(null);
  const title = tx(
    panel === 'add' || panel === 'addCheck'
      ? ADD_TITLES[panel]
      : (PANELS.find((p) => p.panel === panel)?.title ?? PANELS[0].title),
  );

  return (
    <aside
      className={cn(
        'panel-enter flex shrink-0 flex-col border-l bg-panel',
        // Data grids need the room; other contents stay narrow [U-26].
        panel === 'data' || panel === 'forms'
          ? 'w-[min(720px,62%)]'
          : 'w-[360px] min-[1200px]:w-[430px] min-[1440px]:w-[470px]',
      )}
      aria-label={tx('ui.studio.workPanel')}
    >
      <div className="flex h-11 shrink-0 items-center gap-2 border-b px-3">
        <h2 className="min-w-0 flex-1 truncate text-[15px] font-semibold">{title}</h2>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" data-testid="studio-tools">
              <Wrench /> {tx('ui.studio.tools')}
              {warnings.length > 0 && (
                <span className="flex items-center gap-0.5 text-warning-text">
                  <TriangleAlert className="text-warning" />
                  {warnings.length}
                </span>
              )}
              <ChevronDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            {PANELS.map((p) => (
              <DropdownMenuItem
                key={p.panel}
                aria-current={p.panel === panel || undefined}
                className={cn(p.panel === panel && 'bg-accent')}
                onSelect={() => openPanel(p.panel)}
              >
                {p.panel === 'quality' && warnings.length === 0 ? <ShieldCheck /> : <p.icon />}
                <span className="flex-1">{tx(p.title)}</span>
                {p.panel === 'quality' && warnings.length > 0 && (
                  <span className="text-warning-text">{warnings.length}</span>
                )}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuLabel>{tx('ui.studio.thisTest')}</DropdownMenuLabel>
            <DropdownMenuItem data-testid="history-button" onSelect={() => setHistory(true)}>
              <History /> {tx('ui.history2.title')}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setDialog('data')}>
              <Table2 /> {tx('ui.toData.menu')}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setDialog('variants')}>
              <FlaskConical /> {tx('ui.variants.menu')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <RecordNotices testId={testId} />
      <div className="min-h-0 flex-1 overflow-auto">
        {panel === 'step' && (
          <PropsPanel key={selectedId ?? 'none'} focusParam={focusParam} onRunFrom={onRunFrom} />
        )}
        {panel === 'addCheck' && recording ? (
          <RecordCheckPanel testId={testId} environment={environment} />
        ) : (
          (panel === 'add' || panel === 'addCheck') && (
            <AddStepPanel key={panel} checksOnly={panel === 'addCheck'} />
          )
        )}
        {panel === 'data' && <DataTab />}
        {panel === 'values' && <ValuesPanel testId={testId} doc={doc} />}
        {panel === 'variables' && <VariablesPanel />}
        {panel === 'formulas' && (
          <FormulasPanel testId={testId} doc={doc} environment={environment} />
        )}
        {panel === 'elements' && <ElementsPanel doc={doc} productId={productId} />}
        {panel === 'forms' && (
          <div className="p-3">
            <FormsEditor />
          </div>
        )}
        {panel === 'assistant' && (
          <div className="flex h-full min-h-0 flex-col">
            <ChatPanel embedded />
          </div>
        )}
        {panel === 'sessions' && <SessionsTab />}
        {panel === 'environments' && <EnvironmentsTab />}
        {panel === 'recordLog' && <RecordLogPanel doc={doc} />}
        {panel === 'quality' && <QualityPanel warnings={warnings} />}
      </div>
      <HistoryDialog testId={testId} doc={doc} open={history} onOpenChange={setHistory} />
      <EditorDialogs
        testId={testId}
        doc={doc}
        beforeCreate={beforeCreate}
        dialog={dialog}
        onClose={() => setDialog(null)}
      />
    </aside>
  );
}
