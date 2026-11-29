import { useTx } from '@renderer/lib/tx';

/** The row a recording waits on: the next action in the browser fills it [U-27]. */
export function PendingStep() {
  const tx = useTx();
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
