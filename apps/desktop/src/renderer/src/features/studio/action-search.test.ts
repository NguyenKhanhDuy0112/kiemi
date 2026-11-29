import { describe, expect, it } from 'vitest';
import { plainText, searchGroups } from './action-search';

describe('add step search [K-06]', () => {
  const groups = [
    { group: 'input', name: 'Nhập liệu', items: [{ type: 'click', label: 'Bấm' }] },
    {
      group: 'assert',
      name: 'Kiểm tra',
      items: [
        { type: 'assertText', label: 'Kiểm tra chữ' },
        { type: 'assertUrl', label: 'Kiểm tra địa chỉ trang' },
      ],
    },
  ];

  it('ignores Vietnamese marks and letter case', () => {
    expect(plainText('Địa Chỉ')).toBe('dia chi');
    expect(searchGroups(groups, 'DIA kiem')[0]?.items.map((a) => a.type)).toEqual(['assertUrl']);
  });

  it('drops empty groups and keeps everything for an empty query', () => {
    expect(searchGroups(groups, 'bam').map((g) => g.group)).toEqual(['input']);
    expect(searchGroups(groups, '  ')).toEqual(groups);
    expect(searchGroups(groups, 'zzz')).toEqual([]);
  });
});
