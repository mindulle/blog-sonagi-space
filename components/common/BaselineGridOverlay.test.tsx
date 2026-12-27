import { describe, it, expect, beforeEach } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import {
  BaselineGridProvider,
  BaselineGridToggle,
  isEditableTarget,
} from './BaselineGridOverlay';

describe('BaselineGridOverlay & G-key input guard', () => {
  beforeEach(() => {
    delete document.documentElement.dataset.baselineGrid;
  });

  it('toggles 6px baseline overlay via G key and button click', () => {
    const { container, getByRole } = render(
      <BaselineGridProvider>
        <BaselineGridToggle />
      </BaselineGridProvider>
    );

    const overlay = container.querySelector('[data-baseline-grid-overlay]');
    const badge = container.querySelector('.mds-baseline-xray__badge');
    const button = getByRole('button');

    expect(overlay).toHaveAttribute('data-state', 'off');
    expect(badge?.parentElement).toBe(overlay);
    expect(button).toHaveAttribute('aria-pressed', 'false');

    fireEvent.keyDown(window, { key: 'g' });
    expect(overlay).toHaveAttribute('data-state', 'on');
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.dataset.baselineGrid).toBe('on');

    fireEvent.keyDown(window, { key: 'G' });
    expect(overlay).toHaveAttribute('data-state', 'off');
    expect(document.documentElement.dataset.baselineGrid).toBe('off');

    fireEvent.click(button);
    expect(overlay).toHaveAttribute('data-state', 'on');
  });

  it('strictly ignores G key while focus is inside input, textarea, select, or contentEditable', () => {
    const { container } = render(
      <BaselineGridProvider>
        <input data-testid="text-input" type="text" />
        <textarea data-testid="text-area" />
        <select data-testid="select-box">
          <option value="a">A</option>
        </select>
        <div data-testid="editable-div" contentEditable suppressContentEditableWarning>
          editable
        </div>
      </BaselineGridProvider>
    );

    const overlay = container.querySelector('[data-baseline-grid-overlay]');
    const input = container.querySelector('input')!;
    const textarea = container.querySelector('textarea')!;
    const select = container.querySelector('select')!;
    const editable = container.querySelector('[contenteditable]') as HTMLElement;

    for (const el of [input, textarea, select, editable]) {
      el.focus();
      expect(isEditableTarget(el)).toBe(true);
      fireEvent.keyDown(el, { key: 'g', bubbles: true });
      expect(overlay).toHaveAttribute('data-state', 'off');
    }

    // Modifier chords like Ctrl+G / Cmd+G must also be ignored
    input.blur();
    fireEvent.keyDown(window, { key: 'g', ctrlKey: true });
    fireEvent.keyDown(window, { key: 'g', metaKey: true });
    expect(overlay).toHaveAttribute('data-state', 'off');
  });
});
