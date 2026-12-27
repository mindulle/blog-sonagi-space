import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { ArticleRightRail } from './ArticleRightRail';
import { getLocalGraphNeighbors } from '@/lib/relations';
import blogGraph from '@/public/blog-graph.json';

vi.mock('@mindulle/ui', () => ({
  useActiveSection: (ids: string[]) => ids[0] ?? '',
}));

describe('ArticleRightRail & RELATIONS MiniLocalGraph', () => {
  const sampleHeadings = [
    { id: 'sec-1', text: '1. 첫 번째 섹션', level: 2 },
    { id: 'sec-2', text: '2. 두 번째 섹션', level: 2 },
  ];

  const sampleRelations = [
    { slug: 'case-study-editorial-system', title: '민들레 발행지 케이스 스터디', kind: 'series' as const },
    { slug: 'mindulle-single-seed-symbol', title: '단일 씨앗 심볼 리뉴얼', kind: 'wikilink' as const },
  ];

  it('renders CONTENTS TOC and RELATIONS MiniLocalGraph when neighbors exist', () => {
    const { container } = render(
      <ArticleRightRail
        slug="mds-ed06-specimen-redesign"
        title="문서에서 표본집으로"
        headings={sampleHeadings}
        relations={sampleRelations}
        seriesContext={{
          series: '소나기 디자인 시스템 만들기',
          issueNumber: '02',
          seriesOrder: 5,
          total: 5,
          prev: { slug: 'case-study-editorial-system', title: '케이스 스터디', seriesOrder: 4 },
          entries: [],
        }}
      />
    );

    expect(container.querySelector('[data-article-right-rail]')).not.toBeNull();
    expect(container.querySelector('[data-rail-toc]')).not.toBeNull();
    expect(container.querySelector('[data-relations-graph]')).not.toBeNull();
    expect(container.querySelector('[data-rail-flip]')).not.toBeNull();
  });

  it('omits the RELATIONS box cleanly when an article has 0 connected neighbors', () => {
    const { container } = render(
      <ArticleRightRail
        slug="standalone-note"
        title="단독 에세이"
        headings={sampleHeadings}
        relations={[]}
        seriesContext={null}
      />
    );

    expect(container.querySelector('[data-rail-toc]')).not.toBeNull();
    expect(container.querySelector('[data-relations-graph]')).toBeNull();
    expect(container.querySelector('[data-rail-flip]')).toBeNull();
  });

  it('excludes unpublished notes from blog-graph.json and includes series-neighbor links', () => {
    const nodeIds = (blogGraph.nodes as Array<{ id: string }>).map((n) => n.id);
    expect(nodeIds).not.toContain('UXUI Portfolio Structure');

    // Flagship ISSUE 02 & standalone lexicon have clean published neighbors
    const issue02Neighbors = getLocalGraphNeighbors('mds-ed06-specimen-redesign');
    expect(issue02Neighbors.length).toBeGreaterThanOrEqual(2);

    const standaloneNeighbors = getLocalGraphNeighbors('korean-design-vernacular');
    expect(standaloneNeighbors.map((n) => n.slug)).toContain(
      'four-medium-design-grammar'
    );
    expect(standaloneNeighbors.map((n) => n.slug)).toContain(
      'mds-ed06-specimen-redesign'
    );
  });
});
