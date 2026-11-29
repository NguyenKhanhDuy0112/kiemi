import { useTx } from '@renderer/lib/tx';
import { Pause } from 'lucide-react';

/** The row a recording waits on: the next action in the browser fills it [U-27]. */
export function PendingStep({ paused = false }: { paused?: boolean }) {
  const tx = useTx();
  if (paused) {
    return (
      <li
        className="flex min-h-9 items-center gap-3 border-b bg-warning-soft px-3 text-[13px] text-warning-text"
        data-testid="paused-step"
      >
        <Pause className="size-4 shrink-0" aria-hidden />
        {tx('ui.record.pausedHint')}
      </li>
    );
  }
  return (
    <li
      className="flex min-h-9 items-center gap-3 border-b px-3"
      aria-label={tx('ui.record.waiting')}
      data-testid="pending-step"
    >
      <span className="step-skeleton size-4 shrink-0 rounded-full" aria-hidden />
      <span className="step-skeleton h-3 w-2/5 rounded" aria-hidden />
    </li>
  );
}
