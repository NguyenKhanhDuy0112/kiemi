import { useTx } from '@renderer/lib/tx';
import { ClipboardList } from 'lucide-react';
import { FormsEditor } from './forms-editor';

/** "Biểu mẫu": the field specification of each form of the project [R-01]. */
export function FormsScreen() {
  const tx = useTx();
  return (
    <div
      className="flex min-h-0 flex-1 flex-col gap-4 overflow-auto p-4"
      data-testid="forms-screen"
    >
      <header>
        <h1 className="flex items-center gap-2 text-lg font-semibold">
          <ClipboardList className="size-5 text-muted-foreground" aria-hidden />
          {tx('ui.forms.title')}
        </h1>
        <p className="text-sm text-muted-foreground">{tx('ui.forms.hint')}</p>
      </header>
      <FormsEditor />
    </div>
  );
}
