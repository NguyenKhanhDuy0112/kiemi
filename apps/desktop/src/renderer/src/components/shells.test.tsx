// @vitest-environment happy-dom
import { cleanup, render, screen } from '@testing-library/react';
import { Search } from 'lucide-react';
import { afterEach, describe, expect, it } from 'vitest';
import { EmptyState } from './empty-state';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from './ui/dialog';

afterEach(cleanup);

describe('shared shells fit a 960×600 window [U-26]', () => {
  it('a dialog is capped to the window, scrolls inside and keeps its buttons in view', () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>t</DialogTitle>
          <DialogDescription>d</DialogDescription>
          <DialogFooter data-testid="footer">ok</DialogFooter>
        </DialogContent>
      </Dialog>,
    );
    const dialog = screen.getByRole('dialog').className;
    expect(dialog).toContain('max-h-[calc(100%-3rem)]');
    expect(dialog).toContain('overflow-y-auto');
    expect(screen.getByTestId('footer').className).toContain('sticky');
  });

  it('an empty state keeps its title, text and next action', () => {
    render(
      <EmptyState
        icon={Search}
        title="Trống"
        text="Chưa có gì"
        action={<button type="button">Tạo</button>}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Trống' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Tạo' })).toBeTruthy();
  });
});
