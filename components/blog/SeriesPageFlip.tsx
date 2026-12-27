'use client';

import type React from 'react';
import { useEffect } from 'react';
import type { SeriesEntry } from '@/lib/series';
import {
  setViewTransitionDirection,
  type ViewTransitionDirection,
} from '@/lib/view-transition';

export interface SeriesPageFlipProps {
  prev?: SeriesEntry;
  next?: SeriesEntry;
  /** Optional navigation handler (defaults to window.location.assign for native MPA @view-transition). */
  onNavigate?: (href: string, dir: ViewTransitionDirection) => void;
}

const KEYBOARD_BLOCK_SELECTOR =
  'input, textarea, select, [contenteditable="true"], [contenteditable=""], [role="slider"], [data-mini-plate]';

const TOUCH_BLOCK_SELECTOR =
  '[data-mini-plate], pre, code, table, input, textarea, select, button, a, [role="slider"]';

/**
 * Returns true when ArrowLeft / ArrowRight page-flipping MUST be ignored
 * (editable fields, sliders, interactive mini-plates, or modifier chords).
 */
export function isFlipKeyboardBlocked(
  event: Pick<
    KeyboardEvent,
    | 'defaultPrevented'
    | 'isComposing'
    | 'metaKey'
    | 'ctrlKey'
    | 'altKey'
    | 'shiftKey'
    | 'target'
  >
): boolean {
  if (
    event.defaultPrevented ||
    event.isComposing ||
    event.metaKey ||
    event.ctrlKey ||
    event.altKey ||
    event.shiftKey
  ) {
    return true;
  }

  const checkNode = (node: unknown): boolean => {
    if (!node || typeof node !== 'object') return false;
    const el = node as HTMLElement;
    if (el.isContentEditable) return true;
    if (typeof el.getAttribute === 'function') {
      const ce = el.getAttribute('contenteditable');
      if (ce === '' || ce === 'true' || ce === 'plaintext-only') return true;
      if (el.getAttribute('role') === 'slider') return true;
    }
    if (typeof el.matches === 'function' && el.matches(KEYBOARD_BLOCK_SELECTOR)) {
      return true;
    }
    if (typeof el.closest === 'function' && el.closest(KEYBOARD_BLOCK_SELECTOR)) {
      return true;
    }
    return false;
  };

  if (checkNode(event.target)) return true;
  if (typeof document !== 'undefined' && checkNode(document.activeElement)) {
    return true;
  }
  return false;
}

/**
 * Returns true if a touch gesture originated inside an interactive control,
 * code block, table, mini-plate, or horizontally scrollable container.
 */
export function isFlipTouchTargetBlocked(target: EventTarget | null): boolean {
  if (!target || typeof target !== 'object') return false;
  const startEl = target as HTMLElement;
  if (typeof startEl.closest === 'function' && startEl.closest(TOUCH_BLOCK_SELECTOR)) {
    return true;
  }

  let cur: HTMLElement | null = startEl;
  while (cur && cur !== document.body && cur !== document.documentElement) {
    if (cur.scrollWidth > cur.clientWidth + 1) {
      const overflowX =
        typeof window !== 'undefined' && typeof window.getComputedStyle === 'function'
          ? window.getComputedStyle(cur).overflowX
          : '';
      if (overflowX === 'auto' || overflowX === 'scroll') {
        return true;
      }
    }
    cur = cur.parentElement;
  }
  return false;
}

/**
 * Returns true on narrow viewports (< 1280px) or ANY touch-capable device
 * (including landscape tablets >= 1280px CSS width such as Xiaoxin Pad).
 */
export function isTouchSwipeEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.innerWidth < 1280 ||
    (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) ||
    Boolean(window.matchMedia?.('(pointer: coarse)').matches)
  );
}

/**
 * Evaluates intentional horizontal touch swipe thresholds:
 * |dx| >= 64px, |dx| >= 1.8 * |dy|, elapsed < 650ms.
 * Swipe left (dx < 0) -> 'next', swipe right (dx > 0) -> 'prev'.
 */
export function evaluateSwipeDirection(
  dx: number,
  dy: number,
  elapsedMs: number
): ViewTransitionDirection | null {
  if (elapsedMs >= 650 || elapsedMs < 0) return null;
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  if (absX < 64) return null;
  if (absX < 1.8 * absY) return null;
  return dx < 0 ? 'next' : 'prev';
}

/**
 * Series Left/Right Page-Flip Navigation:
 * - Outer viewport book-tab <a> arrows on desktop (>= 1280px, cleanly above margin backdrop)
 * - Keyboard ArrowLeft / ArrowRight flipping with strict input/slider/mini-plate guards
 * - Guarded horizontal swipe flipping on mobile & touch-capable tablets (any viewport width)
 */
export function SeriesPageFlip({
  prev,
  next,
  onNavigate,
}: SeriesPageFlipProps) {
  useEffect(() => {
    if (!prev && !next) return;

    const triggerFlip = (entry: SeriesEntry, dir: ViewTransitionDirection) => {
      const href = `/notes/${entry.slug}`;
      setViewTransitionDirection(dir);
      if (onNavigate) {
        onNavigate(href, dir);
      } else {
        window.location.assign(href);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (isFlipKeyboardBlocked(event)) return;

      if (event.key === 'ArrowLeft' && prev) {
        event.preventDefault();
        triggerFlip(prev, 'prev');
      } else if (event.key === 'ArrowRight' && next) {
        event.preventDefault();
        triggerFlip(next, 'next');
      }
    };

    let touchStart: {
      x: number;
      y: number;
      time: number;
      blocked: boolean;
    } | null = null;

    const onTouchStart = (event: TouchEvent) => {
      if (!isTouchSwipeEnabled() || event.touches.length !== 1) {
        touchStart = null;
        return;
      }
      const touch = event.touches[0];
      touchStart = {
        x: touch.clientX,
        y: touch.clientY,
        time: Date.now(),
        blocked: isFlipTouchTargetBlocked(event.target),
      };
    };

    const onTouchEnd = (event: TouchEvent) => {
      if (!touchStart || touchStart.blocked || event.changedTouches.length !== 1) {
        touchStart = null;
        return;
      }
      const touch = event.changedTouches[0];
      const dx = touch.clientX - touchStart.x;
      const dy = touch.clientY - touchStart.y;
      const elapsed = Date.now() - touchStart.time;
      touchStart = null;

      const dir = evaluateSwipeDirection(dx, dy, elapsed);
      if (dir === 'prev' && prev) {
        triggerFlip(prev, 'prev');
      } else if (dir === 'next' && next) {
        triggerFlip(next, 'next');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [prev, next, onNavigate]);

  const handleAnchorClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    dir: ViewTransitionDirection
  ) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    setViewTransitionDirection(dir);
  };

  if (!prev && !next) return null;

  return (
    <>
      {prev && (
        <a
          href={`/notes/${prev.slug}`}
          data-edge-flip="prev"
          data-vt-trigger="prev"
          aria-label={`이전 편: ${prev.title} (단축키 왼쪽 화살표)`}
          title={`← 이전 편: ${prev.title}`}
          onClick={(e) => handleAnchorClick(e, 'prev')}
          className="mds-edge-flip mds-edge-flip--prev mds-focus-ring"
        >
          <span className="font-mono text-base font-bold leading-none" aria-hidden="true">
            ←
          </span>
          <span className="font-mono text-xs font-bold uppercase tracking-wider">
            PREV
          </span>
        </a>
      )}

      {next && (
        <a
          href={`/notes/${next.slug}`}
          data-edge-flip="next"
          data-vt-trigger="next"
          aria-label={`다음 편: ${next.title} (단축키 오른쪽 화살표)`}
          title={`다음 편: ${next.title} →`}
          onClick={(e) => handleAnchorClick(e, 'next')}
          className="mds-edge-flip mds-edge-flip--next mds-focus-ring"
        >
          <span className="font-mono text-base font-bold leading-none" aria-hidden="true">
            →
          </span>
          <span className="font-mono text-xs font-bold uppercase tracking-wider">
            NEXT
          </span>
        </a>
      )}
    </>
  );
}
