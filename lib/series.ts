import noteSummaries from '../public/note-summaries.json';

/**
 * 시리즈 조회 헬퍼.
 *
 * lib/notes.ts 와 분리한 이유: notes.ts 는 `fs` 와 remark 파이프라인을 import 하므로
 * 클라이언트 컴포넌트에서 값을 import 하면 번들이 깨진다. 이 모듈은
 * public/note-summaries.json 정적 import 만 사용하므로 어디서든 안전하다.
 *
 * 요약 JSON 이 낡으면 시리즈도 낡는다 — docs/generated-artifacts.md 참조.
 */

export interface SeriesEntry {
  slug: string;
  title: string;
  seriesOrder: number;
}

export interface SeriesContext {
  /** 시리즈 식별자 (frontmatter 의 `series` 값) */
  series: string;
  /** 특집호 번호 (예: '01', '02', '03') */
  issueNumber: string;
  /** 시리즈 내 현재 글의 순번 (1-based, 정렬 후 실제 위치) */
  seriesOrder: number;
  /** 시리즈에 속한 글 총 개수 */
  total: number;
  prev?: SeriesEntry;
  next?: SeriesEntry;
  /** 시리즈 전체 목록 (사이드바 패널용) */
  entries: SeriesEntry[];
}

export interface SeriesEditorialMeta {
  issueNumber: string;
  subtitle: string;
  editionTag: string;
}

export const FLAGSHIP_SERIES_ORDER = [
  '민들레 시각 언어와 설치작품',
  '소나기 디자인 시스템 만들기',
  '픽셀 퍼펙트 UI 엔지니어링 가이드',
] as const;

export const SERIES_EDITORIAL_META: Record<string, SeriesEditorialMeta> = {
  '민들레 시각 언어와 설치작품': {
    issueNumber: '01',
    subtitle:
      '단일 씨앗 심볼(THE SINGLE SEED)에서 4대 매체 모션 문법, 2,600개 필라멘트 웹 설치작품까지.',
    editionTag: 'BRAND · MOTION · INSTALLATION',
  },
  '소나기 디자인 시스템 만들기': {
    issueNumber: '02',
    subtitle:
      '초기 토큰 실험에서 293개 W3C DTCG 토큰과 체험형 표본집(ED. 06)으로 완성하기까지의 연대기.',
    editionTag: 'DESIGN SYSTEM · ED. 06',
  },
  '픽셀 퍼펙트 UI 엔지니어링 가이드': {
    issueNumber: '03',
    subtitle:
      '눈대중을 버리고 타이포그래피·오토레이아웃·토큰·핸드오프를 수학적 규칙으로 번역하는 실무서.',
    editionTag: 'UI ENGINEERING · SYSTEMS',
  },
};

interface SummaryShape {
  slug?: unknown;
  title?: unknown;
  series?: unknown;
  seriesOrder?: unknown;
  published?: unknown;
}

const SUMMARIES = noteSummaries as unknown as Record<string, SummaryShape>;

function isPublicSummary(summary: SummaryShape): boolean {
  return summary.published !== false;
}

/**
 * 같은 `series` 에 속한 공개 글을 `seriesOrder` 오름차순으로 반환.
 *
 * seriesOrder 가 없는 글은 목록 끝으로 밀고, 그 안에서는 제목순으로 안정 정렬한다.
 */
export function getSeriesNotes(series: string): SeriesEntry[] {
  if (!series) return [];

  return Object.values(SUMMARIES)
    .filter(
      (s) =>
        isPublicSummary(s) && typeof s.series === 'string' && s.series === series
    )
    .map((s) => ({
      slug: String(s.slug ?? ''),
      title: String(s.title ?? s.slug ?? ''),
      seriesOrder:
        typeof s.seriesOrder === 'number' ? s.seriesOrder : Number.NaN,
    }))
    .filter((e) => e.slug !== '')
    .sort((a, b) => {
      const ao = Number.isNaN(a.seriesOrder)
        ? Number.MAX_SAFE_INTEGER
        : a.seriesOrder;
      const bo = Number.isNaN(b.seriesOrder)
        ? Number.MAX_SAFE_INTEGER
        : b.seriesOrder;
      if (ao !== bo) return ao - bo;
      return a.title.localeCompare(b.title);
    })
    .map((e) => ({
      ...e,
      seriesOrder: Number.isNaN(e.seriesOrder) ? 0 : e.seriesOrder,
    }));
}

/**
 * 상세 페이지용 시리즈 문맥. 시리즈가 없거나 현재 글을 찾지 못하면 null.
 */
export function getSeriesContext(
  series: string | undefined,
  currentSlug: string
): SeriesContext | null {
  if (!series) return null;

  const entries = getSeriesNotes(series);
  if (entries.length === 0) return null;

  const index = entries.findIndex((e) => e.slug === currentSlug);
  if (index === -1) return null;

  return {
    series,
    issueNumber: SERIES_EDITORIAL_META[series]?.issueNumber ?? '00',
    seriesOrder: index + 1,
    total: entries.length,
    prev: index > 0 ? entries[index - 1] : undefined,
    next: index < entries.length - 1 ? entries[index + 1] : undefined,
    entries,
  };
}

export interface SeriesSummary {
  series: string;
  total: number;
  entries: SeriesEntry[];
  issueNumber: string;
  subtitle: string;
  editionTag: string;
}

/**
 * 전체 공개 시리즈 목록. `/series` 인덱스 페이지용.
 * 플래그십 3대 특집호(ISSUE 01 ~ 03) 순서로 정렬한다.
 */
export function getAllSeries(): SeriesSummary[] {
  const names = new Set<string>();

  for (const s of Object.values(SUMMARIES)) {
    if (isPublicSummary(s) && typeof s.series === 'string' && s.series !== '') {
      names.add(s.series);
    }
  }

  const orderIndex = (name: string): number => {
    const idx = (FLAGSHIP_SERIES_ORDER as readonly string[]).indexOf(name);
    return idx === -1 ? Number.MAX_SAFE_INTEGER : idx;
  };

  const sorted = Array.from(names).sort((a, b) => {
    const oa = orderIndex(a);
    const ob = orderIndex(b);
    if (oa !== ob) return oa - ob;
    return a.localeCompare(b);
  });

  return sorted.map((series, idx) => {
    const entries = getSeriesNotes(series);
    const meta = SERIES_EDITORIAL_META[series];
    return {
      series,
      total: entries.length,
      entries,
      issueNumber: meta?.issueNumber ?? String(idx + 1).padStart(2, '0'),
      subtitle:
        meta?.subtitle ??
        `총 ${entries.length}편으로 구성된 민들레 특집호 연재입니다.`,
      editionTag: meta?.editionTag ?? 'SPECIAL ISSUE',
    };
  });
}
