'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useState, useMemo } from 'react';
import { Button } from '@mindulle/ui';

export interface Backlink {
  sourceSlug: string;
  sourceTitle: string;
  excerpt: string;
}

interface BacklinksSectionProps {
  backlinks: Backlink[];
  embedded?: boolean;
}

const INITIAL_LIMIT = 10;

function BacklinkRow({ link }: { link: Backlink }) {
  return (
    <Link
      href={`/notes/${link.sourceSlug}`}
      className="group block py-3.5 px-2 -mx-2 transition-colors hover:bg-bg-surface"
    >
      <div className="flex items-baseline justify-between gap-3">
        <span
          className="font-bold text-base leading-snug group-hover:underline group-hover:text-brand-primary transition-colors"
          style={{
            color: 'var(--mds-color-text-primary)',
            fontFamily: 'var(--font-cinematic, serif)',
          }}
        >
          {link.sourceTitle || 'Untitled'}
        </span>
        <ArrowUpRight
          size={14}
          className="shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          style={{ color: 'var(--mds-color-text-muted)' }}
          aria-hidden="true"
        />
      </div>
      {link.excerpt && (
        <p
          className="mt-1 text-sm leading-relaxed line-clamp-2"
          style={{ color: 'var(--mds-color-text-secondary)' }}
        >
          {link.excerpt}
        </p>
      )}
    </Link>
  );
}

export function BacklinksSection({
  backlinks,
  embedded = false,
}: BacklinksSectionProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBacklinks = useMemo(() => {
    if (!searchQuery.trim() || !backlinks) return backlinks || [];
    const lowerQuery = searchQuery.toLowerCase();
    return backlinks.filter(
      (link) =>
        (link?.sourceTitle || '').toLowerCase().includes(lowerQuery) ||
        (link?.excerpt || '').toLowerCase().includes(lowerQuery)
    );
  }, [backlinks, searchQuery]);

  if (!backlinks || backlinks.length === 0) return null;

  const hasMore = filteredBacklinks.length > INITIAL_LIMIT;
  const visibleBacklinks = isExpanded
    ? filteredBacklinks
    : filteredBacklinks.slice(0, INITIAL_LIMIT);

  return (
    <section
      className={embedded ? undefined : 'mt-12 pt-6 border-t-2'}
      style={
        embedded
          ? undefined
          : { borderColor: 'var(--mds-color-text-primary)' }
      }
    >
      {(!embedded || backlinks.length > 30) && (
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div
            className="flex items-center gap-2.5 font-mono text-xs uppercase"
            style={{ letterSpacing: '0.18em' }}
          >
            <h3
              className="font-bold m-0"
              style={{ color: 'var(--mds-color-brand-primary)' }}
            >
              BACKLINKS • 이 노트를 언급한 곳
            </h3>
            <span
              className="tabular-nums"
              style={{ color: 'var(--mds-color-text-muted)' }}
            >
              ({backlinks.length})
            </span>
          </div>

          {backlinks.length > 30 && (
            <input
              type="text"
              placeholder="백링크 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-3 py-1.5 font-mono text-xs rounded-none border outline-none transition-colors focus:border-brand-primary w-48"
              style={{
                borderColor: 'var(--mds-color-border-default)',
                backgroundColor: 'var(--mds-color-bg-surface)',
                color: 'var(--mds-color-text-primary)',
              }}
            />
          )}
        </div>
      )}

      {filteredBacklinks.length === 0 ? (
        <div
          className="py-8 text-center font-mono text-xs uppercase border-y"
          style={{
            color: 'var(--mds-color-text-muted)',
            borderColor: 'var(--mds-color-border-subtle)',
            letterSpacing: '0.14em',
          }}
        >
          검색 결과가 없습니다.
        </div>
      ) : (
        <div
          className="divide-y border-y"
          style={{ borderColor: 'var(--mds-color-border-subtle)' }}
        >
          {visibleBacklinks.map((link) => (
            <BacklinkRow key={link.sourceSlug} link={link} />
          ))}
        </div>
      )}

      {hasMore && !isExpanded && (
        <div className="mt-5 text-center">
          <Button variant="secondary" onClick={() => setIsExpanded(true)}>
            + {filteredBacklinks.length - INITIAL_LIMIT}개의 백링크 더 보기
          </Button>
        </div>
      )}
    </section>
  );
}
