'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check } from 'lucide-react';
import type { SeriesSummary } from '@/lib/series';
import {
  getSeriesReadProgress,
  READ_PROGRESS_EVENT,
  readCompletedSlugs,
} from '@/lib/reading-progress';
import { SeriesBookplateFrame } from '@/components/editorial/bookplates/SeriesBookplateFrame';

interface SeriesShelfProps {
  seriesList: SeriesSummary[];
}

const MICRO = {
  fontFamily: 'var(--mds-font-mono, monospace)',
  letterSpacing: '0.16em',
};

/**
 * Stripe Press-inspired Special Issues Shelf.
 * Each monograph features episode-proportional spine thickness, unique monoline
 * SVG cover plate, localStorage-backed completion progress (with READ seal),
 * and hover/focus pull-out (-14px translateY, solid offset shadow, +50ms stagger).
 */
export function SeriesShelf({ seriesList }: SeriesShelfProps) {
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

  if (seriesList.length === 0) {
    return (
      <div
        className="border-y py-12 text-center font-mono text-xs uppercase"
        style={{
          borderColor: 'var(--mds-color-border-subtle)',
          color: 'var(--mds-color-text-muted)',
          ...MICRO,
        }}
      >
        등록된 특집호가 없습니다.
      </div>
    );
  }

  const gridClassName =
    seriesList.length === 2
      ? 'grid grid-cols-1 lg:grid-cols-2 max-w-4xl mx-auto gap-8 pt-4 pb-6 items-stretch'
      : 'grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4 pb-6 items-stretch';

  return (
    <div
      data-series-shelf=""
      data-series-count={seriesList.length}
      className={gridClassName}
    >
      {seriesList.map((item) => {
        const seriesUrl = `/series/${encodeURIComponent(item.series)}`;
        const progress = getSeriesReadProgress(
          item.entries.map((e) => e.slug),
          completedSlugs
        );
        // Episode-proportional spine thickness (22px base + 4px per episode, capped at 46px)
        const spineWidthPx = Math.min(46, Math.max(24, 18 + item.total * 4));

        return (
          <article
            key={item.series}
            data-issue-card={item.issueNumber}
            data-spine-width={spineWidthPx}
            className="mds-issue-card flex flex-row h-full"
          >
            {/* Episode-proportional Monograph Spine */}
            <div
              className="mds-issue-card__spine"
              style={{ width: `${spineWidthPx}px` }}
              aria-hidden="true"
            >
              <span
                className="mds-issue-card__spine-text"
                style={{ color: 'var(--mds-color-brand-primary)' }}
              >
                ISSUE {item.issueNumber}
              </span>
              <span className="mds-issue-card__spine-text tabular-nums">
                {String(item.total).padStart(2, '0')} EP
              </span>
            </div>

            {/* Cover Face + Staggered TOC Preview */}
            <div className="flex flex-1 flex-col justify-between p-5 min-w-0">
              <div>
                {/* Top Kicker + Completion Progress / READ Seal */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className="font-mono text-xs font-bold uppercase tabular-nums"
                    style={{
                      ...MICRO,
                      color: 'var(--mds-color-brand-primary)',
                    }}
                  >
                    ISSUE {item.issueNumber}
                  </span>

                  <span
                    data-series-progress={`${progress.completed}/${progress.total}`}
                    data-series-complete={progress.isComplete ? 'true' : 'false'}
                    className="inline-flex items-center gap-1 px-2 py-0.5 border font-mono text-xs font-bold uppercase tabular-nums rounded-sm"
                    style={{
                      borderColor: progress.isComplete
                        ? 'var(--mds-color-brand-primary)'
                        : 'var(--mds-color-border-default)',
                      backgroundColor: progress.isComplete
                        ? 'var(--mds-color-brand-primary)'
                        : 'var(--mds-color-bg-base)',
                      color: progress.isComplete
                        ? 'var(--mds-color-text-inverse)'
                        : 'var(--mds-color-text-secondary)',
                    }}
                  >
                    {progress.isComplete && (
                      <Check size={11} strokeWidth={2.5} aria-hidden="true" />
                    )}
                    <span>
                      {progress.completed}/{progress.total}{' '}
                      {progress.isComplete ? 'READ' : 'EP'}
                    </span>
                  </span>
                </div>

                {/* Art Nouveau Bookplate (ISSUE 01-02) / Generative Monoline Fallback */}
                <Link
                  href={seriesUrl}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="block border p-3 mb-4"
                  style={{
                    borderColor: 'var(--mds-color-border-subtle)',
                    backgroundColor: 'var(--mds-color-bg-base)',
                  }}
                >
                  <SeriesBookplateFrame series={item.series} />
                </Link>

                {/* Edition Tag + Serif Issue Title */}
                <div
                  className="font-mono text-xs uppercase mb-1.5"
                  style={{
                    color: 'var(--mds-color-text-muted)',
                    letterSpacing: '0.12em',
                  }}
                >
                  {item.editionTag}
                </div>

                <h2 className="font-serif text-xl font-bold leading-snug tracking-tight keep-all">
                  <Link
                    href={seriesUrl}
                    className="mds-link"
                    style={{ color: 'var(--mds-color-text-primary)' }}
                  >
                    {item.series}
                  </Link>
                </h2>

                <p
                  className="mt-2 text-xs leading-relaxed keep-all"
                  style={{ color: 'var(--mds-color-text-secondary)' }}
                >
                  {item.subtitle}
                </p>

                {/* 2px Progress Hairline */}
                <div
                  className="mt-4 w-full overflow-hidden"
                  style={{
                    height: '2px',
                    backgroundColor: 'var(--mds-color-border-subtle)',
                  }}
                  aria-hidden="true"
                >
                  <div
                    className="h-full origin-left transition-transform"
                    style={{
                      transform: `scaleX(${progress.total > 0 ? progress.completed / progress.total : 0})`,
                      backgroundColor: 'var(--mds-color-brand-primary)',
                    }}
                  />
                </div>

                {/* +50ms Staggered Episode TOC Preview */}
                <ol
                  className="mt-4 pt-2 border-t space-y-0"
                  style={{ borderColor: 'var(--mds-color-border-subtle)' }}
                >
                  {item.entries.map((entry, idx) => {
                    const isRead = completedSlugs.includes(entry.slug);
                    return (
                      <li
                        key={entry.slug}
                        className="mds-issue-card__toc-item flex items-center gap-2 text-xs leading-snug"
                        style={
                          {
                            '--stagger-index': idx,
                            color: isRead
                              ? 'var(--mds-color-text-primary)'
                              : 'var(--mds-color-text-secondary)',
                          } as React.CSSProperties
                        }
                      >
                        <span
                          className="font-mono tabular-nums shrink-0 font-semibold"
                          style={{
                            color: isRead
                              ? 'var(--mds-color-brand-primary)'
                              : 'var(--mds-color-text-muted)',
                          }}
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <Link
                          href={`/notes/${entry.slug}`}
                          className="inline-flex min-h-11 items-center flex-1 min-w-0 hover:underline underline-offset-2"
                          style={{ color: 'inherit' }}
                        >
                          <span className="truncate">{entry.title}</span>
                        </Link>
                        {isRead && (
                          <span
                            className="font-mono text-xs shrink-0"
                            style={{ color: 'var(--mds-color-brand-primary)' }}
                            aria-label="완독"
                          >
                            ✓
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Footer Action */}
              <div
                className="mt-5 pt-3 border-t flex items-center justify-between"
                style={{ borderColor: 'var(--mds-color-border-subtle)' }}
              >
                <Link
                  href={seriesUrl}
                  className="inline-flex min-h-11 items-center gap-1.5 font-mono text-xs font-bold uppercase mds-link"
                  style={{
                    ...MICRO,
                    color: 'var(--mds-color-brand-primary)',
                  }}
                >
                  <span>특집호 펼치기</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </Link>
                <span
                  className="font-mono text-xs tabular-nums"
                  style={{ color: 'var(--mds-color-text-muted)' }}
                >
                  {item.total} PARTS
                </span>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
