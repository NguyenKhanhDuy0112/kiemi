import { describe, expect, it } from 'vitest';
import { expand, pathTo } from './tree-reveal';

const folders = [
  { id: 'a', parentId: null, productId: 'p2' },
  { id: 'b', parentId: 'a', productId: 'p2' },
  { id: 'c', parentId: 'b', productId: 'p2' },
];

describe('revealing new items in the test tree [U-21]', () => {
  it('opens every parent folder and the product, whatever product was passed', () => {
    expect(pathTo(folders, 'c', 'p1')).toEqual(['c', 'b', 'a', 'p2']);
  });

  it('opens only the product for an item at its root', () => {
    expect(pathTo(folders, null, 'p1')).toEqual(['p1']);
  });

  it('copes with a broken parent chain without looping', () => {
    const loop = [
      { id: 'x', parentId: 'y', productId: null },
      { id: 'y', parentId: 'x', productId: null },
    ];
    expect(pathTo(loop, 'x', null)).toEqual(['x', 'y']);
  });

  it('expands without touching other collapsed rows', () => {
    expect([...expand(new Set(['a', 'z']), ['a', 'p2'])]).toEqual(['z']);
  });
});
