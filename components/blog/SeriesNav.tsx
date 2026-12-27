'use client';

import type React from 'react';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { SeriesEntry } from '@/lib/series';
import {
  READ_PROGRESS_EVENT,
  readCompletedSlugs,
} from '@/lib/reading-progress';
import {
  setViewTransitionDirection,
  type ViewTransitionDirection,
} from '@/lib/view-transition';

interface SeriesNavProps {
  series: string;
  seriesOrder: number;
  total: number;
  prev?: SeriesEntry;
  next?: SeriesEntry;
  entries: SeriesEntry[];
  currentSlug: string;
}

/**
 * Episode navigation panel for Special Issues.
 * Prev/Next (← 이전 편 / 다음 편 →) use real <a> anchors paired with
 * setViewTransitionDirection('prev' | 'next') so native MPA @view-transition
 * fires the 2px amber directional wipe cleanly.
 */
export function SeriesNav({
  series,
  seriesOrder,
  total,
  prev,
  next,
  entries,
  currentSlug,
}: SeriesNavProps) {
  const [completedSlugs, setCompletedSlugs] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setCompletedSlugs(readCompletedSlugs());
    sync();
    window.addEventListener(READ_PROGRESS_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(READ_PROGRESS_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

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
      aria-label={`${series} 연재 목차 및 이전/다음 편 이동`}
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
      {/* Header */}
      <div
        className="px-5 py-4 border-b"
        style={{ borderColor: 'var(--mds-color-border-default)' }}
      >
        <div
          className="flex items-center justify-between gap-2 font-mono text-xs uppercase mb-1.5"
          style={{ letterSpacing: '0.18em' }}
        >
          <span
            className="font-bold"
            style={{ color: 'var(--mds-color-brand-primary-hover)' }}
          >
            SPECIAL ISSUE • 연재 목차
          </span>
          <span
            className="tabular-nums"
            style={{
              color: 'var(--mds-color-text-secondary)',
              letterSpacing: '0.14em',
            }}
          >
            EP {String(seriesOrder).padStart(2, '0')} OF{' '}
            {String(total).padStart(2, '0')}
          </span>
        </div>
        <h3
          className="text-xl font-bold leading-tight"
          style={{
            color: 'var(--mds-color-text-primary)',
            fontFamily: 'var(--font-cinematic, serif)',
          }}
        >
          <Link
            href={`/series/${encodeURIComponent(series)}`}
            className="mds-link"
            style={{ color: 'inherit' }}
          >
            {series}
          </Link>
        </h3>
      </div>

      {/* List of Entries */}
      <div className="px-4 py-2">
        <ul
          className="divide-y overflow-y-auto scrollbar-thin"
          style={{
            borderColor: 'var(--mds-color-border-subtle)',
            maxHeight: '360px',
          }}
        >
          {entries.map((entry, idx) => {
            const isActive = entry.slug === currentSlug;
            const isRead = completedSlugs.includes(entry.slug);
            const direction: ViewTransitionDirection | null =
              idx + 1 > seriesOrder
                ? 'next'
                : idx + 1 < seriesOrder
                  ? 'prev'
                  : null;

            return (
              <li
                key={entry.slug}
                style={{ borderColor: 'var(--mds-color-border-subtle)' }}
              >
                <a
                  href={`/notes/${entry.slug}`}
                  onClick={(event) => {
                    if (direction) handleDirectionalNav(event, direction);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center min-h-11 gap-3 px-3 py-2.5 text-sm transition-colors ${
                    isActive
                      ? 'font-bold border-l-2'
                      : 'hover:bg-bg-overlay'
                  }`}
                  style={{
                    color: isActive
                      ? 'var(--mds-color-text-primary)'
                      : 'var(--mds-color-text-secondary)',
                    backgroundColor: isActive
                      ? 'var(--mds-color-bg-overlay)'
                      : 'transparent',
                    borderLeftColor: isActive
                      ? 'var(--mds-color-brand-primary)'
                      : 'transparent',
                  }}
                >
                  <span
                    className="font-mono text-xs font-bold tabular-nums shrink-0"
                    style={{
                      color: isActive || isRead
                        ? 'var(--mds-color-brand-primary-hover)'
                        : 'var(--mds-color-text-secondary)',
                    }}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="leading-snug flex-1">{entry.title}</span>
                  {isRead && (
                    <span
                      className="font-mono text-xs font-bold shrink-0"
                      style={{ color: 'var(--mds-color-brand-primary)' }}
                      aria-label="완독"
                    >
                      READ
                    </span>
                  )}
                </a>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Footer: Native <a> Prev/Next MPA @view-transition triggers */}
      <div
        className="grid grid-cols-1 sm:grid-cols-2 px-5 py-4 border-t gap-3"
        style={{
          borderColor: 'var(--mds-color-border-default)',
          backgroundColor: 'var(--mds-color-bg-base)',
        }}
      >
        {prev ? (
          <a
            href={`/notes/${prev.slug}`}
            data-vt-trigger="prev"
            onClick={(event) => handleDirectionalNav(event, 'prev')}
            className="flex flex-col justify-center min-h-11 px-4 py-3 border-2 rounded-sm transition-colors hover:bg-bg-surface"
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
            className="flex items-center justify-center min-h-11 px-4 py-3 border-2 rounded-sm font-mono text-xs font-medium uppercase transition-colors hover:bg-bg-surface"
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
            className="flex flex-col justify-center items-end text-right min-h-11 px-4 py-3 border-2 rounded-sm transition-colors hover:bg-bg-overlay"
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
            className="flex items-center justify-center min-h-11 px-4 py-3 border-2 rounded-sm font-mono text-xs font-bold uppercase transition-colors hover:bg-bg-overlay"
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
