import { Button } from '@renderer/components/ui/button';
import { SidebarTrigger } from '@renderer/components/ui/sidebar';
import { CurrentEnvironmentBadge } from '@renderer/features/environments/environment-badge';
import { UpdateNotice } from '@renderer/features/update/update-notice';
import { useAppStore } from '@renderer/lib/store';
import { useTx } from '@renderer/lib/tx';
import { MessageSquare, PanelRight } from 'lucide-react';

/**
 * Window top bar: where you are, the environment of the next run and window-level tools.
 * Nothing here is a primary button: each screen has at most one, its own [U-23].
 */
export function TopBar() {
  const tx = useTx();
  const view = useAppStore((s) => s.view);
  const openRunId = useAppStore((s) => s.openRunId);
  const projectId = useAppStore((s) => s.projectId);
  const toggleDetail = useAppStore((s) => s.toggleDetail);
  const aiOpen = useAppStore((s) => s.aiOpen);
  const setAiOpen = useAppStore((s) => s.setAiOpen);

  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b px-2">
      <SidebarTrigger />
      <h1 className="min-w-0 truncate text-base font-semibold">{tx(`ui.nav.${view}`)}</h1>
      <span className="ml-auto" />
      {projectId && !openRunId && <CurrentEnvironmentBadge />}
      <UpdateNotice />
      {projectId && (
        <Button
          variant="ghost"
          size="icon"
          aria-label={tx('ui.ai.chat.open')}
          aria-pressed={aiOpen}
          data-testid="ai-toggle"
          onClick={() => setAiOpen(!aiOpen)}
        >
          <MessageSquare />
        </Button>
      )}
      {view === 'tests' && !openRunId && (
        <Button
          variant="ghost"
          size="icon"
          aria-label={tx('ui.nav.toggleDetail')}
          onClick={toggleDetail}
        >
          <PanelRight />
        </Button>
      )}
    </header>
  );
}
