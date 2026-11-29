import type { Step, TestCase } from '@kiemi/schema';
import { Button } from '@renderer/components/ui/button';
import { useTx } from '@renderer/lib/tx';
import { Copy } from 'lucide-react';
import { useMemo } from 'react';
import { toast } from 'sonner';
import { describeTarget, describeValue, SENTENCE_PARAMS } from '../editor/describe';
import { flatten } from '../editor/doc-model';
import type { LogEntry } from '../record/record-log';
import { useRecordStore } from '../record/record-store';

type Tx = ReturnType<typeof useTx>;

/** The step's sentence as plain text, for the log and for copying. */
function stepText(step: Step, elements: TestCase['elements'], tx: Tx): string {
  const vars = Object.fromEntries(
    SENTENCE_PARAMS.map((p) => {
      const value = p === 'action' && !(p in step.params) ? step.action : step.params[p];
      return [
        p,
        p === 'target' ? describeTarget(value, elements, tx) : describeValue(p, value, tx),
      ];
    }),
  );
  return tx(
    `ui.steps.${step.action}.sentence`,
    vars,
    tx('ui.steps.unknown.sentence', { ...vars, action: step.action }),
  );
}

export function logLines(
  log: readonly LogEntry[],
  doc: TestCase,
  tx: Tx,
): { key: string; time: string; text: string; result: string }[] {
  const numbers = new Map(flatten(doc).map((r) => [r.step.id, r.no]));
  return log.map((e, i) => {
    const time = new Date(e.at).toLocaleTimeString('vi-VN', { hour12: false });
    const base = { key: `${i}-${e.at}`, time };
    if (e.type === 'login') {
      return { ...base, text: tx('ui.record.loginSaved', { name: e.name }), result: '' };
    }
    if (!('step' in e)) return { ...base, text: tx(`ui.record.log.${e.type}`), result: '' };
    const no = numbers.get(e.step.id);
    return {
      ...base,
      text: stepText(e.step, doc.elements, tx),
      result:
        e.type === 'drop'
          ? tx('ui.record.log.dropped')
          : no
            ? tx(`ui.record.log.${e.type === 'merge' ? 'merged' : 'added'}`, { no })
            : tx('ui.record.log.removed'),
    };
  });
}

/** "Nhật ký ghi": what Kiemi did with each action, secrets masked [K-06]. */
export function RecordLogPanel({ doc }: { doc: TestCase }) {
  const tx = useTx();
  const log = useRecordStore((s) => s.log);
  const lines = useMemo(() => logLines(log, doc, tx), [log, doc, tx]);

  if (!lines.length) {
    return <p className="p-3 text-sm text-muted-foreground">{tx('ui.record.log.empty')}</p>;
  }
  return (
    <div className="flex flex-col gap-2 p-3">
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => {
          const text = lines
            .map((l) => [l.time, l.text, l.result].filter(Boolean).join(' · '))
            .join('\n');
          void navigator.clipboard
            .writeText(text)
            .then(() => toast.success(tx('ui.record.log.copied')));
        }}
      >
        <Copy /> {tx('ui.record.log.copy')}
      </Button>
      <ol className="text-[13px]">
        {lines.map((l) => (
          <li key={l.key} className="flex gap-2 border-b py-1.5">
            <span className="shrink-0 tabular-nums text-muted-foreground">{l.time}</span>
            <span className="min-w-0 flex-1 break-words">
              {l.text}
              {l.result && <span className="block text-muted-foreground">{l.result}</span>}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
