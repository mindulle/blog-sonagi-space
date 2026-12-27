import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import {
  resolveArtNouveauBookplate,
  SeriesBookplateFrame,
  SeriesMarginBackdrop,
} from './ArtNouveauBookplate';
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
});
