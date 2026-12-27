import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import {
  ArtNouveauBookplateSvg,
  resolveArtNouveauBookplate,
  resolveArticleBookplate,
  SeriesBookplateFrame,
  SeriesMarginBackdrop,
} from './ArtNouveauBookplate';
import { StandaloneMarginBackdrop } from './StandaloneMarginBackdrop';
import { ALL_BOOKPLATE_IDS, getBookplatePath } from './registry';
import { SeriesShelf } from '@/components/blog/SeriesShelf';
import type { SeriesSummary } from '@/lib/series';

describe('ArtNouveauBookplate & SeriesShelf 2-up layout', () => {
  it('resolves ISSUE 01 and ISSUE 02 to GP66 Art Nouveau bookplates and falls back for future issues', () => {
    expect(resolveArtNouveauBookplate('민들레 시각 언어와 설치작품')).toBe(
      'issue01'
    );
    expect(resolveArtNouveauBookplate('소나기 디자인 시스템 만들기')).toBe(
      'issue02'
    );
    expect(resolveArtNouveauBookplate('픽셀 퍼펙트 UI 엔지니어링 가이드')).toBeNull();
    expect(resolveArtNouveauBookplate('미래의 특집호 ISSUE 03')).toBeNull();
  });

  it('renders currentColor Art Nouveau SVG frames for ISSUE 01 & 02 with zero hardcoded hex colors', () => {
    const first = render(
      <SeriesBookplateFrame series="민들레 시각 언어와 설치작품" />
    );
    expect(
      first.container.querySelector('[data-bookplate-frame="issue01"]')
    ).not.toBeNull();
    expect(
      first.container.querySelector('[data-artnouveau-bookplate="issue01"]')
    ).not.toBeNull();
    expect(first.container.innerHTML).toContain('fill="currentColor"');
    expect(first.container.innerHTML).not.toMatch(/#[0-9a-fA-F]{3,6}/);

    const second = render(
      <SeriesBookplateFrame series="소나기 디자인 시스템 만들기" />
    );
    expect(
      second.container.querySelector('[data-bookplate-frame="issue02"]')
    ).not.toBeNull();
    expect(
      second.container.querySelector('[data-artnouveau-bookplate="issue02"]')
    ).not.toBeNull();
    expect(second.container.innerHTML).toContain('fill="currentColor"');
    expect(second.container.innerHTML).not.toMatch(/#[0-9a-fA-F]{3,6}/);
  });

  it('falls back cleanly to deterministic MonolinePlateSvg for any future unmatched ISSUE 03+', () => {
    const future = render(
      <SeriesBookplateFrame series="AI 디자인 동질화를 깨는 공학" />
    );
    expect(
      future.container.querySelector('[data-bookplate-fallback="monoline"]')
    ).not.toBeNull();
    expect(
      future.container.querySelector('[data-generative-seed]')
    ).not.toBeNull();
    expect(
      future.container.querySelector('[data-artnouveau-bookplate]')
    ).toBeNull();
  });

  it('renders left & mirrored-right backdrop wings for ISSUE 01/02 and null for unmatched series', () => {
    const backdrop = render(
      <SeriesMarginBackdrop series="민들레 시각 언어와 설치작품" />
    );
    const root = backdrop.container.querySelector(
      '[data-series-backdrop="issue01"]'
    );
    expect(root).not.toBeNull();
    expect(root?.getAttribute('aria-hidden')).toBe('true');
    expect(
      backdrop.container.querySelector('.mds-series-backdrop__wing--left')
    ).not.toBeNull();
    expect(
      backdrop.container.querySelector('.mds-series-backdrop__wing--right')
    ).not.toBeNull();

    const unmatched = render(
      <SeriesMarginBackdrop series="미래의 특집호 ISSUE 03" />
    );
    expect(unmatched.container.firstChild).toBeNull();
  });

  it('balances SeriesShelf into 2-up centered grid for 2 flagship monographs and 3-up for 3+ issues', () => {
    const twoIssues: SeriesSummary[] = [
      {
        series: '민들레 시각 언어와 설치작품',
        issueNumber: '01',
        total: 3,
        subtitle: '시각 언어 연재',
        editionTag: 'BRAND · MOTION',
        entries: [{ slug: 'mindulle-single-seed-symbol', title: 'EP 1', seriesOrder: 1 }],
      },
      {
        series: '소나기 디자인 시스템 만들기',
        issueNumber: '02',
        total: 5,
        subtitle: '디자인 시스템 연재',
        editionTag: 'DESIGN SYSTEM',
        entries: [{ slug: 'sonagi-design-system', title: 'EP 1', seriesOrder: 1 }],
      },
    ];

    const shelfTwo = render(<SeriesShelf seriesList={twoIssues} />);
    const gridTwo = shelfTwo.container.querySelector('[data-series-shelf]');
    expect(gridTwo?.className).toContain('lg:grid-cols-2');
    expect(gridTwo?.className).toContain('max-w-4xl');
    expect(gridTwo?.className).toContain('mx-auto');
    expect(
      shelfTwo.container.querySelector('[data-bookplate-frame="issue01"]')
    ).not.toBeNull();
    expect(
      shelfTwo.container.querySelector('[data-bookplate-frame="issue02"]')
    ).not.toBeNull();

    const threeIssues: SeriesSummary[] = [
      ...twoIssues,
      {
        series: '미래의 특집호 ISSUE 03',
        issueNumber: '03',
        total: 2,
        subtitle: '미래 연재',
        editionTag: 'SPECIAL ISSUE',
        entries: [{ slug: 'future-ep-1', title: 'Future EP 1', seriesOrder: 1 }],
      },
    ];
    const shelfThree = render(<SeriesShelf seriesList={threeIssues} />);
    const gridThree = shelfThree.container.querySelector('[data-series-shelf]');
    expect(gridThree?.className).toContain('lg:grid-cols-3');
    expect(
      shelfThree.container.querySelector('[data-bookplate-fallback="monoline"]')
    ).not.toBeNull();
  });

  it('resolves all 6 permanent GP66 Art Nouveau plates deterministically across topics and excludes design-system from systems', () => {
    // 1) Series match
    expect(
      resolveArticleBookplate({
        slug: 'atelier-sonagi-parasol-installation',
        series: '민들레 시각 언어와 설치작품',
      })
    ).toEqual({ id: 'issue01', label: 'ISSUE 01 · PLATE' });
    expect(
      resolveArticleBookplate({
        slug: 'mds-ed06-specimen-redesign',
        series: '소나기 디자인 시스템 만들기',
        tags: ['design-system', 'architecture'],
      })
    ).toEqual({ id: 'issue02', label: 'ISSUE 02 · PLATE' });

    // 2) Systems / AI / Backend / Infra match (excluding design-system)
    expect(
      resolveArticleBookplate({
        slug: 'cloudflare-workers-rag-pipeline',
        tags: ['ai', 'llm', 'cloudflare', 'workflow'],
      })
    ).toEqual({ id: 'systems', label: 'PLATE · SYSTEMS' });
    expect(
      resolveArticleBookplate({
        slug: 'distributed-database-notes',
        category: 'backend',
        tags: ['database', 'architecture'],
      })
    ).toEqual({ id: 'systems', label: 'PLATE · SYSTEMS' });

    // 3) Lexicon / Reference match
    expect(
      resolveArticleBookplate({
        slug: 'korean-design-vernacular',
        category: 'design',
        tags: ['design', 'typography', 'vernacular'],
      })
    ).toEqual({ id: 'lexicon', label: 'PLATE · LEXICON' });
    expect(
      resolveArticleBookplate({
        slug: 'editorial-copy-guide',
        category: 'REFERENCE',
      })
    ).toEqual({ id: 'lexicon', label: 'PLATE · LEXICON' });

    // 4) Engineering / UI match
    for (const slug of [
      'Pixel-Perfect-Intro',
      'Figma-AutoLayout-CSS-Flexbox',
      'Design-Token-Variables',
      'Component-Handoff-Pipeline',
      'UI-Typography-Criteria',
    ]) {
      expect(resolveArticleBookplate({ slug, category: 'design' })).toEqual({
        id: 'engineering',
        label: 'PLATE · ENGINEERING',
      });
    }

    // 5) Standalone Design System match (NOT misclassified as systems!)
    expect(
      resolveArticleBookplate({
        slug: 'custom-design-system-audit',
        category: 'design',
        tags: ['design-system', 'tokens'],
      })
    ).toEqual({ id: 'issue02', label: 'PLATE · SYSTEM' });

    // 6) Standalone Brand / Motion / Atelier match
    expect(
      resolveArticleBookplate({
        slug: 'mindulle-brand-study',
        category: 'design',
        tags: ['brand', 'motion'],
      })
    ).toEqual({ id: 'issue01', label: 'PLATE · BRAND' });

    // 7) Essay & default fallback (including The-Gardener with essay category)
    expect(
      resolveArticleBookplate({
        slug: 'The-Gardener',
        category: 'essay',
        tags: ['digital-garden', 'writing', 'design-system', 'mds'],
      })
    ).toEqual({ id: 'essay', label: 'PLATE · ESSAY' });
    expect(
      resolveArticleBookplate({
        slug: 'quiet-reflection',
      })
    ).toEqual({ id: 'essay', label: 'PLATE · ESSAY' });
  });

  it('verifies all 6 bookplate SVGs and StandaloneMarginBackdrop are pure currentColor with zero script, event handlers, or hex literals', () => {
    expect(ALL_BOOKPLATE_IDS).toEqual([
      'issue01',
      'issue02',
      'engineering',
      'lexicon',
      'essay',
      'systems',
    ]);

    for (const id of ALL_BOOKPLATE_IDS) {
      const pathD = getBookplatePath(id);
      expect(pathD.length).toBeGreaterThan(1000);

      const { container } = render(<ArtNouveauBookplateSvg id={id} />);
      const html = container.innerHTML;
      expect(
        container.querySelector(`[data-artnouveau-bookplate="${id}"]`)
      ).not.toBeNull();
      expect(html).toContain('fill="currentColor"');
      expect(html).not.toMatch(/<script/i);
      expect(html).not.toMatch(/\bon[a-z]+\s*=/i);
      expect(html).not.toMatch(/#[0-9a-fA-F]{3,6}/);

      const backdrop = render(<StandaloneMarginBackdrop plateId={id} />);
      const backdropRoot = backdrop.container.querySelector(
        `[data-standalone-backdrop="left"][data-bookplate-id="${id}"]`
      );
      expect(backdropRoot).not.toBeNull();
      expect(backdropRoot?.getAttribute('aria-hidden')).toBe('true');
      expect(backdropRoot?.innerHTML).toContain('fill="currentColor"');
      expect(backdropRoot?.innerHTML).not.toMatch(/#[0-9a-fA-F]{3,6}/);
    }
  });
});
