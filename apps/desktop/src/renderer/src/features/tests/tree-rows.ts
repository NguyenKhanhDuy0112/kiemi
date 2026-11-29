/** Flat rows of the test table: product → folders → tests [U-21]. Pure, so it is unit-tested. */

export interface TreeFolder {
  id: string;
  name: string;
  parentId: string | null;
  productId: string | null;
}
export interface TreeProduct {
  id: string;
  name: string;
}
export interface TreeTest {
  id: string;
  name: string;
  tags: string[];
  stepCount: number;
  folderId: string | null;
  productId: string | null;
}
export interface LastResult {
  status: string;
  at: string;
}

export type TreeRow =
  | { kind: 'product'; id: string; name: string; depth: 0; open: boolean; count: number }
  | {
      kind: 'folder';
      id: string;
      name: string;
      depth: number;
      open: boolean;
      count: number;
      productId: string;
      parentId: string | null;
    }
  | {
      kind: 'test';
      id: string;
      name: string;
      depth: number;
      tags: string[];
      stepCount: number;
      folderId: string | null;
      productId: string;
      last: LastResult | null;
    };

export const foldText = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();

export interface BuildInput {
  products: readonly TreeProduct[];
  folders: readonly TreeFolder[];
  tests: readonly TreeTest[];
  collapsed: ReadonlySet<string>;
  /** Already folded with `foldText`; empty = no filter. */
  query: string;
  results: ReadonlyMap<string, LastResult>;
}

/** Rows to show, in order. A search opens every branch and hides the ones without a match. */
export function buildRows(input: BuildInput): TreeRow[] {
  const { products, folders, tests, collapsed, query: q, results } = input;
  const firstProduct = products[0]?.id ?? null;
  const productOf = (id: string | null) =>
    products.some((p) => p.id === id) ? (id as string) : (firstProduct as string);
  const shown = tests.filter(
    (t) => !q || foldText(t.name).includes(q) || t.tags.some((g) => foldText(g).includes(q)),
  );
  const kids = (parentId: string | null, productId: string) =>
    folders.filter(
      (f) =>
        (f.parentId ?? null) === parentId &&
        (parentId !== null || productOf(f.productId) === productId),
    );
  const testsIn = (folderId: string | null, productId: string) =>
    shown.filter(
      (t) =>
        (t.folderId ?? null) === folderId &&
        (folderId !== null || productOf(t.productId) === productId),
    );
  const countIn = (folderId: string, productId: string): number =>
    testsIn(folderId, productId).length +
    kids(folderId, productId).reduce((n, f) => n + countIn(f.id, productId), 0);

  const rows: TreeRow[] = [];
  const addFolder = (f: TreeFolder, depth: number, productId: string) => {
    const count = countIn(f.id, productId);
    if (q && count === 0) return;
    const open = q !== '' || !collapsed.has(f.id);
    rows.push({
      kind: 'folder',
      id: f.id,
      name: f.name,
      depth,
      open,
      count,
      productId,
      parentId: f.parentId,
    });
    if (!open) return;
    for (const c of kids(f.id, productId)) addFolder(c, depth + 1, productId);
    for (const t of testsIn(f.id, productId)) addTest(t, depth + 1, productId);
  };
  const addTest = (t: TreeTest, depth: number, productId: string) =>
    rows.push({
      kind: 'test',
      id: t.id,
      name: t.name,
      depth,
      tags: t.tags,
      stepCount: t.stepCount,
      folderId: t.folderId,
      productId,
      last: results.get(t.id) ?? null,
    });

  for (const p of products) {
    const top = kids(null, p.id);
    const count = testsIn(null, p.id).length + top.reduce((n, f) => n + countIn(f.id, p.id), 0);
    if (q && count === 0) continue;
    const open = q !== '' || !collapsed.has(p.id);
    rows.push({ kind: 'product', id: p.id, name: p.name, depth: 0, open, count });
    if (!open) continue;
    for (const f of top) addFolder(f, 1, p.id);
    for (const t of testsIn(null, p.id)) addTest(t, 1, p.id);
  }
  return rows;
}

/** Where a dragged row may be dropped: onto a product or a folder, never into itself or its own branch. */
export function canDrop(
  folders: readonly TreeFolder[],
  drag: { kind: 'folder' | 'test'; id: string },
  target: { kind: 'product' | 'folder'; id: string },
): boolean {
  if (drag.kind === 'test') return true;
  if (target.kind === 'product') return true;
  const byId = new Map(folders.map((f) => [f.id, f]));
  const seen = new Set<string>();
  let cur: TreeFolder | undefined = byId.get(target.id);
  while (cur && !seen.has(cur.id)) {
    if (cur.id === drag.id) return false;
    seen.add(cur.id);
    cur = cur.parentId ? byId.get(cur.parentId) : undefined;
  }
  return true;
}
