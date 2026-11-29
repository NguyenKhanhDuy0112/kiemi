import {
  DndContext,
  type DragEndEvent,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { Badge } from '@renderer/components/ui/badge';
import { ContextMenu, ContextMenuTrigger } from '@renderer/components/ui/context-menu';
import { Input } from '@renderer/components/ui/input';
import { useTx } from '@renderer/lib/tx';
import { cn } from '@renderer/lib/utils';
import { Boxes, ChevronDown, ChevronRight, FileText, Folder } from 'lucide-react';
import { type KeyboardEvent, useEffect, useRef, useState } from 'react';
import { AddMenu } from './add-menu';
import { type MenuEntry, RowContextMenu, RowMoreMenu } from './row-menu';
import { canDrop, type TreeFolder, type TreeRow } from './tree-rows';

const STATUS_TONE: Record<string, string> = {
  passed: 'text-pass-text',
  failed: 'text-fail-text',
  error: 'text-fail-text',
};

export interface DragRef {
  kind: 'folder' | 'test';
  id: string;
}
export interface DropRef {
  kind: 'product' | 'folder';
  id: string;
  productId: string;
}

interface Props {
  rows: TreeRow[];
  folders: readonly TreeFolder[];
  selectedKey: string | null;
  renamingKey: string | null;
  onSelect(key: string): void;
  onToggle(id: string): void;
  onOpenTest(id: string): void;
  onNewTest(row: Extract<TreeRow, { kind: 'product' | 'folder' }>): void;
  onNewFolder(row: Extract<TreeRow, { kind: 'product' | 'folder' }>): void;
  onRename(row: TreeRow, name: string): void;
  onCancelRename(): void;
  onStartRename(row: TreeRow): void;
  menuFor(row: TreeRow): MenuEntry[];
  onMove(drag: DragRef, target: DropRef): void;
}

const keyOf = (r: TreeRow) => `${r.kind}:${r.id}`;

/** Test table: Tên · Bước · Lần chạy cuối · Kết quả, with right-click, drag & drop and in-place rename [U-21]. */
export function TestTable(p: Props) {
  const tx = useTx();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const [dragging, setDragging] = useState<TreeRow | null>(null);

  const onDragEnd = (e: DragEndEvent) => {
    setDragging(null);
    const drag = e.active.data.current as DragRef | undefined;
    const target = e.over?.data.current as DropRef | undefined;
    if (!drag || !target || (drag.kind === target.kind && drag.id === target.id)) return;
    if (canDrop(p.folders, drag, target)) p.onMove(drag, target);
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={(e) => setDragging(p.rows.find((r) => keyOf(r) === e.active.id) ?? null)}
      onDragCancel={() => setDragging(null)}
      onDragEnd={onDragEnd}
    >
      <table className="w-full table-fixed border-collapse text-sm" aria-label={tx('ui.nav.tests')}>
        <thead className="sticky top-0 z-10 bg-background">
          <tr className="border-b text-left text-xs font-medium text-muted-foreground">
            <th className="px-2 py-1.5 font-medium">{tx('ui.tree.col.name')}</th>
            <th className="w-16 px-2 py-1.5 font-medium">{tx('ui.tree.col.steps')}</th>
            <th className="w-40 px-2 py-1.5 font-medium">{tx('ui.tree.col.lastRun')}</th>
            <th className="w-28 px-2 py-1.5 font-medium">{tx('ui.tree.col.result')}</th>
          </tr>
        </thead>
        <tbody>
          {p.rows.map((row) => (
            <Row key={keyOf(row)} row={row} p={p} dragging={dragging} />
          ))}
        </tbody>
      </table>
      <DragOverlay dropAnimation={null}>
        {dragging && (
          <div className="inline-flex items-center gap-2 rounded-md border bg-popover px-3 py-1.5 text-sm shadow-md">
            {dragging.kind === 'test' ? (
              <FileText className="size-4" />
            ) : (
              <Folder className="size-4" />
            )}
            {dragging.name}
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}

function Row({ row, p, dragging }: { row: TreeRow; p: Props; dragging: TreeRow | null }) {
  const tx = useTx();
  const key = keyOf(row);
  const selected = p.selectedKey === key;
  const renaming = p.renamingKey === key;
  const productId = row.kind === 'product' ? row.id : row.productId;
  const droppable = row.kind !== 'test';
  const drag = useDraggable({
    id: key,
    disabled: row.kind === 'product' || renaming,
    data: { kind: row.kind, id: row.id },
  });
  const drop = useDroppable({
    id: key,
    disabled: !droppable,
    data: { kind: row.kind, id: row.id, productId },
  });
  const dropOk =
    dragging &&
    drop.isOver &&
    dragging.kind !== 'product' &&
    row.kind !== 'test' &&
    canDrop(p.folders, { kind: dragging.kind, id: dragging.id }, { kind: row.kind, id: row.id });

  const onKeyDown = (e: KeyboardEvent) => {
    if (renaming) return;
    if (e.key === 'F2') p.onStartRename(row);
    else if (e.key === 'ArrowRight' && row.kind !== 'test' && !row.open) p.onToggle(row.id);
    else if (e.key === 'ArrowLeft' && row.kind !== 'test' && row.open) p.onToggle(row.id);
    else return;
    e.preventDefault();
  };

  const Icon = row.kind === 'product' ? Boxes : row.kind === 'folder' ? Folder : FileText;
  return (
    <ContextMenu onOpenChange={(o) => o && p.onSelect(key)}>
      <ContextMenuTrigger asChild>
        <tr
          ref={(n) => {
            drag.setNodeRef(n);
            drop.setNodeRef(n);
          }}
          aria-level={row.depth + 1}
          aria-expanded={row.kind === 'test' ? undefined : row.open}
          aria-selected={selected}
          data-testid={`tree-row-${row.kind}`}
          className={cn(
            'group h-9 cursor-default border-b hover:bg-accent',
            selected && 'bg-accent',
            drag.isDragging && 'opacity-40',
            dropOk && 'bg-brand/10 ring-2 ring-brand ring-inset',
          )}
          {...drag.listeners}
        >
          <td className="px-2">
            <div
              className="flex min-w-0 items-center gap-1"
              style={{ paddingLeft: row.depth * 18 }}
            >
              {row.kind === 'test' ? (
                <span className="size-4 shrink-0" />
              ) : row.open ? (
                <ChevronDown className="size-4 shrink-0" aria-hidden />
              ) : (
                <ChevronRight className="size-4 shrink-0" aria-hidden />
              )}
              <Icon
                className={cn(
                  'size-4 shrink-0',
                  row.kind === 'product' ? 'text-brand' : 'text-muted-foreground',
                )}
                aria-hidden
              />
              {renaming ? (
                <RenameInput
                  initial={row.name}
                  onDone={(name) => (name === null ? p.onCancelRename() : p.onRename(row, name))}
                />
              ) : (
                <button
                  type="button"
                  className={cn(
                    'min-w-0 truncate rounded-sm text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
                    row.kind !== 'test' && 'font-medium',
                  )}
                  aria-expanded={row.kind === 'test' ? undefined : row.open}
                  onFocus={() => p.onSelect(key)}
                  onKeyDown={onKeyDown}
                  onClick={() => {
                    p.onSelect(key);
                    if (row.kind === 'test') p.onOpenTest(row.id);
                    else p.onToggle(row.id);
                  }}
                  onDoubleClick={() => row.kind !== 'test' && p.onStartRename(row)}
                >
                  {row.name}
                </button>
              )}
              {row.kind === 'test' &&
                row.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="shrink-0">
                    {tag}
                  </Badge>
                ))}
              {row.kind !== 'test' && (
                <>
                  <span className="shrink-0 text-xs text-muted-foreground">{row.count}</span>
                  <AddMenu
                    name={row.name}
                    onNewTest={() => p.onNewTest(row)}
                    onNewFolder={() => p.onNewFolder(row)}
                  />
                </>
              )}
              <span className="ml-auto">
                <RowMoreMenu entries={p.menuFor(row)} />
              </span>
            </div>
          </td>
          <td className="px-2 text-xs text-muted-foreground">
            {row.kind === 'test' ? tx('ui.tree.stepsShort', { count: row.stepCount }) : ''}
          </td>
          <td className="truncate px-2 text-xs text-muted-foreground">
            {row.kind === 'test' && row.last ? new Date(row.last.at).toLocaleString('vi-VN') : ''}
          </td>
          <td className="px-2 text-xs">
            {row.kind === 'test' &&
              (row.last ? (
                <span className={cn('font-medium', STATUS_TONE[row.last.status])}>
                  {tx(`ui.run.status.${row.last.status}`)}
                </span>
              ) : (
                <span className="text-muted-foreground">{tx('ui.tree.neverRun')}</span>
              ))}
          </td>
        </tr>
      </ContextMenuTrigger>
      <RowContextMenu entries={p.menuFor(row)} />
    </ContextMenu>
  );
}

function RenameInput({ initial, onDone }: { initial: string; onDone(name: string | null): void }) {
  const [value, setValue] = useState(initial);
  const ref = useRef<HTMLInputElement>(null);
  const done = useRef(false);
  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);
  const finish = (v: string | null) => {
    if (done.current) return;
    done.current = true;
    onDone(v === null || v.trim() === '' || v.trim() === initial ? null : v.trim());
  };
  return (
    <Input
      ref={ref}
      value={value}
      aria-label={initial}
      className="h-7 min-w-0 flex-1 px-2"
      onChange={(e) => setValue(e.target.value)}
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Enter') finish(value);
        else if (e.key === 'Escape') finish(null);
      }}
      onBlur={() => finish(value)}
    />
  );
}
