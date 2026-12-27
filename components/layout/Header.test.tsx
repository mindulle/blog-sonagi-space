import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { Header } from './Header';

let mockPathname = '/';

vi.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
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
});
