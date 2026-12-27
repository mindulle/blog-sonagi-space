'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import {
  resolveArticleBookplate,
  type BookplateId,
} from '@/components/editorial/bookplates/resolver';

export interface HomeArchiveRowItem {
  slug: string;
  dateLabel: string;
  categoryLabel: string;
  title: string;
  excerpt: string;
  series?: string;
  tags?: string[];
  plateId?: BookplateId;
  plateLabel?: string;
}

interface HomeArchiveWithPreviewProps {
  items: HomeArchiveRowItem[];
  /**
   * Pre-rendered Art Nouveau bookplate SVG nodes keyed by BookplateId,
   * built on the server so client JS never bundles SVG path strings.
   */
  plateMap?: Partial<Record<BookplateId, React.ReactNode>>;
}

/**
 * Desktop Home archive index paired with a zero-CLS sticky right-margin
 * GP66 Art Nouveau Bookplate preview that reacts to row hover and focus.
 */
export function HomeArchiveWithPreview({
  items,
  plateMap = {},
}: HomeArchiveWithPreviewProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (items.length === 0) return null;

  const activeItem = items[activeIndex] ?? items[0];
  const resolved = resolveArticleBookplate({
    slug: activeItem.slug,
    series: activeItem.series,
    category: activeItem.categoryLabel,
    tags: activeItem.tags,
  });
  const activePlateId: BookplateId = activeItem.plateId ?? resolved.id;
  const plateCode = activeItem.plateLabel ?? resolved.label;
  const activePlateNode = plateMap[activePlateId] ?? null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left 8 columns: 1px hairline article index */}
      <div
        className="lg:col-span-8 border-t"
        style={{ borderColor: 'var(--mds-color-border-subtle)' }}
      >
        {items.map((item, idx) => {
          const isSelected = idx === activeIndex;
          return (
            <Link
              key={item.slug}
              href={`/notes/${item.slug}`}
              onMouseEnter={() => setActiveIndex(idx)}
              onFocus={() => setActiveIndex(idx)}
              data-archive-row={item.slug}
              data-active={isSelected ? 'true' : 'false'}
              className="group mds-archive-row block border-b py-5 transition-colors px-2 -mx-2 mds-link"
              style={{
                borderColor: 'var(--mds-color-border-subtle)',
              }}
            >
              <div className="grid md:grid-cols-12 gap-2 md:gap-4 items-baseline">
                <div className="md:col-span-4 flex items-center gap-3 font-mono text-xs">
                  <span style={{ color: 'var(--mds-color-text-secondary)' }}>
                    {item.dateLabel || 'UNDATED'}
                  </span>
                  <span
                    className="uppercase tracking-wider"
                    style={{
                      color: isSelected
                        ? 'var(--mds-color-brand-primary)'
                        : 'var(--mds-color-text-secondary)',
                    }}
                  >
                    {item.categoryLabel}
                  </span>
                </div>

                <div className="md:col-span-7">
                  <h3
                    className="font-serif font-bold tracking-tight keep-all text-lg sm:text-xl"
                    style={{ color: 'var(--mds-color-text-primary)' }}
                  >
                    {item.title}
                  </h3>
                </div>

                <div className="hidden md:flex md:col-span-1 justify-end pr-1">
                  <ArrowUpRight
                    size={18}
                    aria-hidden="true"
                    className="mds-nudge group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    style={{
                      color: isSelected
                        ? 'var(--mds-color-brand-primary)'
                        : 'var(--mds-color-text-secondary)',
                    }}
                  />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Right 4 columns (desktop): Zero-CLS 6-Plate Art Nouveau SVG Preview */}
      <aside
        aria-label="선택된 기사 도판 미리보기"
        data-home-plate-preview=""
        data-preview-slug={activeItem.slug}
        data-preview-plate={activePlateId}
        className="hidden lg:block lg:col-span-4 sticky top-24"
      >
        <div
          className="border-2 rounded-sm p-4"
          style={{
            borderColor: 'var(--mds-color-text-primary)',
            backgroundColor: 'var(--mds-color-bg-surface)',
          }}
        >
          <div
            className="flex items-center justify-between gap-2 pb-2 mb-3 border-b font-mono text-xs uppercase"
            style={{
              borderColor: 'var(--mds-color-border-subtle)',
              color: 'var(--mds-color-brand-primary)',
              letterSpacing: '0.1em',
            }}
          >
            <span className="whitespace-nowrap">{plateCode}</span>
            <span className="tabular-nums whitespace-nowrap shrink-0">
              {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(items.length).padStart(2, '0')}
            </span>
          </div>

          <div
            className="mds-archive-preview-stage border p-2.5 mb-3"
            style={{
              borderColor: 'var(--mds-color-border-subtle)',
              backgroundColor: 'var(--mds-color-bg-base)',
              color: 'var(--mds-color-text-primary)',
            }}
          >
            {activePlateNode}
          </div>

          <div
            className="font-mono text-xs uppercase mb-1 truncate"
            style={{
              color: 'var(--mds-color-text-muted)',
              letterSpacing: '0.12em',
            }}
          >
            {activeItem.series || activeItem.categoryLabel}
          </div>

          <p
            className="font-serif font-bold text-base leading-snug keep-all line-clamp-2"
            style={{
              color: 'var(--mds-color-text-primary)',
              minHeight: '2.75rem',
            }}
          >
            {activeItem.title}
          </p>

          <p
            className="mt-2 text-xs leading-relaxed keep-all line-clamp-3"
            style={{
              color: 'var(--mds-color-text-secondary)',
              minHeight: '3.75rem',
            }}
          >
            {activeItem.excerpt || '민들레 발행지 아카이브 에세이입니다.'}
          </p>
        </div>
      </aside>
    </div>
  );
}
