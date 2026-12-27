import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { Header } from './Header';
import { getAllNotes } from '@/lib/notes';
import { getAllSeries, SERIES_EDITORIAL_META } from '@/lib/series';

let mockPathname = '/';
const mockPush = vi.fn();

vi.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
  useRouter: () => ({ push: mockPush }),
}));

const SERIES_SLUGS = [
  'four-medium-design-grammar',
  'mds-ed06-specimen-redesign',
  '한글-연재-슬러그',
];

function getDesktopNavLink(container: HTMLElement, label: string) {
  const nav = container.querySelector('nav[aria-label="주요 내비게이션"]');
  return Array.from(nav?.querySelectorAll('a') ?? []).find(
    (a) => a.textContent?.trim() === label
  );
}

describe('Header active navigation state for Series vs Standalone notes', () => {
  it('highlights 연재 (and not 기록) when viewing a serialized /notes/[slug]', () => {
    mockPathname = '/notes/four-medium-design-grammar';
    const { container } = render(<Header seriesSlugs={SERIES_SLUGS} />);

    const seriesLink = getDesktopNavLink(container, '연재');
    const notesLink = getDesktopNavLink(container, '기록');

    expect(seriesLink?.getAttribute('aria-current')).toBe('page');
    expect(seriesLink?.getAttribute('data-active')).toBe('true');
    expect(notesLink?.getAttribute('aria-current')).toBeNull();
    expect(notesLink?.getAttribute('data-active')).toBe('false');
  });

  it('decodes percent-encoded slugs when matching serialized notes', () => {
    mockPathname = `/notes/${encodeURIComponent('한글-연재-슬러그')}`;
    const { container } = render(<Header seriesSlugs={SERIES_SLUGS} />);

    const seriesLink = getDesktopNavLink(container, '연재');
    const notesLink = getDesktopNavLink(container, '기록');

    expect(seriesLink?.getAttribute('aria-current')).toBe('page');
    expect(notesLink?.getAttribute('aria-current')).toBeNull();
  });

  it('highlights 기록 (and not 연재) on standalone /notes/[slug] and /notes index', () => {
    for (const path of ['/notes/The-Gardener', '/notes']) {
      mockPathname = path;
      const { container } = render(<Header seriesSlugs={SERIES_SLUGS} />);

      const seriesLink = getDesktopNavLink(container, '연재');
      const notesLink = getDesktopNavLink(container, '기록');

      expect(notesLink?.getAttribute('aria-current')).toBe('page');
      expect(notesLink?.getAttribute('data-active')).toBe('true');
      expect(seriesLink?.getAttribute('aria-current')).toBeNull();
      expect(seriesLink?.getAttribute('data-active')).toBe('false');
    }
  });

  it('highlights 연재 on /series and /series/[id] routes', () => {
    for (const path of [
      '/series',
      `/series/${encodeURIComponent('민들레 시각 언어와 설치작품')}`,
    ]) {
      mockPathname = path;
      const { container } = render(<Header seriesSlugs={SERIES_SLUGS} />);

      const seriesLink = getDesktopNavLink(container, '연재');
      const notesLink = getDesktopNavLink(container, '기록');

      expect(seriesLink?.getAttribute('aria-current')).toBe('page');
      expect(notesLink?.getAttribute('aria-current')).toBeNull();
    }
  });

  it('renders 3-axis center navigation (기록 · 연재 · 프로젝트) without 검색 link and provides a >=44px search trigger button', () => {
    mockPathname = '/';
    const { container } = render(<Header seriesSlugs={SERIES_SLUGS} />);

    const desktopNav = container.querySelector('nav[aria-label="주요 내비게이션"]');
    const desktopLabels = Array.from(desktopNav?.querySelectorAll('a') ?? []).map(
      (a) => a.textContent?.trim()
    );
    expect(desktopLabels).toEqual(['기록', '연재', '프로젝트']);

    const mobileNav = container.querySelector('nav[aria-label="모바일 메뉴"]');
    const mobileLabels = Array.from(mobileNav?.querySelectorAll('a') ?? []).map(
      (a) => a.textContent?.replace(/^\d+\s*/, '').trim()
    );
    expect(mobileLabels).toEqual(['기록', '연재', '프로젝트']);

    const trigger = container.querySelector('button[data-search-trigger]');
    expect(trigger).not.toBeNull();
    expect(trigger?.className).toContain('min-h-11');
    expect(trigger?.className).toContain('min-w-11');
    expect(trigger?.getAttribute('aria-label')).toContain('⌘K');

    const inner = container.querySelector('.mds-topbar__inner');
    expect(inner?.className).toContain('px-3');
    expect(inner?.className).toContain('sm:px-6');
    expect(container.querySelector('.mds-topbar__brand')).not.toBeNull();
    expect(container.querySelector('.mds-topbar__actions')).not.toBeNull();
  });

  it('opens SearchModal on ⌘K and / (ignoring / inside inputs), filters live, navigates on ArrowDown+Enter, closes on Escape, and excludes unpublished notes', () => {
    mockPathname = '/';
    const published = getAllNotes().filter((n) => n.published);
    const searchNotes = published.map((n) => ({
      slug: n.slug,
      title: n.title,
      excerpt: n.excerpt || '',
      series: n.series || undefined,
      issueNumber: n.series
        ? SERIES_EDITORIAL_META[n.series]?.issueNumber
        : undefined,
      seriesOrder: n.seriesOrder,
      tags: n.tags || [],
      category: n.category || undefined,
    }));
    const searchSeries = getAllSeries().map((s) => ({
      series: s.series,
      issueNumber: s.issueNumber,
      subtitle: s.subtitle,
      total: s.total,
    }));

    expect(searchNotes.some((n) => n.slug === 'UXUI Portfolio Structure')).toBe(
      false
    );

    const onSearchNavigate = vi.fn();
    const { container, queryByRole } = render(
      <div>
        <Header
          seriesSlugs={SERIES_SLUGS}
          searchNotes={searchNotes}
          searchSeries={searchSeries}
          onSearchNavigate={onSearchNavigate}
        />
        <input data-testid="external-input" type="text" />
      </div>
    );

    // Pressing '/' inside an external input must NOT open the modal
    const externalInput = container.querySelector(
      '[data-testid="external-input"]'
    ) as HTMLInputElement;
    externalInput.focus();
    fireEvent.keyDown(externalInput, { key: '/', bubbles: true });
    expect(queryByRole('dialog')).toBeNull();

    // Pressing '/' on document body opens the modal
    externalInput.blur();
    fireEvent.keyDown(window, { key: '/' });
    expect(queryByRole('dialog')).not.toBeNull();

    // Escape closes the modal
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(queryByRole('dialog')).toBeNull();

    // ⌘K opens the modal
    fireEvent.keyDown(window, { key: 'k', metaKey: true });
    const dialog = queryByRole('dialog');
    expect(dialog).not.toBeNull();
    expect(dialog?.textContent).not.toContain('UXUI Portfolio Structure');

    // Live filtering finds Special Issue + Dispatches
    const searchInput = dialog?.querySelector(
      'input[data-search-input]'
    ) as HTMLInputElement;
    fireEvent.change(searchInput, { target: { value: '민들레' } });

    const options = Array.from(
      dialog?.querySelectorAll('[role="option"]') ?? []
    );
    expect(options.length).toBeGreaterThanOrEqual(2);
    expect(options[0].getAttribute('data-selected')).toBe('true');

    // ArrowDown moves selection to second item, Enter navigates directly
    fireEvent.keyDown(searchInput, { key: 'ArrowDown' });
    const updatedOptions = Array.from(
      dialog?.querySelectorAll('[role="option"]') ?? []
    );
    expect(updatedOptions[1].getAttribute('data-selected')).toBe('true');

    fireEvent.keyDown(searchInput, { key: 'Enter' });
    expect(onSearchNavigate).toHaveBeenCalledTimes(1);
    expect(onSearchNavigate.mock.calls[0][0]).toMatch(/^\/(notes|series)\//);
    expect(queryByRole('dialog')).toBeNull();
  });
});
