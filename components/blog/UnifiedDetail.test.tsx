import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { UnifiedDetail } from './UnifiedDetail';
import { getNoteBySlug } from '@/lib/notes';

vi.mock('./MDXContent', () => ({
  MDXContent: ({ content }: { content: string }) => (
    <div data-testid="mdx-content">{content.slice(0, 60)}</div>
  ),
}));

vi.mock('./LocalGraph', () => ({
  LocalGraph: () => <div data-testid="local-graph" />,
}));

vi.mock('@mindulle/ui', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@mindulle/ui')>();
  return {
    ...actual,
    useActiveSection: (ids: string[]) => ids[0] ?? '',
  };
});

describe('UnifiedDetail Series vs Standalone Reading Split', () => {
  it('renders Art Nouveau margin backdrop, omits ArticleRightRail & top collapsible TOC, and keeps Series ribbon/flip/nav on serialized articles', () => {
    const note = getNoteBySlug('four-medium-design-grammar');
    expect(note).toBeTruthy();

    const { container } = render(
      <UnifiedDetail note={note!} backlinks={[]} isBlogView />
    );

    const layout = container.querySelector('.mds-article-layout');
    expect(layout?.getAttribute('data-reading-mode')).toBe('series');

    // Top-left backlink points to the monograph page (/series/<series>) instead of /notes
    const backlink = container.querySelector('a[data-article-backlink="series"]');
    expect(backlink).not.toBeNull();
    expect(backlink?.getAttribute('href')).toBe(
      `/series/${encodeURIComponent('민들레 시각 언어와 설치작품')}`
    );
    expect(backlink?.textContent).toContain('ISSUE 01');

    // Art Nouveau margin backdrop present for ISSUE 01; standalone left backdrop omitted
    expect(
      container.querySelector('[data-series-backdrop="issue01"]')
    ).not.toBeNull();
    expect(container.querySelector('[data-standalone-backdrop]')).toBeNull();

    // Right Sticky Rail & RELATIONS MiniLocalGraph completely omitted
    expect(container.querySelector('[data-article-right-rail]')).toBeNull();
    expect(container.querySelector('[data-relations-graph]')).toBeNull();

    // Top Series Ribbon & Left/Right edge flip controls kept
    expect(container.querySelector('[data-series-ribbon]')).not.toBeNull();
    expect(container.querySelector('[data-edge-flip="prev"]')).not.toBeNull();
    expect(container.querySelector('[data-edge-flip="next"]')).not.toBeNull();

    // Streamlined bottom SeriesNav keeps monograph link & Prev/Next triggers, omits redundant episode list
    const bottomSeriesNav = container.querySelector('[data-series-nav]');
    expect(bottomSeriesNav).not.toBeNull();
    expect(bottomSeriesNav?.querySelector('ul')).toBeNull();
    expect(
      bottomSeriesNav?.querySelector('[data-series-monograph-link]')
    ).not.toBeNull();
    expect(
      bottomSeriesNav?.querySelector('a[data-vt-trigger="prev"]')
    ).not.toBeNull();
    expect(
      bottomSeriesNav?.querySelector('a[data-vt-trigger="next"]')
    ).not.toBeNull();

    // Top Collapsible CONTENTS omitted on serialized articles (no stacked TOC below SeriesRibbon)
    const tocHeading = Array.from(container.querySelectorAll('button')).find(
      (btn) => btn.textContent?.includes('CONTENTS • 목차 보기')
    );
    expect(tocHeading).toBeUndefined();
  });

  it('renders Left-Margin Vienna Secession ornament, Desktop Right Sticky Rail (CONTENTS + RELATIONS), and omits Series backdrop on standalone articles', () => {
    const note = getNoteBySlug('korean-design-vernacular');
    expect(note).toBeTruthy();

    const { container } = render(
      <UnifiedDetail note={note!} backlinks={[]} isBlogView />
    );

    const layout = container.querySelector('.mds-article-layout');
    expect(layout?.getAttribute('data-reading-mode')).toBe('standalone');

    // Top-left backlink points to /notes (ALL DISPATCHES) on standalone articles
    const backlink = container.querySelector('a[data-article-backlink="notes"]');
    expect(backlink).not.toBeNull();
    expect(backlink?.getAttribute('href')).toBe('/notes');
    expect(backlink?.textContent).toContain('ALL DISPATCHES');

    // Left-margin standalone topic Art Nouveau bookplate (lexicon for korean-design-vernacular, currentColor, zero hex, aria-hidden)
    const standaloneBackdrop = container.querySelector(
      '[data-standalone-backdrop="left"]'
    );
    expect(standaloneBackdrop).not.toBeNull();
    expect(standaloneBackdrop?.getAttribute('data-bookplate-id')).toBe(
      'lexicon'
    );
    expect(standaloneBackdrop?.getAttribute('aria-hidden')).toBe('true');
    expect(standaloneBackdrop?.innerHTML).toContain('currentColor');
    expect(standaloneBackdrop?.innerHTML).not.toMatch(/#[0-9a-fA-F]{3,6}/);

    // No Series Art Nouveau margin backdrop, no Series ribbon/flip
    expect(container.querySelector('[data-series-backdrop]')).toBeNull();
    expect(container.querySelector('[data-series-ribbon]')).toBeNull();
    expect(container.querySelector('[data-edge-flip]')).toBeNull();

    // Right Sticky Rail with CONTENTS TOC (sleek scrollbar) & RELATIONS MiniLocalGraph rendered
    expect(container.querySelector('[data-article-right-rail]')).not.toBeNull();
    const railToc = container.querySelector('[data-rail-toc]');
    expect(railToc).not.toBeNull();
    expect(railToc?.querySelector('.mds-rail-scroll')).not.toBeNull();
    expect(container.querySelector('[data-relations-graph]')).not.toBeNull();

    // Inline collapsible TOC stays xl:hidden so desktop has zero duplicate TOC
    const tocHeading = Array.from(container.querySelectorAll('button')).find(
      (btn) => btn.textContent?.includes('CONTENTS • 목차 보기')
    );
    expect(tocHeading).toBeTruthy();
    const tocWrapper = tocHeading?.closest('div.mb-8');
    expect(tocWrapper?.className).toContain('xl:hidden');

    // Distinct category badge & #tag chips use compact .mds-meta-chip (invisible >=44px ::after tap area, no min-h-11 wrap bloat)
    const categoryLink = container.querySelector(
      'a[href="/notes?category=design"]'
    );
    expect(categoryLink).not.toBeNull();
    expect(categoryLink?.className).toContain('inline-flex');
    expect(categoryLink?.className).toContain('mds-meta-chip');
    expect(categoryLink?.className).not.toContain('min-h-11');

    const tagLinks = Array.from(
      container.querySelectorAll('a[data-article-tag]')
    );
    expect(tagLinks.length).toBeGreaterThan(0);
    for (const tagLink of tagLinks) {
      expect(tagLink.className).toContain('mds-meta-chip');
      expect(tagLink.className).not.toContain('min-h-11');
    }
  });

  it('omits duplicate category badge when dispatch label already matches note category (e.g. ESSAY on The-Gardener)', () => {
    const note = getNoteBySlug('The-Gardener');
    expect(note).toBeTruthy();

    const { container } = render(
      <UnifiedDetail note={note!} backlinks={[]} isBlogView />
    );

    const header = container.querySelector('header');
    expect(header?.textContent).toContain('ESSAY');
    expect(
      header?.querySelector('a[href="/notes?category=essay"]')
    ).toBeNull();

    // Standalone essay (The-Gardener) renders essay Art Nouveau left-margin backdrop + Right Rail
    expect(
      container.querySelector(
        '[data-standalone-backdrop="left"][data-bookplate-id="essay"]'
      )
    ).not.toBeNull();
    expect(container.querySelector('[data-article-right-rail]')).not.toBeNull();
  });

  it('renders engineering Art Nouveau left-margin backdrop + Right Sticky Rail on standalone Pixel-Perfect-Intro', () => {
    const note = getNoteBySlug('Pixel-Perfect-Intro');
    expect(note).toBeTruthy();

    const { container } = render(
      <UnifiedDetail note={note!} backlinks={[]} isBlogView />
    );

    expect(
      container.querySelector(
        '[data-standalone-backdrop="left"][data-bookplate-id="engineering"]'
      )
    ).not.toBeNull();
    expect(container.querySelector('[data-article-right-rail]')).not.toBeNull();
    expect(container.querySelector('[data-series-backdrop]')).toBeNull();
  });
});
