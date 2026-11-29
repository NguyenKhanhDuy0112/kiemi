import type { RunError } from '@kiemi/schema';
import { describeRunError } from '@kiemi/shared';
import { useTx } from '@renderer/lib/tx';
import { cn } from '@renderer/lib/utils';
import { CircleCheck, CircleX } from 'lucide-react';

/** What "Thử ngay" found: passed, or why not, with what the page really shows [K-07]. */
export function TryResult({
  status,
  error,
}: {
  status: 'passed' | 'failed';
  error?: RunError | undefined;
}) {
  const tx = useTx();
  const passed = status === 'passed';
  // The tried step has no number in the test.
  const { step: _step, stepNo: _no, ...details } = error?.details ?? {};
  const text = error ? describeRunError({ ...error, details }, tx).message : undefined;
  const actual = error?.details?.actual;
  const Icon = passed ? CircleCheck : CircleX;
  return (
    <div
      role="status"
      data-testid="try-result"
      className={cn(
        'flex max-h-32 gap-2 overflow-auto rounded-md border px-2 py-1.5 text-[13px]',
        passed ? 'bg-pass-soft text-pass-text' : 'bg-fail-soft text-fail-text',
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="min-w-0 break-words">
        <div className="font-semibold">
          {tx(passed ? 'ui.studio.check.tryPassed' : 'ui.studio.check.tryFailed')}
        </div>
        {text && <div>{text}</div>}
        {actual !== undefined && (
          <div>{tx('ui.studio.check.shows', { value: String(actual) })}</div>
        )}
      </div>
    </div>
  );
}
