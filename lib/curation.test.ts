import { describe, it, expect } from 'vitest';
import {
  curateFrontPageNotes,
  getFrontPagePresentation,
  getLatestPublishedDate,
} from './curation';
import type { Note } from './notes';

function makeNote(
  overrides: Partial<Note> & { slug: string; title: string }
): Note {
  return {
    tags: [],
    created: '2026-09-01',
    excerpt: '테스트 요약입니다.',
    status: 'evergreen',
    published: true,
    category: 'design',
    ...overrides,
  };
}

describe('Front-Page Editorial Curation', () => {
  const sampleCorpus: Note[] = [
    makeNote({
      slug: 'mds-ed06-specimen-redesign',
      title:
        '문서에서 표본집으로 — design.sonagi.space를 체험형 에디토리얼 디자인 시스템(ED. 06)으로 다시 짓기',
      created: '2026-12-27',
      publishedDate: '2026-12-27',
      series: '소나기 디자인 시스템 만들기',
      seriesOrder: 7,
    }),
    makeNote({
      slug: 'korean-design-vernacular',
      title:
        '한국어 디자인 현장 표현 사전 — 감각어를 CSS 토큰과 모션 곡선으로 번역하기',
      created: '2026-12-27',
      publishedDate: '2026-12-27',
      tags: ['vernacular', 'design'],
    }),
    makeNote({
      slug: 'atelier-sonagi-parasol-installation',
      title:
        '소나기 파라솔에서 초승달과 열기구까지 — 2,600개 필라멘트로 빚은 순수 웹 설치작품',
      created: '2026-12-23',
    }),
    makeNote({
      slug: 'four-medium-design-grammar',
      title:
        '4대 매체의 시각·모션 문법 — 프로덕트 UI, 에디토리얼 웹, 모션그래픽, 게임 VFX의 경계',
      created: '2026-12-22',
    }),
    makeNote({
      slug: 'mindulle-single-seed-symbol',
      title:
        '비 오면 파라솔, 바람 불면 홀씨 — 민들레 단일 씨앗 심볼 리뉴얼 기록',
      created: '2026-12-21',
    }),
    makeNote({
      slug: 'case-study-editorial-system',
      title: '조판 규칙을 코드로 강제한 지면 — 민들레 정원 케이스 스터디',
      created: '2026-11-20',
    }),
    makeNote({
      slug: 'Figma-AutoLayout-CSS-Flexbox',
      title: 'Figma 오토레이아웃과 CSS Flexbox의 완벽한 1:1 매칭 가이드',
      created: '2026-09-13',
    }),
    makeNote({
      slug: 'Pixel-Perfect-Intro',
      title: '픽셀 퍼펙트의 새로운 정의: 장인의 눈대중에서 수학적 시스템으로',
      created: '2026-09-13',
    }),
    makeNote({
      slug: 'UI-Typography-Criteria',
      title: 'UI Typography Criteria',
      created: '2026-09-02',
    }),
    makeNote({
      slug: 'design-system-shape-color-semantics',
      title: '디자인 시스템의 형태와 색상 의미론 (Shape and Color Semantics)',
      created: '2026-08-29',
    }),
    makeNote({
      slug: 'The-Gardener',
      title: 'The Gardener: 디지털 정원사의 철학과 집필 원칙',
      created: '2025-11-12',
      category: 'essay',
    }),
    makeNote({
      slug: '건강한_이별_연민이_거둬지는_순간',
      title: '건강한 이별: 연민이 거둬지는 순간, 조용한 단절이 시작된다',
      created: '2026-09-29',
      category: 'essay',
    }),
    makeNote({
      slug: 'Sample-Series-Part-1',
      title: '샘플 시리즈 1편: 시작하기',
      created: '',
      category: 'development',
    }),
  ];

  it('features the newest 2026-12-27 essays in FEATURED DISPATCHES with zero duplicates', () => {
    const curated = curateFrontPageNotes(sampleCorpus);
    expect(curated.leadNote?.slug).toBe('atelier-sonagi-parasol-installation');
    expect(curated.subNotes.map((n) => n.slug)).toEqual([
      'four-medium-design-grammar',
      'mindulle-single-seed-symbol',
    ]);
    expect(curated.sideNotes.map((n) => n.slug)).toEqual([
      'mds-ed06-specimen-redesign',
      'korean-design-vernacular',
      'case-study-editorial-system',
    ]);

    const allPlaced = [
      curated.leadNote?.slug,
      ...curated.subNotes.map((n) => n.slug),
      ...curated.sideNotes.map((n) => n.slug),
      ...curated.archiveNotes.map((n) => n.slug),
    ].filter(Boolean);
    expect(new Set(allPlaced).size).toBe(allPlaced.length);
  });

  it('moves Figma Flexbox tutorial to archive and excludes sample test notes from front page', () => {
    const curated = curateFrontPageNotes(sampleCorpus);
    const frontSlugs = [
      curated.leadNote?.slug,
      ...curated.subNotes.map((n) => n.slug),
      ...curated.sideNotes.map((n) => n.slug),
    ];
    expect(frontSlugs).not.toContain('Figma-AutoLayout-CSS-Flexbox');
    expect(curated.archiveNotes.map((n) => n.slug)).toContain(
      'Figma-AutoLayout-CSS-Flexbox'
    );
    expect(curated.archiveNotes.map((n) => n.slug)).not.toContain(
      'Sample-Series-Part-1'
    );
  });

  it('polishes bilingual front-page presentation while keeping slugs intact', () => {
    const typographyNote = sampleCorpus.find(
      (n) => n.slug === 'UI-Typography-Criteria'
    )!;
    const presentation = getFrontPagePresentation(typographyNote);
    expect(presentation.kicker).toBe('UI Typography Criteria');
    expect(presentation.title).toContain('타이포그래피');
  });

  it('computes latest edition date across all published notes even when leadNote is pinned earlier', () => {
    const withNewerDispatch: Note[] = [
      ...sampleCorpus,
      makeNote({
        slug: 'mds-ed06-specimen-redesign',
        title: 'ED. 06 표본집 리디자인',
        created: '2026-12-27',
        publishedDate: '2026-12-27',
      }),
      makeNote({
        slug: 'unpublished-future-draft',
        title: '미공개 초안',
        created: '2027-01-15',
        publishedDate: '2027-01-15',
        published: false,
      }),
    ];
    expect(getLatestPublishedDate(withNewerDispatch)).toBe('2026-12-27');
  });
});
