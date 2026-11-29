import { Button } from '@renderer/components/ui/button';
import { useTx } from '@renderer/lib/tx';
import { cn } from '@renderer/lib/utils';
import { Loader2, Pause, Play, Square } from 'lucide-react';
import { useRecordStore } from '../record/record-store';

/** Is a recording of this test running (opening the browser, recording or paused)? */
export const useRecordingHere = (testId: string) =>
  useRecordStore((s) => s.testId === testId && s.mode === 'record' && s.recordingId !== null);

/**
 * Takes the place of "Ghi lại" and "Chạy" in the Studio's top bar while recording: state,
 * pause / resume and stop [K-06]. "Thêm kiểm tra" below the steps is the primary action.
 */
export function RecordControls() {
  const tx = useTx();
  const state = useRecordStore((s) => s.state);
  const paused = useRecordStore((s) => s.paused);
  const count = useRecordStore((s) => s.track.recorded.length);
  const download = useRecordStore((s) => s.download);
  const setPaused = useRecordStore((s) => s.setPaused);
  const stop = useRecordStore((s) => s.stop);
  const starting = state === 'starting';

  return (
    <>
      <span
        role="status"
        data-testid="record-status"
        className={cn(
          'flex min-w-0 items-center gap-2 rounded-md border px-2 py-1 text-[13px]',
          paused ? 'border-warning/40 bg-warning-soft text-warning-text' : 'bg-info-soft',
        )}
      >
        {starting ? (
          <Loader2 className="size-3.5 animate-spin text-brand" aria-hidden />
        ) : paused ? (
          <Pause className="size-3.5" aria-hidden />
        ) : (
          <span className="rec-dot size-2.5 shrink-0 rounded-full bg-fail" aria-hidden />
        )}
        <span className="truncate font-medium">
          {starting
            ? download !== null
              ? tx('ui.record.download', { percent: Math.round(download) })
              : tx('ui.record.starting')
            : tx(paused ? 'ui.record.paused' : 'ui.record.live')}
        </span>
        {!starting && (
          <span className="hidden shrink-0 min-[1200px]:inline">
            · {tx('ui.record.newSteps', { count })}
          </span>
        )}
      </span>
      <Button
        variant="outline"
        size="sm"
        disabled={starting}
        onClick={() => void setPaused(!paused)}
      >
        {paused ? <Play /> : <Pause />} {tx(paused ? 'ui.record.resume' : 'ui.record.pause')}
      </Button>
      <Button variant="outline" size="sm" onClick={() => void stop()}>
        <Square className="text-fail-text" /> {tx('ui.record.stop')}
      </Button>
    </>
  );
}
