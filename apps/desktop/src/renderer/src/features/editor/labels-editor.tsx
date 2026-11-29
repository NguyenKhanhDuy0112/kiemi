import { Input } from '@renderer/components/ui/input';
import { useTx } from '@renderer/lib/tx';
import { X } from 'lucide-react';
import { useState } from 'react';
import { useEditorStore } from './editor-store';
import { parseLabels } from './labels';

/** The open test's labels: chips you can remove and a box to add more [K-06]. */
export function LabelsEditor() {
  const tx = useTx();
  const tags = useEditorStore((s) => s.doc?.tags ?? []);
  const [text, setText] = useState('');
  const setTags = (next: string[]) =>
    useEditorStore.getState().apply((d) => ({ ...d, tags: next }));
  const add = () => {
    const more = parseLabels(text, tags);
    setText('');
    if (more.length > 0) setTags([...tags, ...more]);
  };
  return (
    <section className="flex flex-col gap-2" data-testid="labels-editor">
      <h3 className="text-sm font-semibold">{tx('ui.history2.labels.title')}</h3>
      <p className="text-xs text-muted-foreground">{tx('ui.history2.labels.hint')}</p>
      {tags.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <li
              key={tag}
              className="flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-sm"
            >
              {tag}
              <button
                type="button"
                className="rounded-full p-0.5 hover:bg-accent"
                aria-label={tx('ui.history2.labels.remove', { tag })}
                onClick={() => setTags(tags.filter((t) => t !== tag))}
              >
                <X className="size-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Input
        aria-label={tx('ui.history2.labels.add')}
        placeholder={tx('ui.history2.labels.add')}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={add}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            add();
          }
        }}
      />
    </section>
  );
}
