'use client';

import type React from 'react';
import { useEffect, useId, useState } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import type { SeriesEntry } from '@/lib/series';
import {
  READ_PROGRESS_EVENT,
  readCompletedSlugs,
} from '@/lib/reading-progress';
import {
  setViewTransitionDirection,
  type ViewTransitionDirection,
} from '@/lib/view-transition';

export interface SeriesRibbonProps {
  series: string;
  issueNumber: string;
  seriesOrder: number;
  total: number;
  prev?: SeriesEntry;
  next?: SeriesEntry;
  entries: SeriesEntry[];
  currentSlug: string;
}

/**
 * Compact 1-line Top Series Ribbon rendered right below the article header
 * rule on serialized monographs. Expands inline to show the episode list and
 * Prev/Next bidirectional MPA @view-transition anchors.
 */
export function SeriesRibbon({
  series,
  issueNumber,
  seriesOrder,
  total,
  prev,
  next,
  entries,
  currentSlug,
}: SeriesRibbonProps) {
  const [expanded, setExpanded] = useState(false);
  const [completedSlugs, setCompletedSlugs] = useState<string[]>([]);
  const panelId = useId();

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

  const epCurrent = String(seriesOrder).padStart(2, '0');
  const epTotal = String(total).padStart(2, '0');

  return (
    <section
      aria-label={`${series} 상단 연재 리본`}
      data-series-ribbon=""
      data-expanded={expanded ? 'true' : 'false'}
      className="mb-8 border rounded-sm overflow-hidden"
      style={{
        borderColor: 'var(--mds-color-border-default)',
        backgroundColor: 'var(--mds-color-bg-surface)',
      }}
    >
      <div className="flex items-center justify-between gap-3 px-4 py-1">
        <div className="flex items-center gap-2 min-w-0 font-mono text-xs">
          <span
            className="font-bold uppercase shrink-0 tabular-nums"
            style={{
              color: 'var(--mds-color-brand-primary)',
              letterSpacing: '0.14em',
            }}
          >
            ISSUE {issueNumber}
          </span>
          <span
            aria-hidden="true"
            style={{ color: 'var(--mds-color-text-muted)' }}
          >
            ·
          </span>
          <Link
            href={`/series/${encodeURIComponent(series)}`}
            className="font-serif text-sm font-bold truncate mds-link"
            style={{ color: 'var(--mds-color-text-primary)' }}
          >
            {series}
          </Link>
          <span
            className="hidden sm:inline shrink-0 tabular-nums"
            style={{ color: 'var(--mds-color-text-secondary)' }}
          >
            — EP {epCurrent} / {epTotal}
          </span>
          {(prev || next) && (
            <span
              className="hidden md:inline-flex items-center px-1.5 py-0.5 border rounded-sm shrink-0"
              style={{
                borderColor: 'var(--mds-color-border-default)',
                color: 'var(--mds-color-text-muted)',
              }}
              title="키보드 좌우 화살표(← / →)로 이전·다음 편 이동"
            >
              ← / →
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          aria-controls={panelId}
          data-series-ribbon-toggle=""
          className="inline-flex items-center justify-center gap-1.5 min-h-11 px-3 shrink-0 font-mono text-xs font-bold uppercase cursor-pointer mds-focus-ring"
          style={{
            color: 'var(--mds-color-brand-primary)',
            letterSpacing: '0.12em',
          }}
        >
          <span className="sm:hidden tabular-nums">
            {epCurrent}/{epTotal}
          </span>
          <span className="whitespace-nowrap">연재 목차</span>
          <ChevronDown
            size={14}
            aria-hidden="true"
            className={`mds-state ${expanded ? 'rotate-180' : ''}`}
          />
        </button>
      </div>

      {expanded && (
        <div
          id={panelId}
          data-series-ribbon-panel=""
          className="border-t px-4 py-3 space-y-3"
          style={{
            borderColor: 'var(--mds-color-border-subtle)',
            backgroundColor: 'var(--mds-color-bg-base)',
          }}
        >
          <ol
            className="divide-y"
            style={{ borderColor: 'var(--mds-color-border-subtle)' }}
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
                    className={`flex items-center min-h-11 gap-3 px-2.5 py-2 text-xs sm:text-sm transition-colors ${
                      isActive ? 'font-bold border-l-2' : 'hover:bg-bg-surface'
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
                        color:
                          isActive || isRead
                            ? 'var(--mds-color-brand-primary)'
                            : 'var(--mds-color-text-muted)',
                      }}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="flex-1 truncate">{entry.title}</span>
                    {isRead && (
                      <span
                        className="font-mono text-xs font-bold shrink-0"
                        style={{ color: 'var(--mds-color-brand-primary)' }}
                      >
                        READ
                      </span>
                    )}
                  </a>
                </li>
              );
            })}
          </ol>

          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t"
            style={{ borderColor: 'var(--mds-color-border-subtle)' }}
          >
            {prev ? (
              <a
                href={`/notes/${prev.slug}`}
                data-vt-trigger="prev"
                onClick={(event) => handleDirectionalNav(event, 'prev')}
                className="inline-flex items-center justify-center min-h-11 px-3 py-2 border-2 rounded-sm font-mono text-xs font-semibold uppercase transition-colors hover:bg-bg-surface"
                style={{
                  borderColor: 'var(--mds-color-border-default)',
                  color: 'var(--mds-color-text-primary)',
                  letterSpacing: '0.12em',
                }}
              >
                ← 이전 편
              </a>
            ) : (
              <Link
                href="/series"
                className="inline-flex items-center justify-center min-h-11 px-3 py-2 border-2 rounded-sm font-mono text-xs font-semibold uppercase transition-colors hover:bg-bg-surface"
                style={{
                  borderColor: 'var(--mds-color-border-default)',
                  color: 'var(--mds-color-text-secondary)',
                  letterSpacing: '0.12em',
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
                className="inline-flex items-center justify-center min-h-11 px-3 py-2 border-2 rounded-sm font-mono text-xs font-bold uppercase transition-colors hover:bg-bg-overlay"
                style={{
                  borderColor: 'var(--mds-color-brand-primary)',
                  color: 'var(--mds-color-brand-primary-hover)',
                  letterSpacing: '0.12em',
                }}
              >
                다음 편 →
              </a>
            ) : (
              <Link
                href="/series"
                className="inline-flex items-center justify-center min-h-11 px-3 py-2 border-2 rounded-sm font-mono text-xs font-bold uppercase transition-colors hover:bg-bg-overlay"
                style={{
                  borderColor: 'var(--mds-color-brand-primary)',
                  color: 'var(--mds-color-brand-primary-hover)',
                  letterSpacing: '0.12em',
                }}
              >
                전체 특집호 책장 →
              </Link>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
