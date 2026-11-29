import { describeRunError } from '@kiemi/shared';
import { ProgressLine } from '@renderer/components/progress-line';
import { Button } from '@renderer/components/ui/button';
import { useAppStore } from '@renderer/lib/store';
import { useTx } from '@renderer/lib/tx';
import { cn } from '@renderer/lib/utils';
import { CircleAlert, Pause, Play, RotateCcw, StepForward, Wrench, X } from 'lucide-react';
import { useState } from 'react';
import { useRunStore } from '../run/run-store';
import { StatusIcon } from '../run/step-status';
import { runSummary } from './run-summary';

/**
 * The run of the open test, followed without leaving the Studio: progress, pause and the choices
 * on a failed step; the full result and the fix panels stay on the Run screen [K-06, S-03].
 */
export function StudioRunBar({ testId }: { testId: string }) {
  const tx = useTx();
  const openRun = useAppStore((s) => s.openRun);
  const runId = useRunStore((s) => s.latestByTest[testId]);
  const run = useRunStore((s) => (runId ? s.runs[runId] : undefined));
  const control = useRunStore((s) => s.control);
  const decide = useRunStore((s) => s.decide);
  const [dismissed, setDismissed] = useState<string | null>(null);
  if (!runId || !run || dismissed === runId) return null;

  const s = runSummary(run, testId);
  const finished = ['passed', 'failed', 'cancelled', 'error'].includes(s.phase);
  const failure = run.paused?.error ?? (finished ? run.error : undefined);
  const text = () => {
    switch (s.phase) {
      case 'downloading':
        return tx('ui.run.downloading', { percent: Math.round(run.downloadPercent ?? 0) });
      case 'running':
        return tx('ui.run.progress', { step: s.step, total: s.total });
      case 'stopping':
        return tx('ui.run.stopping');
      case 'paused':
        return tx('ui.run.pausedAt', { step: run.paused?.stepNo ?? '' });
      case 'failedStep':
        return tx('ui.run.failedAt', { step: run.paused?.stepNo ?? '' });
      case 'preparing':
        return tx('ui.run.preparing');
      default:
        return tx(`ui.run.status.${s.phase}`);
    }
  };
  const action = (label: string, Icon: typeof Play, onClick: () => void, key: string = label) => (
    <Button key={key} size="sm" variant="outline" onClick={onClick}>
      <Icon /> {label}
    </Button>
  );

  return (
    <>
      <div
        role="status"
        aria-live="polite"
        data-testid="studio-run-bar"
        data-phase={s.phase}
        className={cn(
          'flex flex-wrap items-center gap-2 border-b bg-info-soft px-3 py-1.5 text-sm',
          s.phase === 'passed' && 'bg-pass-soft',
          (s.phase === 'failed' || s.phase === 'error' || s.phase === 'failedStep') &&
            'bg-fail-soft',
          s.phase === 'paused' && 'bg-warning-soft',
        )}
      >
        {s.phase === 'passed' && <StatusIcon status="passed" />}
        {s.phase === 'cancelled' && <StatusIcon status="skipped" />}
        {(s.phase === 'failed' || s.phase === 'error') && <StatusIcon status="failed" />}
        {s.phase === 'failedStep' && <CircleAlert className="size-4 shrink-0 text-fail-text" />}
        {s.phase === 'paused' && <Pause className="size-4 shrink-0 text-warning-text" />}
        {!finished && !run.paused && <StatusIcon status="running" />}
        <span className="min-w-40 flex-1">
          {text()}
          {finished && s.rows > 1 && (
            <> · {tx('ui.run.summary', { passed: s.passedRows, total: s.rows })}</>
          )}
          {failure && <span className="font-medium"> {describeRunError(failure, tx).message}</span>}
        </span>
        {s.phase === 'running' &&
          action(tx('ui.run.pause'), Pause, () => void control(runId, 'pause'))}
        {s.phase === 'paused' && (
          <>
            {action(tx('ui.run.resume'), Play, () => void control(runId, 'resume'))}
            {action(tx('ui.run.step'), StepForward, () => void control(runId, 'step'))}
          </>
        )}
        {s.phase === 'failedStep' && (
          <>
            {action(tx('ui.run.retryStep'), RotateCcw, () => void decide(runId, 'retry'))}
            {action(tx('ui.run.continueAfter'), Play, () => void decide(runId, 'continue'))}
            {action(tx('ui.run.skipStep'), StepForward, () => void decide(runId, 'skip'))}
            {action(tx('ui.studio.fixStep'), Wrench, () => openRun(runId))}
          </>
        )}
        <Button size="sm" variant="ghost" onClick={() => openRun(runId)}>
          {tx('ui.studio.openResult')}
        </Button>
        {finished && (
          <Button
            variant="ghost"
            size="icon"
            className="size-7"
            aria-label={tx('ui.actions.close')}
            onClick={() => setDismissed(runId)}
          >
            <X />
          </Button>
        )}
      </div>
      {!finished && s.total > 0 && (
        <ProgressLine value={s.done} max={s.total} label={tx('ui.run.progressLabel')} />
      )}
    </>
  );
}
