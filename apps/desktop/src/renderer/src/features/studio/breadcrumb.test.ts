import { describe, expect, it } from 'vitest';
import { folderPath } from './breadcrumb';

describe('studio breadcrumb [K-06]', () => {
  const folders = [
    { id: 'a', name: 'Đặt hàng', parentId: null },
    { id: 'b', name: 'Giỏ hàng', parentId: 'a' },
    { id: 'x', name: 'Vòng', parentId: 'y' },
    { id: 'y', name: 'Lặp', parentId: 'x' },
  ];

  it('lists folders from the root down', () => {
    expect(folderPath(folders, 'b')).toEqual(['Đặt hàng', 'Giỏ hàng']);
    expect(folderPath(folders, null)).toEqual([]);
    expect(folderPath(folders, 'gone')).toEqual([]);
  });

  it('does not hang on a parent cycle', () => {
    expect(folderPath(folders, 'x')).toEqual(['Lặp', 'Vòng']);
  });
});
