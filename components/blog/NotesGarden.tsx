'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { WikiGraph } from './WikiGraph';
import { GrowthStage, normalizeStage } from './GrowthGlyph';
import type { Note } from '@/lib/notes';

interface NotesGardenProps {
  initialNotes: Note[];
  initialTag?: string | null;
  initialCategory?: string | null;
}

interface DomainCategory {
  id: string;
  nameKo: string;
  nameEn: string;
  tags: string[];
}

const DOMAIN_CATEGORIES: DomainCategory[] = [
  {
    id: 'design',
    nameKo: '디자인 시스템 & UX',
    nameEn: 'Design Systems',
    tags: [
      'design',
      'ux',
      'ui-ux',
      'figma',
      'design-system',
      'tokens',
      'typography',
      'pixel-perfect',
    ],
  },
  {
    id: 'frontend',
    nameKo: '프론트엔드 엔지니어링',
    nameEn: 'Frontend Engine',
    tags: [
      'react',
      'javascript',
      'frontend',
      'angular',
      'css',
      'html',
      'ui',
      'flexbox',
      'handoff',
    ],
  },
  {
    id: 'backend',
    nameKo: '시스템 & 인프라',
    nameEn: 'Systems & Cloud',
    tags: [
      'backend',
      'redis',
      'postgresql-dba',
      'server-side-game-developer',
      'aspnet-core',
      'nodejs',
      'database',
      'cloudflare',
      'ssot',
      'architecture',
    ],
  },
  {
    id: 'aiml',
    nameKo: '인공지능 & 에이전트',
    nameEn: 'AI & Agents',
    tags: ['machine-learning', 'ai-agents', 'deep-learning', 'llm'],
  },
  {
    id: 'philosophy',
    nameKo: '정원사의 사유',
    nameEn: 'Philosophy',
    tags: ['philosophy', 'digital-garden', 'gardener', 'writing', 'concept'],
  },
];

const BOTANICAL_STAGES: Array<{
  id: GrowthStage;
  label: string;
}> = [
  { id: 'seed', label: 'SEED' },
  { id: 'sprout', label: 'SPROUT' },
  { id: 'rosette', label: 'ROSETTE' },
  { id: 'pappus', label: 'PAPPUS' },
];

const STAGE_LABEL: Record<string, string> = {
  seed: 'SEED',
  sprout: 'SPROUT',
  rosette: 'ROSETTE',
  pappus: 'PAPPUS',
};

interface GraphNode {
  id: string;
  title: string;
  visibility: string;
  summary: string;
  val: number;
}

interface GraphData {
  nodes: GraphNode[];
  links: Array<{ source: string | GraphNode; target: string | GraphNode }>;
}

const GRAPH_NODE_BUDGET = 60;

let cachedGardenGraphPromise: Promise<GraphData> | null = null;
function fetchGardenGraph(): Promise<GraphData> {
  if (!cachedGardenGraphPromise) {
    // 전체 볼트(wiki-graph.json)가 아니라 발행 노트 + 1-hop으로 접은 지도만 읽는다.
    // 규칙: docs/graph.md
    cachedGardenGraphPromise = fetch('/blog-graph.json')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch graph');
        return res.json();
      })
      .catch((err) => {
        cachedGardenGraphPromise = null;
        throw err;
      });
  }
  return cachedGardenGraphPromise;
}

export function NotesGarden({
  initialNotes,
  initialTag = null,
  initialCategory = null,
}: NotesGardenProps) {
  const [selectedStage, setSelectedStage] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(initialTag);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    initialCategory
  );
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showGraph, setShowGraph] = useState(false);
  const [graphExpanded, setGraphExpanded] = useState(false);
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const graphLoading = showGraph && !graphData;

  useEffect(() => {
    if (!showGraph || graphData) return;
    let active = true;
    fetchGardenGraph()
      .then((d) => {
        if (active) setGraphData(d);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [showGraph, graphData]);

  const stageCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: initialNotes ? initialNotes.length : 0,
      seed: 0,
      sprout: 0,
      rosette: 0,
      pappus: 0,
    };

    if (initialNotes) {
      initialNotes.forEach((note) => {
        const canonical = normalizeStage(note.status);
        counts[canonical] = (counts[canonical] || 0) + 1;
      });
    }
    return counts;
  }, [initialNotes]);

  const domainCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    DOMAIN_CATEGORIES.forEach((d) => (counts[d.id] = 0));

    if (initialNotes) {
      initialNotes.forEach((note) => {
        if (note.tags && note.tags.length > 0) {
          DOMAIN_CATEGORIES.forEach((dom) => {
            if (note.tags.some((t) => dom.tags.includes(t.toLowerCase()))) {
              counts[dom.id]++;
            }
          });
        }
      });
    }
    return counts;
  }, [initialNotes]);

  const filteredNotes = useMemo(() => {
    if (!initialNotes) return [];
    return initialNotes.filter((note) => {
      if (selectedCategory) {
        const noteCat = (note as { category?: string }).category;
        if (
          !noteCat ||
          noteCat.toLowerCase() !== selectedCategory.toLowerCase()
        )
          return false;
      }
      if (selectedTag) {
        const hasTag = note.tags?.some(
          (t) => t.toLowerCase() === selectedTag.toLowerCase()
        );
        if (!hasTag) return false;
      }
      if (selectedStage) {
        const canonical = normalizeStage(note.status);
        if (canonical !== selectedStage) return false;
      }

      if (selectedDomain) {
        const targetDomain = DOMAIN_CATEGORIES.find(
          (d) => d.id === selectedDomain
        );
        if (
          !targetDomain ||
          !note.tags ||
          !note.tags.some((t) => targetDomain.tags.includes(t.toLowerCase()))
        ) {
          return false;
        }
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = note.title && note.title.toLowerCase().includes(q);
        const matchesExcerpt =
          note.excerpt && note.excerpt.toLowerCase().includes(q);
        const matchesTags =
          note.tags &&
          Array.isArray(note.tags) &&
          note.tags.some((t) => t.toLowerCase().includes(q));
        const matchesSlug = note.slug && note.slug.toLowerCase().includes(q);
        return matchesTitle || matchesExcerpt || matchesTags || matchesSlug;
      }

      return true;
    });
  }, [
    initialNotes,
    selectedTag,
    selectedCategory,
    selectedStage,
    selectedDomain,
    searchQuery,
  ]);

  const filteredGraphData = useMemo(() => {
    if (!graphData) return null;
    const isFiltered = Boolean(
      selectedTag ||
      selectedCategory ||
      selectedStage ||
      selectedDomain ||
      searchQuery.trim()
    );
    if (!isFiltered) return graphData;

    const activeSlugs = new Set(filteredNotes.map((n) => n.slug));
    const visibleIds = new Set<string>(activeSlugs);
    const links = graphData.links
      .map((l) => ({
        source: typeof l.source === 'object' ? l.source.id : l.source,
        target: typeof l.target === 'object' ? l.target.id : l.target,
      }))
      .filter((l) => {
        const hit = activeSlugs.has(l.source) || activeSlugs.has(l.target);
        if (hit) {
          visibleIds.add(l.source);
          visibleIds.add(l.target);
        }
        return hit;
      });

    return {
      nodes: graphData.nodes.filter((n) => visibleIds.has(n.id)),
      links,
    };
  }, [
    graphData,
    filteredNotes,
    selectedTag,
    selectedCategory,
    selectedStage,
    selectedDomain,
    searchQuery,
  ]);

  // 노출 예산: 기본 60노드. 넘으면 확장 버튼으로 연다. (docs/graph.md)
  const visibleGraphData = useMemo(() => {
    if (!filteredGraphData) return null;
    if (graphExpanded || filteredGraphData.nodes.length <= GRAPH_NODE_BUDGET) {
      return filteredGraphData;
    }

    const idOf = (value: string | GraphNode) =>
      typeof value === 'object' ? value.id : value;
    const degree = new Map<string, number>();
    for (const link of filteredGraphData.links) {
      const source = idOf(link.source);
      const target = idOf(link.target);
      degree.set(source, (degree.get(source) || 0) + 1);
      degree.set(target, (degree.get(target) || 0) + 1);
    }

    // 발행 노트(hiddenNeighbors 보유)는 예산과 무관하게 항상 남긴다.
    const anchors = new Set(
      filteredGraphData.nodes
        .filter(
          (node) =>
            (node as GraphNode & { hiddenNeighbors?: number })
              .hiddenNeighbors !== undefined
        )
        .map((node) => node.id)
    );
    const ranked = [...filteredGraphData.nodes].sort(
      (a, b) => (degree.get(b.id) || 0) - (degree.get(a.id) || 0)
    );
    const keep = new Set<string>(anchors);
    for (const node of ranked) {
      if (keep.size >= GRAPH_NODE_BUDGET) break;
      keep.add(node.id);
    }

    return {
      nodes: filteredGraphData.nodes.filter((node) => keep.has(node.id)),
      links: filteredGraphData.links.filter(
        (link) => keep.has(idOf(link.source)) && keep.has(idOf(link.target))
      ),
    };
  }, [filteredGraphData, graphExpanded]);

  return (
    <div className="space-y-4 font-mono">
      {selectedCategory && (
        <div
          className="flex items-center justify-between px-3 py-2 border font-mono text-xs"
          style={{
            backgroundColor: 'var(--mds-color-bg-surface)',
            borderColor: 'var(--mds-color-border-default)',
            color: 'var(--mds-color-text-secondary)',
          }}
        >
          <span>
            CATEGORY FILTER:{' '}
            <strong style={{ color: 'var(--mds-color-brand-primary)' }}>
              {selectedCategory.toUpperCase()}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => setSelectedCategory(null)}
            className="underline hover:opacity-80"
          >
            필터 해제 ×
          </button>
        </div>
      )}
      {selectedTag && (
        <div
          className="flex items-center justify-between px-3 py-2 border font-mono text-xs"
          style={{
            backgroundColor: 'var(--mds-color-bg-surface)',
            borderColor: 'var(--mds-color-border-default)',
            color: 'var(--mds-color-text-secondary)',
          }}
        >
          <span>
            TAG FILTER:{' '}
            <strong style={{ color: 'var(--mds-color-brand-primary)' }}>
              #{selectedTag}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => setSelectedTag(null)}
            className="underline hover:opacity-80"
          >
            필터 해제 ×
          </button>
        </div>
      )}

      {/* ─── 표 상단 텍스트 탭 필터 (단계 + 분야 + 검색) ─── */}
      <section className="space-y-2 select-none" aria-label="Index Filter Tabs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
            <button
              type="button"
              onClick={() => setSelectedStage(null)}
              className="inline-flex items-center min-h-11 border-b-2 transition-colors uppercase tracking-wider"
              style={{
                borderColor:
                  selectedStage === null
                    ? 'var(--mds-color-brand-primary)'
                    : 'transparent',
                color:
                  selectedStage === null
                    ? 'var(--mds-color-brand-primary-hover)'
                    : 'var(--mds-color-text-secondary)',
                fontWeight: selectedStage === null ? 700 : 500,
              }}
            >
              ALL ({stageCounts.all})
            </button>
            {BOTANICAL_STAGES.map((st) => {
              const isActive = selectedStage === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setSelectedStage(isActive ? null : st.id)}
                  className="inline-flex items-center min-h-11 border-b-2 transition-colors uppercase tracking-wider"
                  style={{
                    borderColor: isActive
                      ? 'var(--mds-color-brand-primary)'
                      : 'transparent',
                    color: isActive
                      ? 'var(--mds-color-brand-primary-hover)'
                      : 'var(--mds-color-text-secondary)',
                    fontWeight: isActive ? 700 : 500,
                  }}
                >
                  {st.label} ({stageCounts[st.id] || 0})
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-4 text-xs">
            <span
              className="tabular-nums"
              style={{ color: 'var(--mds-color-text-muted)' }}
            >
              {filteredNotes.length} / {initialNotes.length} INDEXED
            </span>
            <button
              type="button"
              onClick={() => setShowGraph((v) => !v)}
              aria-expanded={showGraph}
              className="inline-flex items-center gap-1.5 min-h-11 border-b-2 transition-colors"
              style={{
                borderColor: showGraph
                  ? 'var(--mds-color-text-primary)'
                  : 'transparent',
                color: 'var(--mds-color-text-primary)',
              }}
            >
              <span
                className={`inline-block text-xs mds-state ${showGraph ? 'rotate-90' : ''}`}
                aria-hidden="true"
              >
                ▶
              </span>
              <span>{showGraph ? '지식 지도 접기' : '지식 지도'}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
            <button
              type="button"
              onClick={() => setSelectedDomain(null)}
              className="inline-flex items-center min-h-11 transition-colors"
              style={{
                color:
                  selectedDomain === null
                    ? 'var(--mds-color-text-primary)'
                    : 'var(--mds-color-text-muted)',
                fontWeight: selectedDomain === null ? 700 : 400,
                textDecoration: selectedDomain === null ? 'underline' : 'none',
                textUnderlineOffset: '4px',
              }}
            >
              All Sections
            </button>
            {DOMAIN_CATEGORIES.map((dom) => {
              const isDomActive = selectedDomain === dom.id;
              const count = domainCounts[dom.id] || 0;
              if (count === 0) return null;
              return (
                <button
                  key={dom.id}
                  type="button"
                  onClick={() => setSelectedDomain(isDomActive ? null : dom.id)}
                  className="inline-flex items-center min-h-11 transition-colors"
                  style={{
                    color: isDomActive
                      ? 'var(--mds-color-text-primary)'
                      : 'var(--mds-color-text-muted)',
                    fontWeight: isDomActive ? 700 : 400,
                    textDecoration: isDomActive ? 'underline' : 'none',
                    textUnderlineOffset: '4px',
                  }}
                >
                  {dom.nameEn} ({count})
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-56">
            <Search
              size={13}
              className="absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--mds-color-text-muted)' }}
            />
            <input
              type="text"
              placeholder="Search index..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-h-11 pl-5 pr-2 py-2 text-xs bg-transparent border-b outline-none transition-colors"
              style={{
                borderColor: 'var(--mds-color-border-default)',
                color: 'var(--mds-color-text-primary)',
              }}
              onFocus={(e) =>
                (e.currentTarget.style.borderColor =
                  'var(--mds-color-brand-primary)')
              }
              onBlur={(e) =>
                (e.currentTarget.style.borderColor =
                  'var(--mds-color-border-default)')
              }
            />
          </div>
        </div>
      </section>

      {/* ─── 지식 지도 도판 (Knowledge Graph Plate) ─── */}
      {showGraph && (
        <section
          className="border rounded-none overflow-hidden"
          style={{
            borderColor: 'var(--mds-color-border-default)',
            backgroundColor: 'var(--mds-color-bg-base)',
          }}
          aria-label="Knowledge Graph Plate"
        >
          <div
            className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b text-xs"
            style={{
              borderColor: 'var(--mds-color-border-subtle)',
              color: 'var(--mds-color-text-muted)',
            }}
          >
            <span
              className="font-semibold"
              style={{ color: 'var(--mds-color-text-secondary)' }}
            >
              GRAPH PLATE 01 • RHIZOME MESH
            </span>
            <div className="flex items-center gap-3 tabular-nums">
              <span>
                {visibleGraphData
                  ? `${visibleGraphData.nodes.length} NODES · ${visibleGraphData.links.length} LINKS`
                  : 'LOADING...'}
              </span>
              {filteredGraphData &&
                filteredGraphData.nodes.length > GRAPH_NODE_BUDGET && (
                  <button
                    type="button"
                    onClick={() => setGraphExpanded((prev) => !prev)}
                    className="underline hover:opacity-80"
                    style={{ color: 'var(--mds-color-brand-primary)' }}
                  >
                    {graphExpanded
                      ? '접기'
                      : `확장 ${filteredGraphData.nodes.length}`}
                  </button>
                )}
            </div>
          </div>
          {graphLoading || !visibleGraphData ? (
            <div
              className="h-[240px] flex items-center justify-center text-xs"
              style={{ color: 'var(--mds-color-text-muted)' }}
            >
              지식 지도를 불러오는 중입니다...
            </div>
          ) : (
            <div className="h-[220px] sm:h-[280px] w-full">
              <WikiGraph data={visibleGraphData} height={280} />
            </div>
          )}
        </section>
      )}

      {/* ─── 신문 인덱스형 3단 표 (DATE / SECTION / TITLE) ─── */}
      {filteredNotes.length === 0 ? (
        <div
          className="p-12 text-center border-t-2 border-b text-xs space-y-2"
          style={{
            borderTopColor: 'var(--mds-color-text-primary)',
            borderBottomColor: 'var(--mds-color-border-default)',
            color: 'var(--mds-color-text-muted)',
          }}
        >
          <div
            className="text-sm font-semibold"
            style={{ color: 'var(--mds-color-text-primary)' }}
          >
            조건에 일치하는 색인 항목이 없습니다.
          </div>
          <p>선택된 단계나 분야 필터를 해제해 보세요.</p>
        </div>
      ) : (
        <section
          className="border-t-2"
          style={{ borderTopColor: 'var(--mds-color-text-primary)' }}
          aria-label="Notes Index Table"
        >
          <div
            className="hidden md:grid md:grid-cols-[148px_140px_1fr] md:gap-4 px-2 py-2.5 border-b text-xs font-bold tracking-[0.14em] uppercase"
            style={{
              borderBottomColor: 'var(--mds-color-border-default)',
              color: 'var(--mds-color-text-muted)',
            }}
          >
            <span>DATE</span>
            <span>SECTION</span>
            <span>TITLE</span>
          </div>

          <ul className="list-none p-0 m-0">
            {filteredNotes.map((note, idx) => {
              const indexNo = String(idx + 1).padStart(2, '0');
              const dateStr = (note.publishedDate || note.created || '').slice(
                0,
                10
              );
              const section = (
                note.category ||
                (note.tags && note.tags.length > 0 ? note.tags[0] : 'NOTE')
              ).toUpperCase();
              const stage = note.status
                ? STAGE_LABEL[normalizeStage(note.status)]
                : null;

              return (
                <li
                  key={note.slug}
                  className="border-b transition-colors hover:bg-bg-surface focus-within:bg-bg-surface"
                  style={{
                    borderBottomColor: 'var(--mds-color-border-subtle)',
                  }}
                >
                  <Link
                    href={`/notes/${note.slug}`}
                    className="mds-link block px-2 py-3.5 select-text"
                    style={{ textDecoration: 'none' }}
                  >
                    <div className="hidden md:grid md:grid-cols-[148px_140px_1fr] md:gap-4 md:items-baseline">
                      <div className="flex items-baseline gap-2.5 text-xs tabular-nums">
                        <span style={{ color: 'var(--mds-color-text-muted)' }}>
                          {indexNo}
                        </span>
                        <span
                          style={{ color: 'var(--mds-color-text-secondary)' }}
                        >
                          {dateStr || '—'}
                        </span>
                      </div>

                      <div
                        className="text-xs uppercase tracking-wider truncate"
                        style={{ color: 'var(--mds-color-text-secondary)' }}
                      >
                        {section}
                      </div>

                      <div className="flex items-baseline justify-between gap-4 min-w-0">
                        <div className="min-w-0 flex-1">
                          <h2
                            className="text-base font-bold font-serif tracking-tight truncate"
                            style={{ color: 'var(--mds-color-text-primary)' }}
                          >
                            {note.title}
                          </h2>
                          {note.excerpt && (
                            <p
                              className="mt-0.5 text-xs font-sans truncate"
                              style={{
                                color: 'var(--mds-color-text-secondary)',
                              }}
                            >
                              {note.excerpt}
                            </p>
                          )}
                        </div>
                        {stage && (
                          <span
                            className="shrink-0 font-mono text-xs font-bold tracking-[0.14em] uppercase"
                            style={{
                              color: 'var(--mds-color-brand-primary-hover)',
                            }}
                          >
                            {stage}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="md:hidden space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                        <div
                          className="flex items-center gap-2 truncate"
                          style={{ color: 'var(--mds-color-text-secondary)' }}
                        >
                          <span
                            style={{ color: 'var(--mds-color-text-muted)' }}
                          >
                            {indexNo}
                          </span>
                          <span>·</span>
                          <span>{dateStr || '—'}</span>
                          <span>·</span>
                          <span className="uppercase truncate">{section}</span>
                        </div>
                        {stage && (
                          <span
                            className="shrink-0 font-mono font-bold tracking-[0.14em] uppercase"
                            style={{
                              color: 'var(--mds-color-brand-primary-hover)',
                            }}
                          >
                            {stage}
                          </span>
                        )}
                      </div>
                      <h2
                        className="text-base font-bold font-serif tracking-tight"
                        style={{ color: 'var(--mds-color-text-primary)' }}
                      >
                        {note.title}
                      </h2>
                      {note.excerpt && (
                        <p
                          className="text-xs font-sans truncate"
                          style={{ color: 'var(--mds-color-text-secondary)' }}
                        >
                          {note.excerpt}
                        </p>
                      )}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
