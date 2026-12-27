import { describe, it, expect, beforeEach } from 'vitest';
import {
  VT_DIR_STORAGE_KEY,
  VIEW_TRANSITION_INIT_SCRIPT,
  clearViewTransitionDirection,
  isValidViewTransitionDirection,
  setViewTransitionDirection,
} from './view-transition';

describe('bidirectional view-transition allowlist', () => {
  beforeEach(() => {
    clearViewTransitionDirection();
  });

  it('strictly allowlists only "next" and "prev"', () => {
    expect(isValidViewTransitionDirection('next')).toBe(true);
    expect(isValidViewTransitionDirection('prev')).toBe(true);

    expect(isValidViewTransitionDirection('')).toBe(false);
    expect(isValidViewTransitionDirection('forward')).toBe(false);
    expect(isValidViewTransitionDirection('<script>alert(1)</script>')).toBe(false);
    expect(isValidViewTransitionDirection(null)).toBe(false);
    expect(isValidViewTransitionDirection(undefined)).toBe(false);
  });

  it('sets dataset.vtDir and sessionStorage for valid directions and rejects invalid ones', () => {
    expect(setViewTransitionDirection('next')).toBe(true);
    expect(document.documentElement.dataset.vtDir).toBe('next');
    expect(window.sessionStorage.getItem(VT_DIR_STORAGE_KEY)).toBe('next');

    expect(setViewTransitionDirection('prev')).toBe(true);
    expect(document.documentElement.dataset.vtDir).toBe('prev');
    expect(window.sessionStorage.getItem(VT_DIR_STORAGE_KEY)).toBe('prev');

    clearViewTransitionDirection();
    expect(document.documentElement.dataset.vtDir).toBeUndefined();
    expect(window.sessionStorage.getItem(VT_DIR_STORAGE_KEY)).toBeNull();

    // Reject XSS or arbitrary string
    expect(setViewTransitionDirection('"><img src=x>')).toBe(false);
    expect(document.documentElement.dataset.vtDir).toBeUndefined();
    expect(window.sessionStorage.getItem(VT_DIR_STORAGE_KEY)).toBeNull();
  });

  it('static pre-paint head script allowlists next/prev and cleans up on pagereveal', () => {
    expect(VIEW_TRANSITION_INIT_SCRIPT).toContain("d==='next'||d==='prev'");
    expect(VIEW_TRANSITION_INIT_SCRIPT).toContain('pagereveal');
  });
});
