import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { remark } from 'remark';
import html from 'remark-html';
import remarkGfm from 'remark-gfm';
import { initNoteCache, remarkWikilinks } from './remark-wikilinks';
import noteSummaries from '../public/note-summaries.json';

/** 본문에서 사람이 읽는 첫 문단을 찾을 때 건너뛰는 구조적 마크다운 줄 */
const STRUCTURAL_LINE = /^(#|>|!\[|```|---|\|?\s*:?-{3,}|\[!\w+\]|\u{1F4DA})/u;

const notesDirectory = path.join(process.cwd(), 'content/notes');

// 빌드 시작 시 1회 캐시 초기화
initNoteCache();

const markdownProcessor = remark()
  .use(remarkGfm)
  .use(remarkWikilinks)
  .use(html, { sanitize: false });

export interface Note {
  slug: string;
  title: string;
  tags: string[];
  created: string;
  excerpt: string;
  status: 'seed' | 'sapling' | 'evergreen';
  published?: boolean;
  publishedDate?: string;
  category?: string;
  coverImage?: string;
  series?: string;
  seriesOrder?: number;
  readingMinutes?: number;
}

export interface NoteWithContent extends Note {
  content: string;
  rawContent: string;
}

/**
 * gray-matter 는 따옴표 없는 YAML 날짜(`created: 2026-08-29`)를 Date 객체로 파싱한다.
 * 그대로 React 에 넘기면 "Objects are not valid as a React child" 로 페이지가 500 이 되므로
 * 항상 'YYYY-MM-DD' 문자열로 정규화한다.
 */
function toDateString(value: unknown): string {
  if (!value) return '';
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return '';
    return value.toISOString().slice(0, 10);
  }
  return String(value);
}

/**
 * 본문 첫 단락을 excerpt로 추출
 */
function extractExcerpt(content: string, maxLength = 150): string {
  const firstParagraph =
    content
      .replace(/^---[\s\S]*?---\n/, '') // frontmatter 제거
      .replace(/```[\s\S]*?```/g, '\n') // 코드 블록 제거
      .replace(/#+\s.*\n/g, '') // 헤딩 제거
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '') // 이미지 제거
      .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, target, alias) =>
        (alias || target).replace(/_/g, ' ')
      )
      .replace(/\*\*([^*]+)\*\*/g, '$1') // 볼드 마크다운 기호 제거
      .replace(/\*([^*]+)\*/g, '$1') // 이탤릭 마크다운 기호 제거
      .replace(/`([^`]+)`/g, '$1') // 인라인 코드 백틱 제거
      .trim()
      .split('\n')
      .map((line) => line.trim())
      .find(
        (line) =>
          line.length > 0 && !STRUCTURAL_LINE.test(line) && !line.includes('|') // 표 행 제외
      ) ?? '';

  return firstParagraph.length > maxLength
    ? firstParagraph.slice(0, maxLength) + '...'
    : firstParagraph;
}

/**
 * 첫 본문 단락(또는 첫 인용문)을 평문으로 정규화한다.
 * 마크다운 기호·이미지·위키링크를 걷어내 문장 비교에 쓸 수 있게 만든다.
 */
export function normalizeLeadText(value: string): string {
  return value
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(
      /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,
      (_, target, alias) => alias || target
    )
    .replace(/[*_`>#]/g, '')
    .replace(/[–—]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

/** 두 문자열의 앞부분이 사실상 같은 문장인지 판단한다. */
function sharesLead(a: string, b: string, window = 24): boolean {
  if (!a || !b) return false;
  const size = Math.min(window, a.length, b.length);
  if (size < 12) return false;
  return a.slice(0, size) === b.slice(0, size);
}

/**
 * 리드문(Deck)을 본문 위에 그대로 노출할지 판단한다.
 *
 * excerpt는 대부분 본문 첫 단락에서 추출되기 때문에, 그대로 렌더링하면
 * 제목 아래 이탤릭 리드문과 드롭캡 첫 문단이 같은 문장을 두 번 읽힌다.
 * 앞부분이 사실상 같으면 리드를 숨기고 본문만 남긴다.
 * (frontmatter에 따로 쓴, 본문과 다른 excerpt는 그대로 노출한다.)
 */
export function shouldShowDeck(excerpt: string, rawContent: string): boolean {
  const normalizedExcerpt = normalizeLeadText(excerpt || '');
  if (!normalizedExcerpt) return false;

  const body = (rawContent || '').replace(/^---[\s\S]*?---\n/, '');
  const firstBodyLine =
    body
      .split('\n')
      .map((line) => line.trim())
      .find(
        (line) =>
          line.length > 0 &&
          !STRUCTURAL_LINE.test(line) &&
          !line.startsWith('시리즈:')
      ) || '';
  const firstBodyParagraph = normalizeLeadText(firstBodyLine);

  if (!firstBodyParagraph) return true;

  return !sharesLead(firstBodyParagraph, normalizedExcerpt);
}

/**
 * 모든 노트 목록 반환
 */
export function getAllNotes(): Note[] {
  return Object.values(noteSummaries)
    .map((summary: Record<string, unknown>) => ({
      slug: summary.slug as string,
      title: summary.title as string,
      tags: (summary.tags as string[]) || [],
      created: (summary.created as string) || '',
      status: (summary.status as 'seed' | 'sapling' | 'evergreen') || 'seed',
      published: !!summary.published,
      publishedDate: (summary.publishedDate as string) || '',
      category: (summary.category as string) || '',
      coverImage: (summary.coverImage as string) || '',
      series: (summary.series as string) || '',
      seriesOrder: (summary.seriesOrder as number) || undefined,
      readingMinutes:
        typeof summary.readingMinutes === 'number'
          ? summary.readingMinutes
          : undefined,
      excerpt: (summary.excerpt as string) || '',
    }))
    .sort((a, b) => (a.created < b.created ? 1 : -1));
}

/**
 * slug로 단일 노트 반환 (HTML 변환 포함)
 */
export function getNoteBySlug(slug: string): NoteWithContent | null {
  try {
    const fullPath = path.join(notesDirectory, `${slug}.md`);
    const fileContents = fs.readFileSync(fullPath, 'utf8');
    const { data, content } = matter(fileContents);

    const processedContent = markdownProcessor.processSync(content);

    return {
      slug,
      title: (data.title as string) || slug,
      tags: (data.tags as string[]) || [],
      created: toDateString(data.created),
      status: (data.status as 'seed' | 'sapling' | 'evergreen') || 'seed',
      published: !!data.published,
      publishedDate: toDateString(data.publishedDate),
      category: (data.category as string) || '',
      coverImage: (data.coverImage as string) || '',
      series: (data.series as string) || '',
      seriesOrder: (data.seriesOrder as number) || undefined,
      readingMinutes: Math.max(
        1,
        Math.ceil(content.trim().split(/\s+/).filter(Boolean).length / 220)
      ),
      excerpt: (data.excerpt as string) || extractExcerpt(content),
      content: processedContent.toString(),
      rawContent: content,
    };
  } catch {
    return null;
  }
}

/**
 * 모든 노트 slug 목록 (generateStaticParams용)
 */
export function getAllNoteSlugs(): string[] {
  return Object.keys(noteSummaries);
}
