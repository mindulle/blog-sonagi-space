import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import {
  SeriesPageFlip,
  evaluateSwipeDirection,
  isFlipTouchTargetBlocked,
} from './SeriesPageFlip';
import {
  VT_DIR_STORAGE_KEY,
  clearViewTransitionDirection,
} from '@/lib/view-transition';

describe('SeriesPageFlip keyboard & touch-swipe guards', () => {
  beforeEach(() => {
    clearViewTransitionDirection();
  });

  const prev = { slug: 'ep-prev', title: '이전 편', seriesOrder: 1 };
  const next = { slug: 'ep-next', title: '다음 편', seriesOrder: 3 };

  it('navigates on ArrowLeft / ArrowRight and sets bidirectional view-transition direction', () => {
    const onNavigate = vi.fn();
    render(<SeriesPageFlip prev={prev} next={next} onNavigate={onNavigate} />);

    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(onNavigate).toHaveBeenCalledWith('/notes/ep-next', 'next');
    expect(window.sessionStorage.getItem(VT_DIR_STORAGE_KEY)).toBe('next');

    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(onNavigate).toHaveBeenCalledWith('/notes/ep-prev', 'prev');
    expect(window.sessionStorage.getItem(VT_DIR_STORAGE_KEY)).toBe('prev');
  });

  it('strictly ignores ArrowLeft / ArrowRight inside inputs, sliders, mini-plates, or with modifier keys', () => {
    const onNavigate = vi.fn();
    const { container } = render(
      <div>
        <SeriesPageFlip prev={prev} next={next} onNavigate={onNavigate} />
        <input data-testid="txt" type="text" />
        <div role="slider" tabIndex={0} aria-valuenow={50} />
        <figure data-mini-plate="">
          <button type="button">Plate Button</button>
        </figure>
        <div contentEditable suppressContentEditableWarning>
          editable
        </div>
      </div>
    );

    const input = container.querySelector('input')!;
    const slider = container.querySelector('[role="slider"]') as HTMLElement;
    const plateBtn = container.querySelector('[data-mini-plate] button') as HTMLElement;
    const editable = container.querySelector('[contenteditable]') as HTMLElement;

    for (const el of [input, slider, plateBtn, editable]) {
      el.focus();
      fireEvent.keyDown(el, { key: 'ArrowRight', bubbles: true });
      fireEvent.keyDown(el, { key: 'ArrowLeft', bubbles: true });
    }

    input.blur();
    fireEvent.keyDown(window, { key: 'ArrowRight', metaKey: true });
    fireEvent.keyDown(window, { key: 'ArrowRight', ctrlKey: true });
    fireEvent.keyDown(window, { key: 'ArrowLeft', altKey: true });
    fireEvent.keyDown(window, { key: 'ArrowLeft', shiftKey: true });

    expect(onNavigate).not.toHaveBeenCalled();
  });

  it('enforces touch-swipe thresholds and blocks swipes inside code, tables, and mini-plates', () => {
    expect(evaluateSwipeDirection(-100, 10, 220)).toBe('next');
    expect(evaluateSwipeDirection(100, -15, 220)).toBe('prev');
    // Too short, too diagonal, or too slow -> ignored
    expect(evaluateSwipeDirection(-60, 0, 200)).toBeNull();
    expect(evaluateSwipeDirection(-90, 50, 200)).toBeNull();
    expect(evaluateSwipeDirection(-120, 0, 520)).toBeNull();

    const { container } = render(
      <div>
        <figure data-mini-plate="">
          <span className="inside-plate">plate</span>
        </figure>
        <pre>
          <code className="inside-code">const x = 1;</code>
        </pre>
        <table>
          <tbody>
            <tr>
              <td className="inside-table">cell</td>
            </tr>
          </tbody>
        </table>
        <p className="prose-text">normal paragraph</p>
      </div>
    );

    expect(isFlipTouchTargetBlocked(container.querySelector('.inside-plate'))).toBe(true);
    expect(isFlipTouchTargetBlocked(container.querySelector('.inside-code'))).toBe(true);
    expect(isFlipTouchTargetBlocked(container.querySelector('.inside-table'))).toBe(true);
    expect(isFlipTouchTargetBlocked(container.querySelector('.prose-text'))).toBe(false);
  });
});
