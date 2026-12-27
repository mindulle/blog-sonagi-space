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
  it('renders Art Nouveau margin backdrop, omits ArticleRightRail, keeps collapsible TOC & Series flip controls on serialized articles', () => {
    const note = getNoteBySlug('four-medium-design-grammar');
    expect(note).toBeTruthy();

    const { container } = render(
      <UnifiedDetail note={note!} backlinks={[]} isBlogView />
    );

    const layout = container.querySelector('.mds-article-layout');
    expect(layout?.getAttribute('data-reading-mode')).toBe('series');

    // Art Nouveau margin backdrop present for ISSUE 01
    expect(
      container.querySelector('[data-series-backdrop="issue01"]')
    ).not.toBeNull();

    // Right Sticky Rail & RELATIONS MiniLocalGraph completely omitted
    expect(container.querySelector('[data-article-right-rail]')).toBeNull();
    expect(container.querySelector('[data-relations-graph]')).toBeNull();

    // Top Series Ribbon & Left/Right edge flip controls kept
    expect(container.querySelector('[data-series-ribbon]')).not.toBeNull();
    expect(container.querySelector('[data-edge-flip="prev"]')).not.toBeNull();
    expect(container.querySelector('[data-edge-flip="next"]')).not.toBeNull();

    // Top Collapsible CONTENTS remains visible on ALL viewports (no xl:hidden)
    const tocHeading = Array.from(container.querySelectorAll('button')).find(
      (btn) => btn.textContent?.includes('CONTENTS • 목차 보기')
    );
    expect(tocHeading).toBeTruthy();
    const tocWrapper = tocHeading?.closest('div.mb-8');
    expect(tocWrapper?.className).not.toContain('xl:hidden');
  });

  it('renders Desktop Right Sticky Rail (CONTENTS + RELATIONS) and omits Art Nouveau backdrop on standalone articles', () => {
    const note = getNoteBySlug('korean-design-vernacular');
    expect(note).toBeTruthy();

    const { container } = render(
      <UnifiedDetail note={note!} backlinks={[]} isBlogView />
    );

    const layout = container.querySelector('.mds-article-layout');
    expect(layout?.getAttribute('data-reading-mode')).toBe('standalone');

    // No Art Nouveau margin backdrop, no Series ribbon/flip
    expect(container.querySelector('[data-series-backdrop]')).toBeNull();
    expect(container.querySelector('[data-series-ribbon]')).toBeNull();
    expect(container.querySelector('[data-edge-flip]')).toBeNull();

    // Right Sticky Rail with CONTENTS TOC & RELATIONS MiniLocalGraph rendered
    expect(container.querySelector('[data-article-right-rail]')).not.toBeNull();
    expect(container.querySelector('[data-rail-toc]')).not.toBeNull();
    expect(container.querySelector('[data-relations-graph]')).not.toBeNull();

    // Inline collapsible TOC stays xl:hidden so desktop has zero duplicate TOC
    const tocHeading = Array.from(container.querySelectorAll('button')).find(
      (btn) => btn.textContent?.includes('CONTENTS • 목차 보기')
    );
    expect(tocHeading).toBeTruthy();
    const tocWrapper = tocHeading?.closest('div.mb-8');
    expect(tocWrapper?.className).toContain('xl:hidden');
  });
});
