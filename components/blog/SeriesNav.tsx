'use client';

import type React from 'react';
import Link from 'next/link';
import type { SeriesEntry } from '@/lib/series';
import {
  setViewTransitionDirection,
  type ViewTransitionDirection,
} from '@/lib/view-transition';

export interface SeriesNavProps {
  series: string;
  seriesOrder: number;
  total: number;
  prev?: SeriesEntry;
  next?: SeriesEntry;
  entries?: SeriesEntry[];
  currentSlug?: string;
}

/**
 * Streamlined end-of-article Prev/Next bar for Special Issues, resting quietly
 * below the READ Colophon Stamp. The full collapsible episode list lives in the
 * top SeriesRibbon so the bottom stays poised and uncluttered.
 *
 * Prev/Next (← 이전 편 / 다음 편 →) use native <a> anchors paired with
 * setViewTransitionDirection('prev' | 'next') so native MPA @view-transition
 * fires the 2px amber directional wipe cleanly.
 */
export function SeriesNav({
  series,
  seriesOrder,
  total,
  prev,
  next,
}: SeriesNavProps) {
  const handleDirectionalNav = (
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
    <nav
      aria-label={`${series} 이전/다음 편 이동`}
      data-series-nav=""
      className="flex flex-col rounded-sm overflow-hidden border-t-2 border-b border-x"
      style={{
        backgroundColor: 'var(--mds-color-bg-surface)',
        borderTopColor: 'var(--mds-color-text-primary)',
        borderRightColor: 'var(--mds-color-border-default)',
        borderBottomColor: 'var(--mds-color-border-default)',
        borderLeftColor: 'var(--mds-color-border-default)',
      }}
    >
      {/* Crisp Minimal Header */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-2.5 border-b font-mono text-xs"
        style={{
          borderColor: 'var(--mds-color-border-default)',
          backgroundColor: 'var(--mds-color-bg-surface)',
        }}
      >
        <div
          className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0"
          style={{ letterSpacing: '0.12em' }}
        >
          <span
            className="font-bold uppercase shrink-0"
            style={{ color: 'var(--mds-color-brand-primary-hover)' }}
          >
            SPECIAL ISSUE
          </span>
          <span
            aria-hidden="true"
            style={{ color: 'var(--mds-color-text-muted)' }}
          >
            ·
          </span>
          <span
            className="font-medium truncate"
            style={{ color: 'var(--mds-color-text-primary)' }}
          >
            {series}
          </span>
          <span
            aria-hidden="true"
            style={{ color: 'var(--mds-color-text-muted)' }}
          >
            ·
          </span>
          <span
            className="tabular-nums shrink-0 uppercase"
            style={{ color: 'var(--mds-color-text-secondary)' }}
          >
            EP {String(seriesOrder).padStart(2, '0')} /{' '}
            {String(total).padStart(2, '0')}
          </span>
        </div>

        <Link
          href={`/series/${encodeURIComponent(series)}`}
          data-series-monograph-link=""
          className="inline-flex items-center min-h-11 px-1 font-mono text-xs font-semibold shrink-0 mds-link transition-colors"
          style={{
            color: 'var(--mds-color-text-secondary)',
            letterSpacing: '0.1em',
          }}
        >
          특집호 표지 →
        </Link>
      </div>

      {/* Poised 2-Column Prev/Next Bar (Native <a> MPA @view-transition triggers) */}
      <div
        className="grid grid-cols-1 sm:grid-cols-2 px-4 sm:px-5 py-4 gap-3"
        style={{ backgroundColor: 'var(--mds-color-bg-base)' }}
      >
        {prev ? (
          <a
            href={`/notes/${prev.slug}`}
            data-vt-trigger="prev"
            onClick={(event) => handleDirectionalNav(event, 'prev')}
            className="flex flex-col justify-center min-h-11 px-4 py-3 border-2 rounded-sm transition-colors hover:bg-bg-surface mds-focus-ring"
            style={{
              borderColor: 'var(--mds-color-border-default)',
              color: 'var(--mds-color-text-primary)',
            }}
          >
            <span
              className="font-mono text-xs font-bold uppercase mb-0.5"
              style={{
                color: 'var(--mds-color-text-secondary)',
                letterSpacing: '0.16em',
              }}
            >
              ← 이전 편
            </span>
            <span className="font-serif text-sm font-bold truncate">
              {prev.title}
            </span>
          </a>
        ) : (
          <Link
            href="/series"
            className="flex items-center justify-center min-h-11 px-4 py-3 border-2 rounded-sm font-mono text-xs font-medium uppercase transition-colors hover:bg-bg-surface mds-focus-ring"
            style={{
              borderColor: 'var(--mds-color-border-default)',
              color: 'var(--mds-color-text-primary)',
              letterSpacing: '0.16em',
            }}
          >
            ← 특집호 책장
          </Link>
        )}

        {next ? (
          <a
            href={`/notes/${next.slug}`}
            data-vt-trigger="next"
            onClick={(event) => handleDirectionalNav(event, 'next')}
            className="flex flex-col justify-center items-end text-right min-h-11 px-4 py-3 border-2 rounded-sm transition-colors hover:bg-bg-overlay mds-focus-ring"
            style={{
              borderColor: 'var(--mds-color-brand-primary)',
              color: 'var(--mds-color-text-primary)',
            }}
          >
            <span
              className="font-mono text-xs font-bold uppercase mb-0.5"
              style={{
                color: 'var(--mds-color-brand-primary-hover)',
                letterSpacing: '0.16em',
              }}
            >
              다음 편 →
            </span>
            <span className="font-serif text-sm font-bold truncate max-w-full">
              {next.title}
            </span>
          </a>
        ) : (
          <Link
            href="/series"
            className="flex items-center justify-center min-h-11 px-4 py-3 border-2 rounded-sm font-mono text-xs font-bold uppercase transition-colors hover:bg-bg-overlay mds-focus-ring"
            style={{
              borderColor: 'var(--mds-color-brand-primary)',
              color: 'var(--mds-color-brand-primary-hover)',
              letterSpacing: '0.16em',
            }}
          >
            전체 특집호 책장 →
          </Link>
        )}
      </div>
    </nav>
  );
}
