import type { Note } from './notes';
import { SERIES_EDITORIAL_META } from './series';

/**
 * Front-page editorial curation order.
 *
 * Without deleting any note routes or altering markdown bodies, curate the
 * Front Page so design-craft, typography, and special-issues essays lead the
 * broadsheet edition while technical guides live cleanly in the archive index.
 */
const FRONT_PAGE_LEAD_SLUG = 'atelier-sonagi-parasol-installation';

const FRONT_PAGE_SUB_SLUGS = [
  'four-medium-design-grammar',
  'mindulle-single-seed-symbol',
] as const;

const FRONT_PAGE_SIDE_SLUGS = [
  'mds-ed06-specimen-redesign',
  'korean-design-vernacular',
  'case-study-editorial-system',
] as const;

const FRONT_PAGE_ARCHIVE_ORDER = [
  'Pixel-Perfect-Intro',
  'The-Gardener',
  'UI-Typography-Criteria',
  'design-system-shape-color-semantics',
  'Component-Handoff-Pipeline',
  'Design-Token-Variables',
  'Figma-AutoLayout-CSS-Flexbox',
  'sonagi-design-system',
  'sonagi-design-system-blog',
] as const;

/** Publishing test fixtures and unpublished drafts kept off the curated front page. */
const FRONT_PAGE_EXCLUDED_SLUGS = new Set([
  'Sample-Series-Part-1',
  'Sample-Series-Part-2',
  'UXUI Portfolio Structure',
  '건강한_이별_연민이_거둬지는_순간',
]);

export interface FrontPageTitlePresentation {
  kicker?: string;
  title: string;
}

const FRONT_PAGE_TITLE_OVERRIDES: Record<string, FrontPageTitlePresentation> = {
  'mds-ed06-specimen-redesign': {
    kicker: 'MDS ED. 06 Finale',
    title:
      '문서에서 표본집으로 — design.sonagi.space를 체험형 에디토리얼 디자인 시스템(ED. 06)으로 다시 짓기',
  },
  'korean-design-vernacular': {
    kicker: 'Design Field Lexicon',
    title:
      '한국어 디자인 현장 표현 사전 — 감각어를 CSS 토큰과 모션 곡선으로 번역하기',
  },
  'atelier-sonagi-parasol-installation': {
    kicker: '2,600개 필라멘트로 빚은 순수 웹 설치작품',
    title: '소나기 파라솔에서 초승달과 열기구까지',
  },
  'four-medium-design-grammar': {
    kicker: 'Design & Motion Grammar',
    title: '4대 매체의 시각·모션 문법: 프로덕트 UI에서 게임 VFX까지의 경계',
  },
  'mindulle-single-seed-symbol': {
    kicker: 'Brand Identity Renewal',
    title: '비 오면 파라솔, 바람 불면 홀씨: 민들레 단일 씨앗 심볼 리뉴얼 기록',
  },
  'case-study-editorial-system': {
    kicker: '조판 규칙을 코드로 강제한 지면',
    title: '민들레 발행지 케이스 스터디',
  },
  'The-Gardener': {
    kicker: 'Editorial Craft',
    title: '사유의 기록과 집필 원칙',
  },
  'Pixel-Perfect-Intro': {
    kicker: 'Craft & Systems',
    title: '픽셀 퍼펙트의 새로운 정의: 장인의 눈대중에서 수학적 시스템으로',
  },
  'UI-Typography-Criteria': {
    kicker: 'UI Typography Criteria',
    title: 'UI 타이포그래피의 기준과 수직 정렬의 원리',
  },
  'design-system-shape-color-semantics': {
    kicker: 'Shape & Color Semantics',
    title: '디자인 시스템의 형태와 색상 의미론',
  },
  '건강한_이별_연민이_거둬지는_순간': {
    kicker: 'Editorial Essay',
    title: '건강한 이별: 연민이 거둬지는 순간, 조용한 단절이 시작된다',
  },
};

export interface CuratedFrontPage {
  leadNote: Note | undefined;
  subNotes: Note[];
  sideNotes: Note[];
  archiveNotes: Note[];
}

export function getFrontPagePresentation(note: Note): FrontPageTitlePresentation {
  const override = FRONT_PAGE_TITLE_OVERRIDES[note.slug];
  if (override) return override;

  const parts = (note.title || '')
    .split('—')
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length > 1) {
    return {
      kicker: parts[0],
      title: parts.slice(1).join(' — '),
    };
  }

  return { title: note.title };
}

export type EditorialFormatKind =
  | 'special-issue'
  | 'reference'
  | 'essay';

/**
 * Classifies a note into clean editorial journal format buckets while
 * preserving full backward compatibility with legacy frontmatter `status`.
 */
export function getEditorialFormatKind(note: Note): EditorialFormatKind {
  if (note.series) return 'special-issue';
  const tags = (note.tags || []).map((t) => t.toLowerCase());
  if (
    tags.includes('vernacular') ||
    tags.includes('typography') ||
    tags.includes('tokens') ||
    tags.includes('case-study') ||
    note.category === 'design'
  ) {
    return 'reference';
  }
  return 'essay';
}

/**
 * Clean editorial journal badge label for Home, /notes, and article headers
 * (replaces legacy digital-garden growth-stage chrome like EVERGREEN/PAPPUS).
 */
export function getEditorialDispatchLabel(note: Note): string {
  if (note.series) {
    const issueNumber = SERIES_EDITORIAL_META[note.series]?.issueNumber;
    return issueNumber ? `ISSUE ${issueNumber}` : 'SPECIAL ISSUE';
  }
  const tags = (note.tags || []).map((t) => t.toLowerCase());
  if (tags.includes('case-study')) return 'CASE STUDY';
  if (tags.includes('vernacular') || tags.includes('typography')) {
    return 'REFERENCE';
  }
  if (note.category === 'essay') return 'ESSAY';
  return 'DISPATCH';
}

export function getLatestPublishedDate(notes: Note[]): string {
  let latest = '';
  for (const note of notes) {
    if (!note.published) continue;
    const candidate = (note.publishedDate || note.created || '').slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(candidate) && candidate > latest) {
      latest = candidate;
    }
  }
  return latest;
}

export function curateFrontPageNotes(notes: Note[]): CuratedFrontPage {
  const published = notes.filter((n) => n.published);
  const bySlug = new Map(published.map((n) => [n.slug, n]));
  const used = new Set<string>();

  const takeBySlug = (slug: string): Note | undefined => {
    const found = bySlug.get(slug);
    if (!found || used.has(found.slug)) return undefined;
    used.add(found.slug);
    return found;
  };

  const takeNextFallback = (): Note | undefined => {
    const found = published.find(
      (n) => !used.has(n.slug) && !FRONT_PAGE_EXCLUDED_SLUGS.has(n.slug)
    );
    if (!found) return undefined;
    used.add(found.slug);
    return found;
  };

  const leadNote = takeBySlug(FRONT_PAGE_LEAD_SLUG) ?? takeNextFallback();

  const subNotes: Note[] = [];
  for (const slug of FRONT_PAGE_SUB_SLUGS) {
    const note = takeBySlug(slug);
    if (note) subNotes.push(note);
  }
  while (subNotes.length < 2) {
    const fallback = takeNextFallback();
    if (!fallback) break;
    subNotes.push(fallback);
  }

  const sideNotes: Note[] = [];
  for (const slug of FRONT_PAGE_SIDE_SLUGS) {
    const note = takeBySlug(slug);
    if (note) sideNotes.push(note);
  }
  while (sideNotes.length < 3) {
    const fallback = takeNextFallback();
    if (!fallback) break;
    sideNotes.push(fallback);
  }

  const archiveNotes: Note[] = [];
  for (const slug of FRONT_PAGE_ARCHIVE_ORDER) {
    const note = takeBySlug(slug);
    if (note) archiveNotes.push(note);
  }
  for (const note of published) {
    if (archiveNotes.length >= 8) break;
    if (used.has(note.slug) || FRONT_PAGE_EXCLUDED_SLUGS.has(note.slug)) continue;
    used.add(note.slug);
    archiveNotes.push(note);
  }

  return {
    leadNote,
    subNotes,
    sideNotes,
    archiveNotes,
  };
}
