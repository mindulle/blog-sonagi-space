export type BookplateIssueKey = 'issue01' | 'issue02';

export type BookplateId =
  | 'issue01'
  | 'issue02'
  | 'engineering'
  | 'lexicon'
  | 'essay'
  | 'systems';

export interface ArticleBookplateInput {
  slug?: string;
  series?: string;
  category?: string;
  tags?: string[];
}

export interface ResolvedArticleBookplate {
  id: BookplateId;
  label: string;
}

const SYSTEMS_TOKENS = new Set([
  'ai',
  'llm',
  'agent',
  'agents',
  'backend',
  'infra',
  'devops',
  'architecture',
  'systems',
  'server',
  'database',
  'network',
  'cloud',
  'cloudflare',
  'algorithm',
  'rag',
  'workflow',
]);

const LEXICON_TAGS = new Set([
  'lexicon',
  'glossary',
  'vernacular',
  'dictionary',
  'reference',
  'copywriting',
  'korean',
]);

const ENGINEERING_SLUGS = new Set([
  'pixel-perfect-intro',
  'figma-autolayout-css-flexbox',
  'design-token-variables',
  'component-handoff-pipeline',
  'ui-typography-criteria',
]);

const ENGINEERING_TAGS = new Set([
  'frontend',
  'css',
  'figma',
  'handoff',
  'pixel',
  'pixel-perfect',
  'engineering',
  'ui-engineering',
  'layout',
  'component',
]);

const DESIGN_SYSTEM_TOKENS = new Set([
  'design-system',
  'mds',
  'specimen',
  'tokens',
]);

const BRAND_MOTION_TOKENS = new Set([
  'brand',
  'motion',
  'atelier',
  'mindulle',
]);

function splitTokens(value: string): string[] {
  return value
    .toLowerCase()
    .split(/[^a-z0-9가-힣]+/)
    .filter(Boolean);
}

/**
 * Resolves curated flagship monograph titles to their GP66 Art Nouveau
 * monoline bookplate SVG. Any future ISSUE 03+ returns null so callers
 * on /series fall back seamlessly to the deterministic Swiss geometric plate.
 */
export function resolveArtNouveauBookplate(
  seriesTitle?: string | null
): BookplateIssueKey | null {
  if (!seriesTitle) return null;
  const normalized = seriesTitle.trim();
  if (normalized === '민들레 시각 언어와 설치작품') return 'issue01';
  if (normalized === '소나기 디자인 시스템 만들기') return 'issue02';
  return null;
}

/**
 * Deterministic 6-Plate GP66 Art Nouveau bookplate resolver for any article
 * (Home archive preview & standalone article left-margin backdrop).
 *
 * Priority:
 *  1) Series match (ISSUE 01 / ISSUE 02)
 *  2) Systems / AI / Backend / Infra (explicitly excluding `design-system`)
 *  3) Lexicon / Reference
 *  4) Engineering / UI
 *  5) Explicit Essay category (`category: 'essay'`) -> `essay`
 *  6) Standalone Design System (`design-system`, `mds`, `specimen`, `tokens`)
 *  7) Standalone Brand / Motion / Atelier (`brand`, `motion`, `atelier`, `mindulle`)
 *  8) Default / Essay fallback -> `essay`
 */
export function resolveArticleBookplate(
  input: ArticleBookplateInput
): ResolvedArticleBookplate {
  // 1) Series match
  const seriesKey = resolveArtNouveauBookplate(input.series);
  if (seriesKey === 'issue01') {
    return { id: 'issue01', label: 'ISSUE 01 · PLATE' };
  }
  if (seriesKey === 'issue02') {
    return { id: 'issue02', label: 'ISSUE 02 · PLATE' };
  }

  const slugLower = (input.slug || '').trim().toLowerCase();
  const categoryLower = (input.category || '').trim().toLowerCase();
  const tagsLower = (input.tags || [])
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);

  // Strip "design-system" / "design-systems" before checking systems/infra tokens
  const sanitizeDesignSystem = (raw: string) =>
    raw.replace(/design-systems?/g, '');

  const systemsCandidateTokens = [
    ...splitTokens(sanitizeDesignSystem(slugLower)),
    ...splitTokens(sanitizeDesignSystem(categoryLower)),
    ...tagsLower.flatMap((tag) => splitTokens(sanitizeDesignSystem(tag))),
  ];

  // 2) Systems / AI / Backend / Infra match
  if (systemsCandidateTokens.some((tok) => SYSTEMS_TOKENS.has(tok))) {
    return { id: 'systems', label: 'PLATE · SYSTEMS' };
  }

  // 3) Lexicon / Reference match
  const tagTokenSet = new Set([
    ...tagsLower,
    ...tagsLower.flatMap((tag) => splitTokens(tag)),
  ]);
  if (
    slugLower === 'korean-design-vernacular' ||
    categoryLower === 'reference' ||
    Array.from(LEXICON_TAGS).some((t) => tagTokenSet.has(t))
  ) {
    return { id: 'lexicon', label: 'PLATE · LEXICON' };
  }

  // 4) Engineering / UI match
  if (
    ENGINEERING_SLUGS.has(slugLower) ||
    Array.from(ENGINEERING_TAGS).some((t) => tagTokenSet.has(t))
  ) {
    return { id: 'engineering', label: 'PLATE · ENGINEERING' };
  }

  // Respect explicit essay category before secondary design-system/brand tag fallbacks
  if (categoryLower === 'essay') {
    return { id: 'essay', label: 'PLATE · ESSAY' };
  }

  const allExactAndSplit = new Set([
    slugLower,
    categoryLower,
    ...tagsLower,
    ...splitTokens(slugLower),
    ...splitTokens(categoryLower),
    ...tagsLower.flatMap((tag) => splitTokens(tag)),
  ]);

  // 5) Standalone Design System match
  if (
    slugLower.includes('design-system') ||
    Array.from(DESIGN_SYSTEM_TOKENS).some((t) => allExactAndSplit.has(t))
  ) {
    return { id: 'issue02', label: 'PLATE · SYSTEM' };
  }

  // 6) Standalone Brand / Motion / Atelier match
  if (Array.from(BRAND_MOTION_TOKENS).some((t) => allExactAndSplit.has(t))) {
    return { id: 'issue01', label: 'PLATE · BRAND' };
  }

  // 7) Default / Essay fallback
  return { id: 'essay', label: 'PLATE · ESSAY' };
}
