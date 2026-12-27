import { describe, it, expect, beforeEach } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { SeriesRibbon } from './SeriesRibbon';
import {
  VT_DIR_STORAGE_KEY,
  clearViewTransitionDirection,
} from '@/lib/view-transition';

describe('SeriesRibbon top monograph bar', () => {
  beforeEach(() => {
    clearViewTransitionDirection();
    window.localStorage.clear();
  });

  const entries = [
    { slug: 'ep-1', title: '첫 번째 편', seriesOrder: 1 },
    { slug: 'ep-2', title: '두 번째 편', seriesOrder: 2 },
    { slug: 'ep-3', title: '세 번째 편', seriesOrder: 3 },
  ];

  it('renders a 1-line collapsed bar with >=44px toggle button and expands episode list on click', () => {
    const { container, getByRole, queryByText } = render(
      <SeriesRibbon
        series="소나기 디자인 시스템 만들기"
        issueNumber="02"
        seriesOrder={2}
        total={3}
        prev={entries[0]}
        next={entries[2]}
        entries={entries}
        currentSlug="ep-2"
      />
    );

    const toggle = getByRole('button', { name: /연재 목차/i });
    expect(toggle.className).toContain('min-h-11');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(container.querySelector('[data-series-ribbon-panel]')).toBeNull();

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(container.querySelector('[data-series-ribbon-panel]')).not.toBeNull();
    expect(queryByText('첫 번째 편')).not.toBeNull();
    expect(queryByText('세 번째 편')).not.toBeNull();

    // Collapse back
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('sets bidirectional data-vt-dir on normal clicks and ignores modifier clicks', () => {
    const { container, getByRole } = render(
      <SeriesRibbon
        series="소나기 디자인 시스템 만들기"
        issueNumber="02"
        seriesOrder={2}
        total={3}
        prev={entries[0]}
        next={entries[2]}
        entries={entries}
        currentSlug="ep-2"
      />
    );

    fireEvent.click(getByRole('button', { name: /연재 목차/i }));
    const nextLink = container.querySelector('[data-vt-trigger="next"]')!;

    // Modifier click must not mutate sessionStorage
    fireEvent.click(nextLink, { ctrlKey: true });
    expect(window.sessionStorage.getItem(VT_DIR_STORAGE_KEY)).toBeNull();

    // Plain click sets direction
    fireEvent.click(nextLink);
    expect(window.sessionStorage.getItem(VT_DIR_STORAGE_KEY)).toBe('next');
  });
});
