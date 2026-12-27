'use client';

import type React from 'react';
import { TableOfContents, type Heading } from './TableOfContents';
import { MiniLocalGraph } from './MiniLocalGraph';
import type { LocalGraphNeighbor } from '@/lib/relations';
import type { SeriesContext } from '@/lib/series';
import {
  setViewTransitionDirection,
  type ViewTransitionDirection,
} from '@/lib/view-transition';

export interface ArticleRightRailProps {
  slug: string;
  title: string;
  headings: Heading[];
  relations: LocalGraphNeighbor[];
  seriesContext: SeriesContext | null;
}

/**
 * Desktop Right Sticky Rail (>= 1280px ONLY via .mds-right-rail, completely
 * hidden on < 1280px). Houses:
 *  1) CONTENTS — active-section scroll-spy TOC
 *  2) RELATIONS — compact 2px monoline MiniLocalGraph (omitted when 0 neighbors)
 *  3) PAGE FLIP — compact Prev/Next flip control for serialized articles
 */
export function ArticleRightRail({
  slug,
  title,
  headings,
  relations,
  seriesContext,
}: ArticleRightRailProps) {
  const hasToc = headings.length > 0;
  const hasRelations = relations.length > 0;
  const hasSeriesFlip = Boolean(
    seriesContext && (seriesContext.prev || seriesContext.next)
  );

  if (!hasToc && !hasRelations && !hasSeriesFlip) return null;

  const handleFlipClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    dir: ViewTransitionDirection
  ) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    setViewTransitionDirection(dir);
  };

  return (
    <aside
      aria-label="기사 보조 탐색 레일"
      data-article-right-rail=""
      className="mds-right-rail"
    >
      <div
        className="sticky top-24 space-y-4 overflow-y-auto mds-rail-scroll pr-1.5"
        style={{ maxHeight: 'calc(100vh - 112px)' }}
      >
        {/* (a) CONTENTS — Active Section TOC */}
        {hasToc && (
          <section
            aria-label="본문 목차"
            data-rail-toc=""
            className="border-t-2 pt-3"
            style={{ borderColor: 'var(--mds-color-border-default)' }}
          >
            <div
              className="flex items-center justify-between gap-2 pb-2 mb-1 border-b font-mono text-xs uppercase"
              style={{
                borderColor: 'var(--mds-color-border-subtle)',
                color: 'var(--mds-color-text-secondary)',
                letterSpacing: '0.16em',
              }}
            >
              <span className="font-bold">CONTENTS</span>
              <span
                className="tabular-nums"
                style={{ color: 'var(--mds-color-text-muted)' }}
              >
                {headings.length}
              </span>
            </div>
            <div
              className="overflow-y-auto mds-rail-scroll pr-1.5"
              style={{ maxHeight: 'min(48vh, 420px)' }}
            >
              <TableOfContents headings={headings} />
            </div>
          </section>
        )}

        {/* (b) RELATIONS — 2px Monoline Mini LocalGraph (omitted if 0 neighbors) */}
        {hasRelations && (
          <MiniLocalGraph
            currentSlug={slug}
            currentTitle={title}
            neighbors={relations}
          />
        )}

        {/* (c) PAGE FLIP — Zero-Overlap Compact Prev/Next Control for Serialized Articles */}
        {seriesContext && hasSeriesFlip && (
          <section
            aria-label="시리즈 이전·다음 편 넘기기"
            data-rail-flip=""
            className="border rounded-sm p-3"
            style={{
              borderColor: 'var(--mds-color-border-default)',
              backgroundColor: 'var(--mds-color-bg-surface)',
            }}
          >
            <div
              className="flex items-center justify-between gap-2 pb-2 mb-2 border-b font-mono text-xs uppercase"
              style={{
                borderColor: 'var(--mds-color-border-subtle)',
                color: 'var(--mds-color-text-secondary)',
                letterSpacing: '0.14em',
              }}
            >
              <span className="font-bold tabular-nums">
                EP {String(seriesContext.seriesOrder).padStart(2, '0')} /{' '}
                {String(seriesContext.total).padStart(2, '0')}
              </span>
              <span
                className="px-1.5 py-0.5 border rounded-sm"
                style={{
                  borderColor: 'var(--mds-color-border-default)',
                  color: 'var(--mds-color-text-muted)',
                }}
              >
                ← / →
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {seriesContext.prev ? (
                <a
                  href={`/notes/${seriesContext.prev.slug}`}
                  data-vt-trigger="prev"
                  title={`이전 편: ${seriesContext.prev.title}`}
                  onClick={(e) => handleFlipClick(e, 'prev')}
                  className="inline-flex items-center justify-center min-h-11 px-2 border-2 rounded-sm font-mono text-xs font-semibold transition-colors hover:bg-bg-overlay mds-focus-ring"
                  style={{
                    borderColor: 'var(--mds-color-border-default)',
                    color: 'var(--mds-color-text-primary)',
                  }}
                >
                  ← 이전 편
                </a>
              ) : (
                <span
                  aria-disabled="true"
                  className="inline-flex items-center justify-center min-h-11 px-2 border rounded-sm font-mono text-xs opacity-40 select-none"
                  style={{
                    borderColor: 'var(--mds-color-border-subtle)',
                    color: 'var(--mds-color-text-muted)',
                  }}
                >
                  첫 편
                </span>
              )}

              {seriesContext.next ? (
                <a
                  href={`/notes/${seriesContext.next.slug}`}
                  data-vt-trigger="next"
                  title={`다음 편: ${seriesContext.next.title}`}
                  onClick={(e) => handleFlipClick(e, 'next')}
                  className="inline-flex items-center justify-center min-h-11 px-2 border-2 rounded-sm font-mono text-xs font-bold transition-colors hover:bg-bg-overlay mds-focus-ring"
                  style={{
                    borderColor: 'var(--mds-color-brand-primary)',
                    color: 'var(--mds-color-brand-primary-hover)',
                  }}
                >
                  다음 편 →
                </a>
              ) : (
                <span
                  aria-disabled="true"
                  className="inline-flex items-center justify-center min-h-11 px-2 border rounded-sm font-mono text-xs opacity-40 select-none"
                  style={{
                    borderColor: 'var(--mds-color-border-subtle)',
                    color: 'var(--mds-color-text-muted)',
                  }}
                >
                  완결편
                </span>
              )}
            </div>
          </section>
        )}
      </div>
    </aside>
  );
}
