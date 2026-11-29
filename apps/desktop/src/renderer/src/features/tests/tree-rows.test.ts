import { describe, expect, it } from 'vitest';
import { buildRows, canDrop, foldText } from './tree-rows';

const products = [{ id: 'p1', name: 'Web' }];
const folders = [
  { id: 'a', name: 'Đăng nhập', parentId: null, productId: 'p1' },
  { id: 'b', name: 'Sai mật khẩu', parentId: 'a', productId: 'p1' },
];
const t = (id: string, name: string, folderId: string | null) => ({
  id,
  name,
  tags: [],
  stepCount: 3,
  folderId,
  productId: 'p1',
});
const tests = [t('t1', 'Vào trang', 'a'), t('t2', 'Khóa tài khoản', 'b'), t('t3', 'Ngoài', null)];
const base = {
  products,
  folders,
  tests,
  collapsed: new Set<string>(),
  query: '',
  results: new Map(),
};

describe('buildRows [U-21]', () => {
  it('lists product, folders, then tests, with depth', () => {
    const rows = buildRows(base);
    expect(rows.map((r) => [r.kind, r.id, r.depth])).toEqual([
      ['product', 'p1', 0],
      ['folder', 'a', 1],
      ['folder', 'b', 2],
      ['test', 't2', 3],
      ['test', 't1', 2],
      ['test', 't3', 1],
    ]);
  });
  it('hides the children of a collapsed folder and counts them', () => {
    const rows = buildRows({ ...base, collapsed: new Set(['a']) });
    expect(rows.map((r) => r.id)).toEqual(['p1', 'a', 't3']);
    expect(rows[1]).toMatchObject({ open: false, count: 2 });
  });
  it('a search opens every branch and keeps only branches with a match', () => {
    const rows = buildRows({ ...base, collapsed: new Set(['a']), query: foldText('khoa') });
    expect(rows.map((r) => r.id)).toEqual(['p1', 'a', 'b', 't2']);
  });
  it('attaches the last result', () => {
    const results = new Map([['t1', { status: 'passed', at: '2026-01-01T00:00:00Z' }]]);
    const row = buildRows({ ...base, results }).find((r) => r.id === 't1');
    expect(row).toMatchObject({ last: { status: 'passed' } });
  });
});

describe('canDrop', () => {
  it('lets a test go anywhere', () => {
    expect(canDrop(folders, { kind: 'test', id: 't1' }, { kind: 'folder', id: 'b' })).toBe(true);
  });
  it('refuses a folder into itself or its own branch', () => {
    expect(canDrop(folders, { kind: 'folder', id: 'a' }, { kind: 'folder', id: 'a' })).toBe(false);
    expect(canDrop(folders, { kind: 'folder', id: 'a' }, { kind: 'folder', id: 'b' })).toBe(false);
    expect(canDrop(folders, { kind: 'folder', id: 'b' }, { kind: 'folder', id: 'a' })).toBe(true);
    expect(canDrop(folders, { kind: 'folder', id: 'b' }, { kind: 'product', id: 'p1' })).toBe(true);
  });
});
