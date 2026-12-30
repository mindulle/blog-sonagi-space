import { describe, it, expect } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { NotesGarden } from './NotesGarden';
import { HomeArchiveWithPreview } from './HomeArchiveWithPreview';
import { GazetteMasthead } from '@/components/editorial/GazetteMasthead';
import {
  ArtNouveauBookplateSvg,
  ALL_BOOKPLATE_IDS,
  type BookplateId,
} from '@/components/editorial/bookplates';
import ProjectsPage from '@/app/projects/page';
import { getAllNotes } from '@/lib/notes';

describe('NotesGarden single-row archive & editorial format column', () => {
  it('renders a single calm filter bar without legacy topic row or graph button, and shows FORMAT + READ columns', () => {
    const published = getAllNotes().filter((n) => n.published);
    const { container, getByPlaceholderText, getByText } = render(
      <NotesGarden initialNotes={published} />
    );

    // No redundant second topic filter bar or legacy knowledge graph button
    expect(container.textContent).not.toContain('All Sections');
    expect(container.textContent).not.toContain('Design Systems');
    expect(container.textContent).not.toContain('지식 지도');

    // Clean single filter row with format tabs + search input
    expect(container.querySelector('[data-notes-filter-bar]')).not.toBeNull();
    expect(getByPlaceholderText('Search index...')).toBeTruthy();

    // Meaningful FORMAT & READ columns instead of repetitive SECTION / DESIGN
    expect(container.textContent).toContain('FORMAT');
    expect(container.textContent).toContain('READ');
    expect(container.textContent).not.toContain('SECTION');
    expect(container.textContent).toContain('ISSUE 02 · EP 05');
    expect(container.textContent).toContain('ISSUE 01 · EP 03');
    expect(container.textContent).toContain('REFERENCE');
    expect(container.textContent).toContain('ESSAY');
    expect(container.textContent).toMatch(/\d+ MIN/);

    // Clicking ESSAY filters cleanly
    const essayBtn = getByText(/^ESSAY \(\d+\)$/);
    fireEvent.click(essayBtn);
    const rows = container.querySelectorAll('ul > li');
    expect(rows.length).toBe(1);
  });
});

describe('GazetteMasthead mobile craft', () => {
  it('hides redundant middle MINDULLE JOURNAL on < sm and applies balanced subtitle wrapping', () => {
    const { container } = render(
      <GazetteMasthead vol="ED. 06" issue="SPECIAL ISSUES" dateStr="Dec 27, 2026" />
    );

    const middleLabel = Array.from(container.querySelectorAll('span')).find(
      (el) => el.textContent?.trim() === 'MINDULLE JOURNAL'
    );
    expect(middleLabel).toBeTruthy();
    expect(middleLabel?.className).toContain('hidden');
    expect(middleLabel?.className).toContain('sm:inline');

    const subtitle = Array.from(container.querySelectorAll('p')).find((el) =>
      el.textContent?.includes('에디토리얼 저널')
    );
    expect(subtitle).toBeTruthy();
    expect(subtitle?.className).toContain('text-balance');
    expect(subtitle?.className).toContain('break-keep');
  });
});

describe('HomeArchiveWithPreview 6-Plate Art Nouveau bookplate & non-truncating codes', () => {
  it('renders cohesive GP66 Art Nouveau engravings for EVERY row (engineering, essay, lexicon, systems, issue01, issue02) with zero plain geometric boxes', () => {
    const items = [
      {
        slug: 'Pixel-Perfect-Intro',
        dateLabel: '2026-09-13',
        categoryLabel: 'design',
        title: '픽셀 퍼펙트의 새로운 정의',
        excerpt: '수학적 시스템으로 전환하기',
      },
      {
        slug: 'The-Gardener',
        dateLabel: '2025-11-12',
        categoryLabel: 'essay',
        title: '사유의 기록과 집필 원칙',
        excerpt: '정원사의 집필 원칙',
        tags: ['digital-garden', 'writing', 'design-system'],
      },
      {
        slug: 'korean-design-vernacular',
        dateLabel: '2026-12-27',
        categoryLabel: 'design',
        title: '한국어 디자인 현장 표현 사전',
        excerpt: '감각어를 토큰으로 번역하기',
        tags: ['vernacular', 'typography'],
      },
      {
        slug: 'ai-agent-workflow-systems',
        dateLabel: '2026-12-27',
        categoryLabel: 'systems',
        title: '에이전트 워크플로우 시스템',
        excerpt: '분산 에이전트 파이프라인',
        tags: ['ai', 'agent', 'workflow'],
      },
      {
        slug: 'design-system-shape-color-semantics',
        dateLabel: '2026-08-29',
        categoryLabel: 'design',
        title: '디자인 시스템의 형태와 색상 의미론',
        excerpt: '형태와 색상 의미론',
        series: '소나기 디자인 시스템 만들기',
      },
      {
        slug: 'mindulle-single-seed-symbol',
        dateLabel: '2026-12-21',
        categoryLabel: 'design',
        title: '비 오면 파라솔, 바람 불면 홀씨',
        excerpt: '단일 씨앗 심볼 리뉴얼',
        series: '민들레 시각 언어와 설치작품',
      },
    ];

    const plateMap: Partial<Record<BookplateId, React.ReactNode>> = {};
    for (const id of ALL_BOOKPLATE_IDS) {
      plateMap[id] = <ArtNouveauBookplateSvg id={id} />;
    }

    const { container } = render(
      <HomeArchiveWithPreview items={items} plateMap={plateMap} />
    );
    const preview = container.querySelector('[data-home-plate-preview]');

    // Initial row (Pixel-Perfect-Intro) -> engineering Art Nouveau engraving (NO plain MonolinePlateSvg)
    expect(preview?.textContent).toContain('PLATE · ENGINEERING');
    expect(
      preview?.querySelector('[data-artnouveau-bookplate="engineering"]')
    ).not.toBeNull();
    expect(preview?.querySelector('[data-plate-variant]')).toBeNull();

    // Hover The-Gardener -> essay Art Nouveau engraving
    fireEvent.mouseEnter(
      container.querySelector('[data-archive-row="The-Gardener"]')!
    );
    expect(preview?.textContent).toContain('PLATE · ESSAY');
    expect(
      preview?.querySelector('[data-artnouveau-bookplate="essay"]')
    ).not.toBeNull();

    // Hover korean-design-vernacular -> lexicon Art Nouveau engraving
    fireEvent.mouseEnter(
      container.querySelector('[data-archive-row="korean-design-vernacular"]')!
    );
    expect(preview?.textContent).toContain('PLATE · LEXICON');
    expect(
      preview?.querySelector('[data-artnouveau-bookplate="lexicon"]')
    ).not.toBeNull();

    // Hover AI/Systems row -> systems Art Nouveau engraving
    fireEvent.mouseEnter(
      container.querySelector('[data-archive-row="ai-agent-workflow-systems"]')!
    );
    expect(preview?.textContent).toContain('PLATE · SYSTEMS');
    expect(
      preview?.querySelector('[data-artnouveau-bookplate="systems"]')
    ).not.toBeNull();

    // Hover ISSUE 02 item -> ArtNouveauBookplate issue02 + ISSUE 02 · PLATE
    fireEvent.mouseEnter(
      container.querySelector(
        '[data-archive-row="design-system-shape-color-semantics"]'
      )!
    );
    expect(preview?.textContent).toContain('ISSUE 02 · PLATE');
    expect(
      preview?.querySelector('[data-artnouveau-bookplate="issue02"]')
    ).not.toBeNull();

    // Hover ISSUE 01 item -> ArtNouveauBookplate issue01 + ISSUE 01 · PLATE
    fireEvent.mouseEnter(
      container.querySelector(
        '[data-archive-row="mindulle-single-seed-symbol"]'
      )!
    );
    expect(preview?.textContent).toContain('ISSUE 01 · PLATE');
    expect(
      preview?.querySelector('[data-artnouveau-bookplate="issue01"]')
    ).not.toBeNull();
  });
});

describe('/projects current ecosystem facts', () => {
  it('reflects live Atelier, ED. 06 specimen, Factcheck Workbench, and Sonagi Draw with zero stale 3D or retired links', () => {
    const { container } = render(<ProjectsPage />);
    const text = container.textContent || '';
    const html = container.innerHTML;

    expect(text).toContain('atelier.sonagi.space');
    expect(text).toContain('60fps 2D generative installation');
    expect(text).toContain('293 W3C DTCG tokens, 22 UI primitives');
    expect(text).toContain('Factcheck Workbench');
    expect(text).toContain('check.sonagi.space');
    expect(text).toContain('Sonagi Draw');
    expect(text).toContain('draw.sonagi.space');
    expect(text).toContain('Special Issues monographs');

    expect(text).not.toContain('3D cinematic portfolio');
    expect(text).not.toContain('garden archive');
    expect(html).not.toMatch(/code\.sonagi\.space|ide\.sonagi\.space|\.lab\.sonagi\.space/i);
  });
});
