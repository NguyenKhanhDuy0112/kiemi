import type { TestCase } from '@kiemi/schema';
import { Button } from '@renderer/components/ui/button';
import { Input } from '@renderer/components/ui/input';
import { errorMessage } from '@renderer/lib/errors';
import { useTx } from '@renderer/lib/tx';
import { Check, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { flatten } from '../editor/doc-model';
import type { OfferedValue } from '../record/offers';
import { useRecordStore } from '../record/record-store';
import { VAR_NAME_RE } from './saved-values';

/**
 * Values read next to recorded actions (price and quantity at "Thêm vào giỏ"): the tester
 * renames and keeps the ones the checks need, or drops them [K-07].
 */
export function OfferedValues({ doc }: { doc: TestCase }) {
  const tx = useTx();
  const offers = useRecordStore((s) => s.offers);
  const numbers = new Map(flatten(doc).map((r) => [r.step.id, r.no]));
  // Newest first: it is the one the tester just did.
  const live = offers.filter((o) => numbers.has(o.stepId)).reverse();
  if (!live.length) return null;
  return (
    <section className="flex flex-col gap-2" aria-label={tx('ui.studio.values.offered')}>
      <h3 className="font-semibold">{tx('ui.studio.values.offered')}</h3>
      <p className="text-[13px] text-muted-foreground">{tx('ui.studio.values.offeredHint')}</p>
      {live.map((o) => (
        <div key={o.stepId} className="rounded-md border">
          <div className="truncate border-b bg-background px-2 py-1 text-[13px] font-medium">
            {tx('ui.studio.values.at', { no: numbers.get(o.stepId) ?? '', key: o.key })}
          </div>
          <ul>
            {o.values.map((v, i) => (
              <OfferedRow key={`${v.name}-${v.text}`} stepId={o.stepId} index={i} value={v} />
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

function OfferedRow({
  stepId,
  index,
  value,
}: {
  stepId: string;
  index: number;
  value: OfferedValue;
}) {
  const tx = useTx();
  const keepValue = useRecordStore((s) => s.keepValue);
  const dropValue = useRecordStore((s) => s.dropValue);
  const [name, setName] = useState(value.name);
  const valid = VAR_NAME_RE.test(name);
  return (
    <li className="flex items-center gap-1.5 border-b px-2 py-1.5 last:border-b-0">
      <div className="min-w-0 flex-1">
        <Input
          className="h-7"
          value={name}
          aria-label={tx('ui.studio.values.name')}
          aria-invalid={!valid}
          onChange={(e) => setName(e.target.value)}
        />
        <div className="truncate text-[13px] text-muted-foreground" title={value.text}>
          {value.label ? `${value.label}: ` : ''}
          {value.text}
        </div>
      </div>
      <Button
        size="sm"
        variant="outline"
        disabled={!valid}
        onClick={() =>
          void keepValue(stepId, index, name).catch((err) => toast.error(errorMessage(err, tx)))
        }
      >
        <Check /> {tx('ui.studio.values.keep')}
      </Button>
      <Button
        size="icon"
        variant="ghost"
        aria-label={tx('ui.record.dismiss')}
        onClick={() => dropValue(stepId, index)}
      >
        <X />
      </Button>
    </li>
  );
}
