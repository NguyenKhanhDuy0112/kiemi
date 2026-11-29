// @vitest-environment happy-dom

import type { TestCase } from '@kiemi/schema';
import { createI18n } from '@renderer/i18n';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, it } from 'vitest';
import { useEditorStore } from './editor-store';
import { LabelsEditor } from './labels-editor';

afterEach(cleanup);

describe('labels editor in the Studio history panel [K-06]', () => {
  it('adds labels with Enter and removes one with its x', () => {
    useEditorStore
      .getState()
      .load('t1', { name: 'A', tags: ['smoke'], steps: [] } as unknown as TestCase, 1);
    render(
      <I18nextProvider i18n={createI18n('vi')}>
        <LabelsEditor />
      </I18nextProvider>,
    );
    const box = screen.getByLabelText('Thêm nhãn');
    fireEvent.change(box, { target: { value: 'nghỉ phép, Smoke' } });
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(useEditorStore.getState().doc?.tags).toEqual(['smoke', 'nghỉ phép']);
    fireEvent.click(screen.getByLabelText('Bỏ nhãn smoke'));
    expect(useEditorStore.getState().doc?.tags).toEqual(['nghỉ phép']);
  });
});
