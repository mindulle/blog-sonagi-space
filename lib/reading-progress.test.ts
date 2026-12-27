import { describe, it, expect, beforeEach } from 'vitest';
import {
  READ_PROGRESS_EVENT,
  READ_SLUGS_STORAGE_KEY,
  getSeriesReadProgress,
  isSlugRead,
  markSlugRead,
  readCompletedSlugs,
} from './reading-progress';

describe('reading-progress localStorage persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('persists completed slugs without duplicates and dispatches progress event', () => {
    let eventCount = 0;
    const listener = () => {
      eventCount += 1;
    };
    window.addEventListener(READ_PROGRESS_EVENT, listener);

    expect(readCompletedSlugs()).toEqual([]);

    const first = markSlugRead('mindulle-single-seed-symbol');
    expect(first).toEqual(['mindulle-single-seed-symbol']);
    expect(isSlugRead('mindulle-single-seed-symbol')).toBe(true);
    expect(eventCount).toBe(1);

    // Duplicate mark is a no-op
    const dup = markSlugRead('mindulle-single-seed-symbol');
    expect(dup).toEqual(['mindulle-single-seed-symbol']);
    expect(eventCount).toBe(1);

    // Stored cleanly in localStorage
    const raw = window.localStorage.getItem(READ_SLUGS_STORAGE_KEY);
    expect(raw).toBe(JSON.stringify(['mindulle-single-seed-symbol']));

    window.removeEventListener(READ_PROGRESS_EVENT, listener);
  });

  it('computes series read progress accurately including 3/3 READ completion', () => {
    const slugs = ['ep-1', 'ep-2', 'ep-3'];
    expect(getSeriesReadProgress(slugs, [])).toEqual({
      completed: 0,
      total: 3,
      percent: 0,
      isComplete: false,
    });
    expect(getSeriesReadProgress(slugs, ['ep-1', 'ep-2'])).toEqual({
      completed: 2,
      total: 3,
      percent: 67,
      isComplete: false,
    });
    expect(getSeriesReadProgress(slugs, ['ep-1', 'ep-2', 'ep-3'])).toEqual({
      completed: 3,
      total: 3,
      percent: 100,
      isComplete: true,
    });
  });

  it('handles malformed localStorage JSON gracefully', () => {
    window.localStorage.setItem(READ_SLUGS_STORAGE_KEY, '{not-json');
    expect(readCompletedSlugs()).toEqual([]);
  });
});
