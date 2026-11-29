// @vitest-environment happy-dom

import { afterEach, describe, expect, it, vi } from 'vitest';
import { downloadText } from './download';

afterEach(() => vi.restoreAllMocks());

describe('downloadText [K-06]', () => {
  it('offers the text as a file with the given name', () => {
    const blobs: Blob[] = [];
    URL.createObjectURL = (b: Blob | MediaSource) => {
      blobs.push(b as Blob);
      return 'blob:x';
    };
    const names: string[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      names.push(this.download);
    });
    downloadText('{"a":"é"}', 'dang-nhap.kiemi.json', 'application/json');
    expect(names).toEqual(['dang-nhap.kiemi.json']);
    expect(blobs[0]?.type).toContain('application/json');
    expect(blobs[0]?.size).toBe(new TextEncoder().encode('{"a":"é"}').length);
  });
});
